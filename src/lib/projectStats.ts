/**
 * 実績カードに出す数字（TODOアプリのバージョンと単体テスト数、読書記録アプリの単体テスト数）を
 * GitHub から動的に取得するためのロジック。
 *
 * 取得元:
 * - TODOアプリの最新バージョン: GitHub API の最新リリース（tag_name）
 * - 両アプリの単体テスト数: 各リポジトリの metrics ブランチに CI が蓄積する history.json の最新エントリ
 *
 * 取得できない場合（レート制限・オフライン・形式不正）はフォールバック値を使う。
 * 取得結果は localStorage に1時間キャッシュし、API へのアクセス頻度を抑える。
 */

export interface ProjectStats {
  /** TODOアプリの最新バージョン（表示用に整形済み。例: 'v0.10.1'）。 */
  todoVersion: string
  /** TODOアプリの単体テスト数。 */
  todoTests: number
  /** 読書記録アプリの単体テスト数。 */
  readingTests: number
}

/** 取得に失敗したときに表示するフォールバック値（2026-12-06 時点の実績）。 */
export const FALLBACK_STATS: ProjectStats = {
  todoVersion: 'v0.10.1',
  todoTests: 224,
  readingTests: 126,
}

export const RELEASE_LATEST_URL = 'https://api.github.com/repos/kitta81/todo-app/releases/latest'
export const TODO_METRICS_URL =
  'https://raw.githubusercontent.com/kitta81/todo-app/metrics/metrics/history.json'
export const READING_METRICS_URL =
  'https://raw.githubusercontent.com/kitta81/reading-log/metrics/metrics/history.json'

export const CACHE_KEY = 'muse-showcase:project-stats:v1'
/** キャッシュの有効期間（1時間）。 */
export const CACHE_TTL_MS = 60 * 60 * 1000

/**
 * リリースの tag_name（例: 'todo-app-v0.10.1'）を表示用バージョン（'v0.10.1'）に整形する。
 * バージョンとして解釈できない場合は null。
 */
export function formatVersion(tag: unknown): string | null {
  if (typeof tag !== 'string') return null
  const match = tag.match(/v\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/)
  return match ? match[0] : null
}

/** metrics 履歴（配列）の最新エントリの tests を取り出す。形式が不正な場合は null。 */
export function latestTests(history: unknown): number | null {
  if (!Array.isArray(history) || history.length === 0) return null
  const last = history[history.length - 1] as { tests?: unknown } | null
  const tests = last?.tests
  return typeof tests === 'number' && Number.isFinite(tests) && tests > 0 ? tests : null
}

/** 2つの ProjectStats が同じ内容かどうか。 */
export function sameStats(a: ProjectStats, b: ProjectStats): boolean {
  return (
    a.todoVersion === b.todoVersion &&
    a.todoTests === b.todoTests &&
    a.readingTests === b.readingTests
  )
}

function isProjectStats(value: unknown): value is ProjectStats {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.todoVersion === 'string' &&
    typeof v.todoTests === 'number' &&
    typeof v.readingTests === 'number'
  )
}

export interface CacheReadResult {
  stats: ProjectStats
  /** TTL 内の新しいキャッシュかどうか。 */
  fresh: boolean
}

/** キャッシュを読む。無い・壊れている場合は null。 */
export function readCache(now: number = Date.now()): CacheReadResult | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { fetchedAt?: unknown; stats?: unknown }
    if (typeof parsed.fetchedAt !== 'number' || !isProjectStats(parsed.stats)) return null
    return { stats: parsed.stats, fresh: now - parsed.fetchedAt < CACHE_TTL_MS }
  } catch {
    return null
  }
}

/** キャッシュへ書く。保存できなくても表示は継続できるよう例外は飲み込む。 */
export function writeCache(stats: ProjectStats, now: number = Date.now()): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ fetchedAt: now, stats }))
  } catch {
    // 容量超過などでは保存できないことがある
  }
}

type FetchFn = typeof fetch

async function fetchJson(fetchFn: FetchFn, url: string, init?: RequestInit): Promise<unknown> {
  const response = await fetchFn(url, init)
  if (!response.ok) {
    throw new Error(`${url} が ${response.status} を返しました`)
  }
  return response.json()
}

/**
 * 3つの取得元から実績の数字を取得する。
 * 項目ごとに独立して取得し、失敗した項目は base の値（キャッシュまたはフォールバック）をそのまま使う。
 */
export async function fetchProjectStats(
  base: ProjectStats,
  fetchFn: FetchFn = fetch,
): Promise<ProjectStats> {
  const [version, todoTests, readingTests] = await Promise.allSettled([
    fetchJson(fetchFn, RELEASE_LATEST_URL, {
      headers: { Accept: 'application/vnd.github+json' },
    }).then((json) => formatVersion((json as { tag_name?: unknown } | null)?.tag_name)),
    fetchJson(fetchFn, TODO_METRICS_URL).then((json) => latestTests(json)),
    fetchJson(fetchFn, READING_METRICS_URL).then((json) => latestTests(json)),
  ])
  return {
    todoVersion:
      version.status === 'fulfilled' && version.value ? version.value : base.todoVersion,
    todoTests:
      todoTests.status === 'fulfilled' && todoTests.value !== null
        ? todoTests.value
        : base.todoTests,
    readingTests:
      readingTests.status === 'fulfilled' && readingTests.value !== null
        ? readingTests.value
        : base.readingTests,
  }
}
