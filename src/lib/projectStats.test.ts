import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  CACHE_KEY,
  CACHE_TTL_MS,
  FALLBACK_STATS,
  fetchProjectStats,
  formatVersion,
  latestTests,
  readCache,
  writeCache,
  type ProjectStats,
} from './projectStats'
import { useProjectStats } from '../hooks'

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return { ok, status, json: () => Promise.resolve(body) } as Response
}

type FetchMock = ReturnType<typeof vi.fn>

function stubFetch(handler: (url: string) => Promise<Response>): FetchMock {
  const mock = vi.fn((input: RequestInfo | URL) => handler(String(input)))
  vi.stubGlobal('fetch', mock)
  return mock
}

const DYNAMIC: ProjectStats = { todoVersion: 'v0.11.0', todoTests: 230, readingTests: 130 }

function successHandler(url: string): Promise<Response> {
  if (url.includes('releases/latest')) {
    return Promise.resolve(jsonResponse({ tag_name: 'todo-app-v0.11.0' }))
  }
  if (url.includes('todo-app/metrics')) {
    return Promise.resolve(jsonResponse([{ tests: 200 }, { tests: 230 }]))
  }
  if (url.includes('reading-log/metrics')) {
    return Promise.resolve(jsonResponse([{ tests: 130 }]))
  }
  return Promise.reject(new Error(`unexpected url: ${url}`))
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('formatVersion', () => {
  it('tag_name の接頭辞を取り除いて表示用バージョンにする', () => {
    expect(formatVersion('todo-app-v0.10.1')).toBe('v0.10.1')
    expect(formatVersion('v1.2.3')).toBe('v1.2.3')
  })

  it('バージョンとして解釈できない値は null', () => {
    expect(formatVersion('latest')).toBeNull()
    expect(formatVersion('')).toBeNull()
    expect(formatVersion(123)).toBeNull()
    expect(formatVersion(null)).toBeNull()
    expect(formatVersion(undefined)).toBeNull()
  })
})

describe('latestTests', () => {
  it('最新エントリの tests を返す', () => {
    expect(latestTests([{ tests: 100 }, { tests: 224 }])).toBe(224)
  })

  it('形式が不正な場合は null', () => {
    expect(latestTests([])).toBeNull()
    expect(latestTests([{ date: '2026-12-06' }])).toBeNull()
    expect(latestTests([{ tests: 0 }])).toBeNull()
    expect(latestTests([{ tests: '224' }])).toBeNull()
    expect(latestTests('not-an-array')).toBeNull()
    expect(latestTests(null)).toBeNull()
  })
})

describe('fetchProjectStats', () => {
  it('全て取得できれば動的な値になる', async () => {
    const fetchFn = vi.fn((input: RequestInfo | URL) => successHandler(String(input)))
    const result = await fetchProjectStats(FALLBACK_STATS, fetchFn as unknown as typeof fetch)
    expect(result).toEqual(DYNAMIC)
  })

  it('全て失敗すれば base の値をそのまま返す', async () => {
    const fetchFn = vi.fn(() => Promise.reject(new Error('offline')))
    const result = await fetchProjectStats(FALLBACK_STATS, fetchFn as unknown as typeof fetch)
    expect(result).toEqual(FALLBACK_STATS)
  })

  it('一部が失敗すれば、その項目だけ base の値を使う', async () => {
    const fetchFn = vi.fn((input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('releases/latest')) {
        return Promise.resolve(jsonResponse({ message: 'rate limited' }, false, 403))
      }
      return successHandler(url)
    })
    const result = await fetchProjectStats(FALLBACK_STATS, fetchFn as unknown as typeof fetch)
    expect(result).toEqual({ ...DYNAMIC, todoVersion: FALLBACK_STATS.todoVersion })
  })

  it('形式が不正なレスポンスは base の値を使う', async () => {
    const fetchFn = vi.fn((input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('releases/latest')) return Promise.resolve(jsonResponse({}))
      return Promise.resolve(jsonResponse({ unexpected: true }))
    })
    const result = await fetchProjectStats(FALLBACK_STATS, fetchFn as unknown as typeof fetch)
    expect(result).toEqual(FALLBACK_STATS)
  })
})

describe('キャッシュ', () => {
  it('書いた値を読み戻せて、TTL 内は fresh', () => {
    const now = 1_000_000
    writeCache(DYNAMIC, now)
    expect(readCache(now)).toEqual({ stats: DYNAMIC, fresh: true })
    expect(readCache(now + CACHE_TTL_MS - 1)?.fresh).toBe(true)
  })

  it('TTL を過ぎたキャッシュは fresh ではないが値は読める', () => {
    const now = 1_000_000
    writeCache(DYNAMIC, now)
    const result = readCache(now + CACHE_TTL_MS + 1)
    expect(result?.stats).toEqual(DYNAMIC)
    expect(result?.fresh).toBe(false)
  })

  it('キャッシュが無い・壊れている場合は null', () => {
    expect(readCache()).toBeNull()
    localStorage.setItem(CACHE_KEY, '{broken json')
    expect(readCache()).toBeNull()
    localStorage.setItem(CACHE_KEY, JSON.stringify({ fetchedAt: 'x', stats: { nope: 1 } }))
    expect(readCache()).toBeNull()
  })
})

describe('useProjectStats', () => {
  it('初期表示はフォールバックで、取得できたら差し替わる', async () => {
    stubFetch(successHandler)
    const { result } = renderHook(() => useProjectStats())
    expect(result.current).toEqual(FALLBACK_STATS)
    await waitFor(() => expect(result.current).toEqual(DYNAMIC))
  })

  it('取得に失敗したらフォールバックのまま', async () => {
    stubFetch(() => Promise.reject(new Error('offline')))
    const { result } = renderHook(() => useProjectStats())
    await act(async () => {})
    expect(result.current).toEqual(FALLBACK_STATS)
  })

  it('新しいキャッシュがあればそれを表示し、取得しない', async () => {
    writeCache(DYNAMIC)
    const fetchMock = stubFetch(successHandler)
    const { result } = renderHook(() => useProjectStats())
    expect(result.current).toEqual(DYNAMIC)
    await act(async () => {})
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('古いキャッシュは初期表示に使いつつ、裏で取得して差し替える', async () => {
    const stale: ProjectStats = { todoVersion: 'v0.9.0', todoTests: 217, readingTests: 100 }
    writeCache(stale, Date.now() - CACHE_TTL_MS - 1)
    stubFetch(successHandler)
    const { result } = renderHook(() => useProjectStats())
    expect(result.current).toEqual(stale)
    await waitFor(() => expect(result.current).toEqual(DYNAMIC))
  })
})
