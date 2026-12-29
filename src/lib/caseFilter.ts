/**
 * 実績（ケーススタディ）の検索・タグ絞り込み・ランダム表示・並び順ロジック。
 *
 * キーワードはタイトル・本文・タグ・metric を対象に部分一致で探す。
 * 大文字小文字と空白（全角空白・連続空白・前後空白）の違いは吸収し、
 * 空白区切りの複数キーワードは AND 条件で評価する。
 * タグ絞り込みはキーワード条件と AND で組み合わせる。
 */

export interface CaseFilterable {
  tag: string
  /** 実績を公開した年月（'YYYY-MM'）。年月別件数の集計に使う。 */
  month?: string
  title: string
  body: string
  metric: string
}

export interface CaseFilter {
  /** 検索キーワード。空文字・空白のみなら条件なし。 */
  keyword: string
  /** 選択中のタグ。null なら全タグ対象。 */
  tag: string | null
}

/** 大文字小文字・全角半角・空白の揺れを吸収して比較用に正規化する。 */
export function normalizeText(text: string): string {
  return text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim()
}

/** キーワードを正規化して空白区切りのトークンに分ける。 */
export function keywordTokens(keyword: string): string[] {
  const normalized = normalizeText(keyword)
  return normalized === '' ? [] : normalized.split(' ')
}

function searchableText(caseStudy: CaseFilterable): string {
  return normalizeText(
    [caseStudy.title, caseStudy.body, caseStudy.tag, caseStudy.metric].join(' '),
  )
}

/** キーワードとタグで実績を絞り込む。元の順序は保つ。 */
export function filterCases<T extends CaseFilterable>(cases: T[], filter: CaseFilter): T[] {
  const tokens = keywordTokens(filter.keyword)
  return cases.filter((caseStudy) => {
    if (filter.tag !== null && caseStudy.tag !== filter.tag) return false
    if (tokens.length === 0) return true
    const text = searchableText(caseStudy)
    return tokens.every((token) => text.includes(token))
  })
}

/** 実績に現れるタグを出現順に重複なく集める。 */
export function collectTags(cases: CaseFilterable[]): string[] {
  const seen = new Set<string>()
  const tags: string[] = []
  for (const caseStudy of cases) {
    if (!seen.has(caseStudy.tag)) {
      seen.add(caseStudy.tag)
      tags.push(caseStudy.tag)
    }
  }
  return tags
}

/** タグ（カテゴリ）ごとの実績件数を数える。存在しないタグはキーを持たない。 */
export function countByTag(cases: CaseFilterable[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const caseStudy of cases) {
    counts.set(caseStudy.tag, (counts.get(caseStudy.tag) ?? 0) + 1)
  }
  return counts
}

export interface TagShare {
  tag: string
  count: number
  /** 全体に占める割合（%）。小数第1位まで丸める。 */
  percent: number
}

/**
 * タグ（カテゴリ）ごとの件数と全体に占める割合を、タグの出現順で返す。
 * 空なら空配列。割合の合計は丸めのため100%ちょうどにならないことがある。
 */
export function tagShares(cases: CaseFilterable[]): TagShare[] {
  if (cases.length === 0) return []
  // countByTag の Map は挿入順（タグの出現順）を保持する
  const counts = countByTag(cases)
  const total = cases.length
  return [...counts].map(([tag, count]) => ({
    tag,
    count,
    percent: Number(((count / total) * 100).toFixed(1)),
  }))
}

/**
 * 1タグあたりの平均実績数（実績総数 ÷ タグ種類数）を返す。
 * 実績1件のタグは単一文字列のため、1実績あたりのタグ個数ではなくこちらを平均として扱う。
 * 空なら null。小数第1位まで丸める。
 */
export function averageCasesPerTag(cases: CaseFilterable[]): number | null {
  if (cases.length === 0) return null
  const tagCount = new Set(cases.map((caseStudy) => caseStudy.tag)).size
  return Number((cases.length / tagCount).toFixed(1))
}

export interface MonthlyAverage {
  /** 月平均件数。小数第1位まで丸める。 */
  average: number
  /** 年月が有効な実績の件数（分子）。 */
  total: number
  /** 年月の種類数（分母）。 */
  months: number
}

/**
 * 実績の月平均件数（年月が有効な実績件数 ÷ 年月の種類数）を返す。
 * 実績のない月は分母に含めない（年月別件数の表示と同じ対象範囲）。
 * month 未設定・形式不正の実績は除外し、有効件数が0なら null。
 */
export function averageCasesPerMonth(cases: { month?: string }[]): MonthlyAverage | null {
  const months = new Set<string>()
  let total = 0
  for (const caseStudy of cases) {
    if (!caseStudy.month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(caseStudy.month)) continue
    months.add(caseStudy.month)
    total += 1
  }
  if (total === 0) return null
  return {
    average: Number((total / months.size).toFixed(1)),
    total,
    months: months.size,
  }
}

/**
 * 実績タイトルの平均文字数（コードポイント数）を返す。
 * 空なら null。小数第1位まで丸める。
 */
export function averageTitleLength(cases: { title: string }[]): number | null {
  if (cases.length === 0) return null
  let total = 0
  for (const caseStudy of cases) {
    // for...of はコードポイント単位で回るため、サロゲートペアも1文字として数える
    for (const _char of caseStudy.title) {
      total += 1
    }
  }
  return Number((total / cases.length).toFixed(1))
}

