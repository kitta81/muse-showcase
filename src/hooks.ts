import { useEffect, useState } from 'react'
import {
  FALLBACK_STATS,
  fetchProjectStats,
  readCache,
  sameStats,
  writeCache,
  type ProjectStats,
} from './lib/projectStats'

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  )
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return matches
}

export function useIsMobile() {
  return useMediaQuery('(max-width: 768px)')
}

export function usePrefersReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}

/**
 * 実績カードの数字（TODOアプリのバージョン・テスト数、読書記録アプリのテスト数）を返す。
 * 初期表示はキャッシュ（あれば）またはフォールバック値で即座に出し、
 * キャッシュが古い場合だけ裏で取得して差し替える。取得に失敗しても表示はフォールバックのまま崩れない。
 */
export function useProjectStats(): ProjectStats {
  const [stats, setStats] = useState<ProjectStats>(() => readCache()?.stats ?? FALLBACK_STATS)

  useEffect(() => {
    const cache = readCache()
    // 新しいキャッシュは初期表示で既に使っているので、取得は不要
    if (cache?.fresh) return
    let cancelled = false
    const base = cache?.stats ?? FALLBACK_STATS
    void fetchProjectStats(base).then((fresh) => {
      if (cancelled) return
      writeCache(fresh)
      // 取得に失敗して base と同じ内容なら、無駄な再描画を避けて差し替えない
      if (!sameStats(fresh, base)) setStats(fresh)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return stats
}
