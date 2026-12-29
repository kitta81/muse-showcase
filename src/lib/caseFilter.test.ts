import { describe, expect, it } from 'vitest'
import {
  averageCasesPerMonth,
  averageCasesPerTag,
  averageIntervalDays,
  averageTitleLength,
  collectTags,
  countByMonth,
  countByTag,
  countPublishedApps,
  formatMonth,
  filterCases,
  formatCaseTitles,
  isFilterActive,
  latestCasesByTag,
  keywordTokens,
  newestCase,
  normalizeText,
  oldestCase,
  pickRandomCase,
  sortCases,
  tagShares,
  type CaseFilterable,
} from './caseFilter'

const cases: CaseFilterable[] = [
  {
    tag: 'APP',
    title: 'おみくじ',
    body: '今日の運勢を引くミニアプリ。結果は localStorage に保存します。',
    metric: '単体テスト 57 件 ／ カバレッジ 90% ゲート',
  },
  {
    tag: 'APP',
    title: 'パスワード生成器',
    body: 'crypto.getRandomValues で安全な乱数を生成します。',
    metric: '単体テスト 70 件 ／ カバレッジ 90% ゲート',
  },
  {
    tag: 'GAME',
    title: 'バグ退治シューティング',
    body: 'Canvas 2D で描く縦スクロールシューティング。',
    metric: '単体テスト 23 件 ／ Canvas 2D + Web Audio',
  },
  {
    tag: 'ART',
    title: '光の森',
    body: '画面をなぞるとホタルが生まれるインタラクティブ作品。',
    metric: '単体テスト 100 件 ／ Canvas 2D + Web Audio',
  },
]

describe('normalizeText / keywordTokens', () => {
  it('大文字小文字と全角半角を吸収する', () => {
    expect(normalizeText('Canvas ＡＰＰ')).toBe('canvas app')
  })

  it('前後・連続・全角の空白を1つの半角空白に正規化する', () => {
    expect(normalizeText('  単体テスト　  57   件 ')).toBe('単体テスト 57 件')
    expect(keywordTokens('　canvas　 2d ')).toEqual(['canvas', '2d'])
  })

  it('空白のみのキーワードはトークンなし', () => {
    expect(keywordTokens('')).toEqual([])
    expect(keywordTokens(' 　 ')).toEqual([])
  })
})

describe('filterCases: キーワード', () => {
  it('タイトルで探せる', () => {
    const result = filterCases(cases, { keyword: 'おみくじ', tag: null })
    expect(result.map((c) => c.title)).toEqual(['おみくじ'])
  })

  it('本文で探せる（大小文字を区別しない）', () => {
    const result = filterCases(cases, { keyword: 'LOCALSTORAGE', tag: null })
    expect(result.map((c) => c.title)).toEqual(['おみくじ'])
  })

  it('タグで探せる', () => {
    const result = filterCases(cases, { keyword: 'game', tag: null })
    expect(result.map((c) => c.title)).toEqual(['バグ退治シューティング'])
  })

  it('metric で探せる', () => {
    const result = filterCases(cases, { keyword: 'web audio', tag: null })
    expect(result.map((c) => c.title)).toEqual(['バグ退治シューティング', '光の森'])
  })

  it('空白区切りの複数キーワードは AND 条件', () => {
    const result = filterCases(cases, { keyword: 'canvas　ホタル', tag: null })
    expect(result.map((c) => c.title)).toEqual(['光の森'])
  })

  it('キーワードが空・空白のみなら全件返す', () => {
    expect(filterCases(cases, { keyword: '', tag: null })).toHaveLength(4)
    expect(filterCases(cases, { keyword: ' 　 ', tag: null })).toHaveLength(4)
  })

  it('一致しなければ0件', () => {
    expect(filterCases(cases, { keyword: '存在しない言葉', tag: null })).toEqual([])
  })
})

