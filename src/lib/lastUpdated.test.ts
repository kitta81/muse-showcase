import { describe, expect, it } from 'vitest'
import { formatLastUpdated } from './lastUpdated'

describe('formatLastUpdated', () => {
  it('YYYY-MM-DD を「YYYY年M月D日」にする', () => {
    expect(formatLastUpdated('2026-12-23')).toBe('2026年12月23日')
  })

  it('月日のゼロ埋めは外す', () => {
    expect(formatLastUpdated('2027-01-05')).toBe('2027年1月5日')
  })

  it('形式が違う文字列はそのまま返す', () => {
    expect(formatLastUpdated('不明')).toBe('不明')
    expect(formatLastUpdated('')).toBe('')
  })
})