/** 絞り込み条件が初期状態（キーワードなし・全タグ）かどうか。 */
export function isFilterActive(filter: CaseFilter): boolean {
  return keywordTokens(filter.keyword).length > 0 || filter.tag !== null
}

/**
 * 実績からランダムに1件選ぶ。空なら null。
 * excludeTitle を指定し候補が2件以上ある場合は、その1件を除いて選ぶ
 * （連続クリックで同じ実績が続かないようにするため）。
 * random は [0, 1) を返す関数（テストで差し替え可能）。
 */
export function pickRandomCase<T extends { title: string }>(
  cases: T[],
  random: () => number = Math.random,
  excludeTitle: string | null = null,
): T | null {
  if (cases.length === 0) return null
  const candidates =
    excludeTitle !== null && cases.length > 1
      ? cases.filter((caseStudy) => caseStudy.title !== excludeTitle)
      : cases
  const index = Math.min(candidates.length - 1, Math.floor(random() * candidates.length))
  return candidates[index]
}

/** 実績の並び順。登録順（古い順）か、その逆順（新しい順）か。 */
export type CaseSortOrder = 'oldest' | 'newest'

/**
 * 実績を並び替える。元の配列は変更しない。
 * 'oldest' は登録順のまま、'newest' はその逆順を返す。
 */
export function sortCases<T>(cases: T[], order: CaseSortOrder): T[] {
  return order === 'newest' ? [...cases].reverse() : [...cases]
}

/** 最も古い実績（登録順の先頭）を返す。空なら null。 */
export function oldestCase<T>(cases: T[]): T | null {
  return cases.length === 0 ? null : cases[0]
}

/** 最も新しい実績（登録順の末尾）を返す。空なら null。 */
export function newestCase<T>(cases: T[]): T | null {
  return cases.length === 0 ? null : cases[cases.length - 1]
}

/** 年月（'YYYY-MM'）ごとの実績件数を、年月の昇順で返す。month 未設定の実績は数えない。 */
export function countByMonth(
  cases: { month?: string }[],
): { month: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const caseStudy of cases) {
    if (!caseStudy.month) continue
    counts.set(caseStudy.month, (counts.get(caseStudy.month) ?? 0) + 1)
  }
  return [...counts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }))
}

/**
 * 実績同士の平均間隔（日数）を返す。
 * 実績データは年月（'YYYY-MM'）までしか持たないため、各年月をその月の1日（UTC）として扱う。
 * 平均間隔 =（最も新しい年月の1日 − 最も古い年月の1日）の日数 ÷（有効件数 − 1）。
 * 同じ年月の実績同士の間隔は0日として数える。
 * month 未設定・形式不正の実績は除外し、有効件数が2件未満なら null。
 * 小数第1位まで丸める。
 */
export function averageIntervalDays(cases: { month?: string }[]): number | null {
  let count = 0
  let min = Number.POSITIVE_INFINITY
  let max = Number.NEGATIVE_INFINITY
  for (const caseStudy of cases) {
    const match = caseStudy.month?.match(/^(\d{4})-(0[1-9]|1[0-2])$/)
    if (!match) continue
    const time = Date.UTC(Number(match[1]), Number(match[2]) - 1, 1)
    count += 1
    if (time < min) min = time
    if (time > max) max = time
  }
  if (count < 2) return null
  const spanDays = (max - min) / (24 * 60 * 60 * 1000)
  return Number((spanDays / (count - 1)).toFixed(1))
}

/** 'YYYY-MM' を「YYYY年M月」表示に整形する。形式が不正ならそのまま返す。 */
export function formatMonth(month: string): string {
  const match = month.match(/^(\d{4})-(0[1-9]|1[0-2])$/)
  if (!match) return month
  return `${match[1]}年${Number(match[2])}月`
}

/** 実績タイトル一覧をコピー用のテキスト（1行1件）に整形する。空なら空文字。 */
export function formatCaseTitles(cases: { title: string }[]): string {
  return cases.map((caseStudy) => caseStudy.title).join('\n')
}

/**
 * 公開中の自作アプリ数を数える。公開先リンクを持つ実績に加え、
 * リンクを持たないこのサイト自体（SHOWCASE）も1件として数える。
 * リンクのないその他の実績（RELEASE / QUALITY 等）は数えない。
 */
export interface LatestCaseByTag<T> {
  tag: string
  caseStudy: T
}

/**
 * カテゴリ（タグ）ごとの最新実績を、タグの出現順で返す。
 * 最新とは登録順の末尾側で、そのカテゴリに最後に現れる実績を指す。
 * 空なら空配列。
 */
export function latestCasesByTag<T extends { tag: string }>(
  cases: T[],
): LatestCaseByTag<T>[] {
  const order: string[] = []
  const latest = new Map<string, T>()
  for (const caseStudy of cases) {
    if (!latest.has(caseStudy.tag)) order.push(caseStudy.tag)
    latest.set(caseStudy.tag, caseStudy)
  }
  return order.map((tag) => ({ tag, caseStudy: latest.get(tag) as T }))
}

export function countPublishedApps(
  cases: { tag: string; links?: unknown[] }[],
): number {
  return cases.filter(
    (caseStudy) => caseStudy.links !== undefined || caseStudy.tag === 'SHOWCASE',
  ).length
}