describe('filterCases: タグ絞り込み', () => {
  it('選択したタグの実績だけを返す', () => {
    const result = filterCases(cases, { keyword: '', tag: 'APP' })
    expect(result.map((c) => c.title)).toEqual(['おみくじ', 'パスワード生成器'])
  })

  it('キーワードとタグは AND 条件', () => {
    expect(filterCases(cases, { keyword: 'canvas', tag: 'ART' }).map((c) => c.title)).toEqual([
      '光の森',
    ])
    expect(filterCases(cases, { keyword: 'canvas', tag: 'APP' })).toEqual([])
  })

  it('存在しないタグは0件', () => {
    expect(filterCases(cases, { keyword: '', tag: 'RESEARCH' })).toEqual([])
  })
})

describe('collectTags', () => {
  it('出現順に重複なく集める', () => {
    expect(collectTags(cases)).toEqual(['APP', 'GAME', 'ART'])
    expect(collectTags([])).toEqual([])
  })
})

describe('countByTag', () => {
  it('タグ（カテゴリ）ごとの件数を数える', () => {
    const counts = countByTag(cases)
    expect(counts.get('APP')).toBe(2)
    expect(counts.get('GAME')).toBe(1)
    expect(counts.get('ART')).toBe(1)
    expect(counts.get('RESEARCH')).toBeUndefined()
  })

  it('空なら空の集計を返す', () => {
    expect(countByTag([]).size).toBe(0)
  })
})

describe('isFilterActive', () => {
  it('初期状態では false、条件が付くと true', () => {
    expect(isFilterActive({ keyword: '', tag: null })).toBe(false)
    expect(isFilterActive({ keyword: '　', tag: null })).toBe(false)
    expect(isFilterActive({ keyword: 'canvas', tag: null })).toBe(true)
    expect(isFilterActive({ keyword: '', tag: 'APP' })).toBe(true)
  })
})

describe('pickRandomCase', () => {
  it('乱数に応じて1件選ぶ', () => {
    expect(pickRandomCase(cases, () => 0)?.title).toBe('おみくじ')
    expect(pickRandomCase(cases, () => 0.5)?.title).toBe('バグ退治シューティング')
    expect(pickRandomCase(cases, () => 0.999)?.title).toBe('光の森')
  })

  it('空なら null', () => {
    expect(pickRandomCase([], () => 0)).toBeNull()
  })

  it('excludeTitle を除いて選ぶ（連続で同じにならない）', () => {
    expect(pickRandomCase(cases, () => 0, 'おみくじ')?.title).toBe('パスワード生成器')
  })

  it('候補が1件だけなら excludeTitle があってもその1件を返す', () => {
    expect(pickRandomCase([cases[0]], () => 0, 'おみくじ')?.title).toBe('おみくじ')
  })
})

describe('sortCases', () => {
  it('古い順は登録順のまま返す', () => {
    expect(sortCases(cases, 'oldest').map((c) => c.title)).toEqual([
      'おみくじ',
      'パスワード生成器',
      'バグ退治シューティング',
      '光の森',
    ])
  })

  it('新しい順は登録順の逆順を返す', () => {
    expect(sortCases(cases, 'newest').map((c) => c.title)).toEqual([
      '光の森',
      'バグ退治シューティング',
      'パスワード生成器',
      'おみくじ',
    ])
  })

  it('元の配列を変更しない', () => {
    const original = [...cases]
    sortCases(cases, 'newest')
    expect(cases).toEqual(original)
  })

  it('空でも空を返す', () => {
    expect(sortCases([], 'newest')).toEqual([])
    expect(sortCases([], 'oldest')).toEqual([])
  })
})

describe('oldestCase', () => {
  it('登録順の先頭（最も古い実績）を返す', () => {
    expect(oldestCase(cases)?.title).toBe('おみくじ')
  })

  it('空なら null', () => {
    expect(oldestCase([])).toBeNull()
  })
})

describe('countByMonth / formatMonth', () => {
  it('年月ごとに件数を数え、年月の昇順で返す', () => {
    const result = countByMonth([
      { month: '2027-01' },
      { month: '2026-12' },
      { month: '2026-12' },
      { month: '2027-01' },
      { month: '2026-11' },
    ])
    expect(result).toEqual([
      { month: '2026-11', count: 1 },
      { month: '2026-12', count: 2 },
      { month: '2027-01', count: 2 },
    ])
  })

  it('month 未設定の実績は数えず、空なら空配列を返す', () => {
    expect(countByMonth([{}, { month: undefined }])).toEqual([])
    expect(countByMonth([])).toEqual([])
  })

  it('YYYY-MM を YYYY年M月 に整形し、不正な形式はそのまま返す', () => {
    expect(formatMonth('2026-12')).toBe('2026年12月')
    expect(formatMonth('2027-01')).toBe('2027年1月')
    expect(formatMonth('2026-13')).toBe('2026-13')
    expect(formatMonth('2026-00')).toBe('2026-00')
    expect(formatMonth('不明')).toBe('不明')
  })
})

describe('formatCaseTitles', () => {
  it('タイトルを1行1件で並べる', () => {
    expect(formatCaseTitles([{ title: 'おみくじ' }, { title: '光の森' }])).toBe(
      'おみくじ\n光の森',
    )
  })

  it('空なら空文字を返す', () => {
    expect(formatCaseTitles([])).toBe('')
  })
})

describe('tagShares', () => {
  it('タグごとの件数と全体に占める割合を出現順で返す', () => {
    const result = tagShares([
      { tag: 'APP', title: 'a', body: '', metric: '' },
      { tag: 'APP', title: 'b', body: '', metric: '' },
      { tag: 'CLI', title: 'c', body: '', metric: '' },
      { tag: 'APP', title: 'd', body: '', metric: '' },
    ])
    expect(result).toEqual([
      { tag: 'APP', count: 3, percent: 75 },
      { tag: 'CLI', count: 1, percent: 25 },
    ])
  })

  it('割合は小数第1位まで丸める', () => {
    const result = tagShares([
      { tag: 'APP', title: 'a', body: '', metric: '' },
      { tag: 'CLI', title: 'b', body: '', metric: '' },
      { tag: 'GAME', title: 'c', body: '', metric: '' },
    ])
    expect(result.map((s) => s.percent)).toEqual([33.3, 33.3, 33.3])
  })

  it('空なら空配列を返す', () => {
    expect(tagShares([])).toEqual([])
  })
})

describe('countPublishedApps', () => {
  it('リンクを持つ実績とSHOWCASEを数え、リンクのないその他は数えない', () => {
    expect(
      countPublishedApps([
        { tag: 'APP', links: [{ label: 'サイトを開く', href: 'https://example.com/' }] },
        { tag: 'CLI', links: [{ label: 'リポジトリ', href: 'https://example.com/repo' }] },
        { tag: 'SHOWCASE' },
        { tag: 'RELEASE' },
        { tag: 'QUALITY' },
      ]),
    ).toBe(3)
  })

  it('空なら0を返す', () => {
    expect(countPublishedApps([])).toBe(0)
  })
})

describe('newestCase', () => {
  it('登録順の末尾を返す', () => {
    expect(newestCase(cases)?.title).toBe(cases[cases.length - 1].title)
  })
  it('空なら null', () => {
    expect(newestCase([])).toBeNull()
  })
})

describe('latestCasesByTag', () => {
  it('カテゴリごとに登録順で最後に現れる実績をタグ出現順で返す', () => {
    const result = latestCasesByTag(cases)
    expect(result.map(({ tag, caseStudy }) => [tag, caseStudy.title])).toEqual([
      ['APP', 'パスワード生成器'],
      ['GAME', 'バグ退治シューティング'],
      ['ART', '光の森'],
    ])
  })

  it('後ろに現れたカテゴリでも出現順は最初の出現位置で決まる', () => {
    const result = latestCasesByTag([
      { tag: 'APP', title: 'a', body: '', metric: '' },
      { tag: 'CLI', title: 'b', body: '', metric: '' },
      { tag: 'APP', title: 'c', body: '', metric: '' },
    ])
    expect(result.map(({ tag, caseStudy }) => [tag, caseStudy.title])).toEqual([
      ['APP', 'c'],
      ['CLI', 'b'],
    ])
  })

  it('空なら空配列を返す', () => {
    expect(latestCasesByTag([])).toEqual([])
  })
})

describe('averageIntervalDays', () => {
  it('年月を各月1日として平均間隔（日数）を返す', () => {
    // 2026-11-01 から 2027-01-01 は61日、3件なので間隔は2つで平均30.5日
    expect(
      averageIntervalDays([{ month: '2026-11' }, { month: '2026-12' }, { month: '2027-01' }]),
    ).toBe(30.5)
  })

  it('同じ年月だけなら0日', () => {
    expect(averageIntervalDays([{ month: '2026-12' }, { month: '2026-12' }])).toBe(0)
  })

  it('登録順によらず最も古い年月と最も新しい年月で計算する', () => {
    expect(averageIntervalDays([{ month: '2027-01' }, { month: '2026-12' }])).toBe(31)
  })

  it('month未設定・形式不正は除外し、有効件数が2件未満ならnull', () => {
    expect(averageIntervalDays([])).toBeNull()
    expect(averageIntervalDays([{ month: '2026-12' }])).toBeNull()
    expect(averageIntervalDays([{}, { month: '2026-13' }, { month: '不明' }])).toBeNull()
    expect(
      averageIntervalDays([{ month: '2026-12' }, { month: '2027-01' }, { month: '2026-00' }]),
    ).toBe(31)
  })

  it('小数第1位まで丸める', () => {
    // 2026-12-01 から 2027-01-01 は31日、4件で割ると約10.333日
    expect(
      averageIntervalDays([
        { month: '2026-12' },
        { month: '2026-12' },
        { month: '2026-12' },
        { month: '2027-01' },
      ]),
    ).toBe(10.3)
  })
})

describe('averageCasesPerTag', () => {
  it('実績総数をタグ種類数で割った平均を返す', () => {
    // 4件・3種類（APP×2, GAME, ART）で約1.333 → 1.3
    expect(averageCasesPerTag(cases)).toBe(1.3)
  })

  it('全件同じタグなら件数そのものになる', () => {
    expect(
      averageCasesPerTag([
        { tag: 'APP', title: 'a', body: '', metric: '' },
        { tag: 'APP', title: 'b', body: '', metric: '' },
        { tag: 'APP', title: 'c', body: '', metric: '' },
      ]),
    ).toBe(3)
  })

  it('空ならnullを返す', () => {
    expect(averageCasesPerTag([])).toBeNull()
  })
})

describe('averageCasesPerMonth', () => {
  it('年月が有効な件数を年月の種類数で割った月平均を返す', () => {
    // 4件・2か月（2026-12×3, 2027-01×1）で平均2.0件
    expect(
      averageCasesPerMonth([
        { month: '2026-12' },
        { month: '2026-12' },
        { month: '2026-12' },
        { month: '2027-01' },
      ]),
    ).toEqual({ average: 2, total: 4, months: 2 })
  })

  it('小数第1位まで丸める', () => {
    // 4件・3か月で約1.333 → 1.3
    expect(
      averageCasesPerMonth([
        { month: '2026-11' },
        { month: '2026-12' },
        { month: '2026-12' },
        { month: '2027-01' },
      ]),
    ).toEqual({ average: 1.3, total: 4, months: 3 })
  })

  it('month未設定・形式不正は除外し、有効件数が0ならnull', () => {
    expect(averageCasesPerMonth([])).toBeNull()
    expect(averageCasesPerMonth([{}, { month: '2026-13' }, { month: '不明' }])).toBeNull()
    expect(
      averageCasesPerMonth([{ month: '2026-12' }, { month: '2026-00' }, {}]),
    ).toEqual({ average: 1, total: 1, months: 1 })
  })
})

describe('averageTitleLength', () => {
  it('タイトルの平均文字数を返す', () => {
    // 4文字・8文字・11文字の平均は約7.667 → 7.7
    expect(
      averageTitleLength([
        { title: 'おみくじ' },
        { title: 'パスワード生成器' },
        { title: 'カウントダウンタイマー' },
      ]),
    ).toBe(7.7)
  })

  it('サロゲートペアは1文字として数える', () => {
    expect(averageTitleLength([{ title: '𠮷野家' }, { title: '光の森' }])).toBe(3)
  })

  it('空ならnullを返す', () => {
    expect(averageTitleLength([])).toBeNull()
  })
})
