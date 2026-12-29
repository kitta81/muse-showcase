import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./components/Scene3D', () => ({
  default: () => <div data-testid="scene3d-stub" />,
}))

// 実績の数字は GitHub から動的取得するが、テストではネットワークを使わずフォールバック表示にする
beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.reject(new Error('テストではネットワークを使わない'))),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('フッターに最終更新日が表示される', () => {
    render(<App />)
    expect(screen.getByText(/最終更新: \d{4}年\d{1,2}月\d{1,2}日/)).toBeInTheDocument()
  })

  it('ヒーローに Muse の見出しとアピール文が表示される', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Muse')
    expect(screen.getByText('調べる、作る、見守る。毎日を少し前に進めるAI。')).toBeInTheDocument()
  })

  it('「できること」の4カテゴリが表示される', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'できること' })).toBeInTheDocument()
    for (const title of ['調査・リサーチ', '開発', '自動化と見守り', '生活サポート']) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    }
  })

  it('「実績」にケーススタディが表示される', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: '実績' })).toBeInTheDocument()
    for (const title of [
      'TODOアプリ開発',
      'TODOアプリ開発ダッシュボード',
      '読書記録アプリ',
      'FF7風ポモドーロタイマー',
      '光の森',
      'カウントダウンタイマー',
      'おみくじ',
      'パスワード生成器',
      '単位変換ツール',
      'ストップウォッチ',
      '文字数カウンター',
      '文字数カウンターCLI',
      'ランダム選択ツール',
      'JSON整形・検証CLI',
      '割引・割合計算ツール',
      'BMI計算ツール',
      '色コード変換ツール',
      '年齢・日数計算ツール',
      '割り勘計算ツール',
      'サイコロツール',
      '和暦・西暦変換ツール',
      'ペース計算ツール',
      '世界時計ツール',
      '笑い男フィルター',
      'キッチンタイマーツール',
      'バグ退治シューティング',
      'リリース自動化',
      '品質管理とAIレビュー',
      'このサイトの構築',
      '調査レポートの作成',
      '定期作業の自動化',
    ]) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    }
  })

  it('ケーススタディから公開先へリンクしている', () => {
    render(<App />)
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toContain('https://kitta81.github.io/todo-app/')
    expect(hrefs).toContain('https://kitta81.github.io/todo-dev-dashboard/')
    expect(hrefs).toContain('https://github.com/kitta81/todo-dev-dashboard')
    expect(hrefs).toContain('https://kitta81.github.io/reading-log/')
    expect(hrefs).toContain('https://github.com/kitta81/reading-log')
    expect(hrefs).toContain('https://kitta81.github.io/bug-shooter/')
    expect(hrefs).toContain('https://github.com/kitta81/bug-shooter')
    expect(hrefs).toContain('https://kitta81.github.io/pomodoro-timer/')
    expect(hrefs).toContain('https://github.com/kitta81/pomodoro-timer')
    expect(hrefs).toContain('https://kitta81.github.io/firefly-lights/')
    expect(hrefs).toContain('https://github.com/kitta81/firefly-lights')
    expect(hrefs).toContain('https://kitta81.github.io/countdown-timer/')
    expect(hrefs).toContain('https://github.com/kitta81/countdown-timer')
    expect(hrefs).toContain('https://kitta81.github.io/omikuji/')
    expect(hrefs).toContain('https://github.com/kitta81/omikuji')
    expect(hrefs).toContain('https://kitta81.github.io/password-generator/')
    expect(hrefs).toContain('https://github.com/kitta81/password-generator')
    expect(hrefs).toContain('https://kitta81.github.io/unit-converter/')
    expect(hrefs).toContain('https://github.com/kitta81/unit-converter')
    expect(hrefs).toContain('https://kitta81.github.io/stopwatch/')
    expect(hrefs).toContain('https://github.com/kitta81/stopwatch')
    expect(hrefs).toContain('https://kitta81.github.io/character-counter/')
    expect(hrefs).toContain('https://github.com/kitta81/character-counter')
    expect(hrefs).toContain('https://github.com/kitta81/character-counter-cli')
    expect(hrefs).not.toContain('https://kitta81.github.io/character-counter-cli/')
    expect(hrefs).toContain('https://github.com/kitta81/json-formatter-cli')
    expect(hrefs).not.toContain('https://kitta81.github.io/json-formatter-cli/')
    expect(hrefs).toContain('https://kitta81.github.io/discount-calculator/')
    expect(hrefs).toContain('https://github.com/kitta81/discount-calculator')
    expect(hrefs).toContain('https://kitta81.github.io/random-picker/')
    expect(hrefs).toContain('https://github.com/kitta81/random-picker')
    expect(hrefs).toContain('https://kitta81.github.io/bmi-calculator/')
    expect(hrefs).toContain('https://github.com/kitta81/bmi-calculator')
    expect(hrefs).toContain('https://kitta81.github.io/color-converter/')
    expect(hrefs).toContain('https://github.com/kitta81/color-converter')
    expect(hrefs).toContain('https://kitta81.github.io/age-calculator/')
    expect(hrefs).toContain('https://github.com/kitta81/age-calculator')
    expect(hrefs).toContain('https://kitta81.github.io/bill-splitter/')
    expect(hrefs).toContain('https://github.com/kitta81/bill-splitter')
    expect(hrefs).toContain('https://kitta81.github.io/dice-roller/')
    expect(hrefs).toContain('https://github.com/kitta81/dice-roller')
    expect(hrefs).toContain('https://kitta81.github.io/wareki-converter/')
    expect(hrefs).toContain('https://github.com/kitta81/wareki-converter')
    expect(hrefs).toContain('https://kitta81.github.io/pace-calculator/')
    expect(hrefs).toContain('https://github.com/kitta81/pace-calculator')
    expect(hrefs).toContain('https://kitta81.github.io/world-clock/')
    expect(hrefs).toContain('https://github.com/kitta81/world-clock')
    expect(hrefs).toContain('https://kitta81.github.io/laughing-man-filter/')
    expect(hrefs).toContain('https://github.com/kitta81/laughing-man-filter')
    expect(hrefs).toContain('https://kitta81.github.io/kitchen-timer/')
    expect(hrefs).toContain('https://github.com/kitta81/kitchen-timer')
  })

  it('実績の数字は取得できない場合フォールバック値で表示される', () => {
    render(<App />)
    expect(screen.getByText('単体テスト 224 件 ／ カバレッジ 90% ゲート')).toBeInTheDocument()
    expect(screen.getByText('単体テスト 126 件 ／ カバレッジ 90% ゲート')).toBeInTheDocument()
    expect(screen.getByText(/最新版 v0\.10\.1 では/)).toBeInTheDocument()
  })

  it('実績をキーワードで絞り込める', () => {
    render(<App />)
    expect(screen.getByText(/全31件中 31件を表示/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('実績をキーワードで検索'), {
      target: { value: 'おみくじ' },
    })
    expect(screen.getByRole('heading', { name: 'おみくじ' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'ストップウォッチ' })).not.toBeInTheDocument()
    expect(screen.getByText(/全31件中 1件を表示/)).toBeInTheDocument()
  })

  it('実績をタグで絞り込める', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'GAME (1)' }))
    expect(screen.getByRole('heading', { name: 'バグ退治シューティング' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'おみくじ' })).not.toBeInTheDocument()
    expect(screen.getByText(/全31件中 1件を表示/)).toBeInTheDocument()
  })

  it('最も古い実績が表示される', () => {
    render(<App />)
    expect(screen.getByText(/最も古い実績: TODOアプリ開発（DEVELOPMENT）/)).toBeInTheDocument()
  })

  it('最も新しい実績が表示される', () => {
    render(<App />)
    expect(screen.getByText(/最も新しい実績: 定期作業の自動化（AUTOMATION）/)).toBeInTheDocument()
  })

  it('カテゴリ別最新実績が表示される', () => {
    render(<App />)
    // 最新＝登録順でそのカテゴリに最後に現れる実績
    expect(
      screen.getByText(/カテゴリ別最新実績:.*APP: キッチンタイマーツール/),
    ).toBeInTheDocument()
    expect(screen.getByText(/CLI: JSON整形・検証CLI/)).toBeInTheDocument()
    expect(screen.getByText(/AUTOMATION: 定期作業の自動化/)).toBeInTheDocument()
  })

  it('実績タグの種類数が表示される', () => {
    render(<App />)
    expect(screen.getByText(/タグは全12種類/)).toBeInTheDocument()
  })

  it('タグボタンにカテゴリ別件数が表示される', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: 'すべて (31)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'APP (19)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'GAME (1)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'CLI (2)' })).toBeInTheDocument()
  })

  it('絞り込み結果が0件ならメッセージが出て、リセットで全件に戻る', () => {
    render(<App />)
    fireEvent.change(screen.getByLabelText('実績をキーワードで検索'), {
      target: { value: '存在しない言葉xyz' },
    })
    expect(screen.getByText(/条件に合う実績がありません/)).toBeInTheDocument()
    expect(screen.getByText(/全31件中 0件を表示/)).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: '絞り込みをリセット' })[0])
    expect(screen.getByText(/全31件中 31件を表示/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'おみくじ' })).toBeInTheDocument()
  })

  it('ランダム表示ボタンで実績が1件だけ表示され、解除で全件に戻る', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'ランダムに1件表示' }))
    expect(screen.getByText(/ランダム表示中:/)).toBeInTheDocument()
    expect(screen.getByText(/全31件中 1件を表示/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'ランダム表示を解除' }))
    expect(screen.queryByText(/ランダム表示中:/)).not.toBeInTheDocument()
    expect(screen.getByText(/全31件中 31件を表示/)).toBeInTheDocument()
  })

  it('絞り込み結果が0件のときランダム表示ボタンは押せない', () => {
    render(<App />)
    fireEvent.change(screen.getByLabelText('実績をキーワードで検索'), {
      target: { value: '存在しない言葉xyz' },
    })
    expect(screen.getByRole('button', { name: 'ランダムに1件表示' })).toBeDisabled()
  })

  it('並び順を新しい順／古い順に切り替えられる', () => {
    const { container } = render(<App />)
    const caseTitles = () =>
      [...container.querySelectorAll('#results .case h3')].map((h) => h.textContent)
    expect(caseTitles()[0]).toBe('TODOアプリ開発')
    expect(caseTitles().at(-1)).toBe('定期作業の自動化')
    fireEvent.click(screen.getByRole('button', { name: '新しい順' }))
    expect(caseTitles()[0]).toBe('定期作業の自動化')
    expect(caseTitles().at(-1)).toBe('TODOアプリ開発')
    fireEvent.click(screen.getByRole('button', { name: '古い順' }))
    expect(caseTitles()[0]).toBe('TODOアプリ開発')
  })

  it('実績のカテゴリ別割合が表示される', () => {
    render(<App />)
    // 全31件中 APP 19件 = 61.3%、CLI 2件 = 6.5%
    expect(screen.getByText(/カテゴリ別割合:.*APP 19件（61.3%）/)).toBeInTheDocument()
    expect(screen.getByText(/CLI 2件（6.5%）/)).toBeInTheDocument()
  })

  it('実績の年月別件数が表示される', () => {
    render(<App />)
    expect(screen.getByText(/年月別件数: 2026年12月 \d+件/)).toBeInTheDocument()
  })

  it('実績の平均間隔日数が表示される', () => {
    render(<App />)
    // 全実績が2026年12月のため、年月を各月1日として計算すると0.0日
    expect(
      screen.getByText(/実績の平均間隔: 0\.0日（年月を各月1日として計算）/),
    ).toBeInTheDocument()
  })

  it('タグあたり平均実績数が表示される', () => {
    render(<App />)
    // 全31件／12種類 = 約2.583 → 2.6件
    expect(screen.getByText(/タグあたり平均実績数: 2\.6件（全31件／12種類）/)).toBeInTheDocument()
  })

  it('実績の月平均件数が表示される', () => {
    render(<App />)
    // 全31件が2026年12月のため、年月あり全31件／1か月 = 31.0件
    expect(
      screen.getByText(/実績の月平均件数: 31\.0件（年月あり全31件／1か月）/),
    ).toBeInTheDocument()
  })

  it('実績タイトルの平均文字数が表示される', () => {
    render(<App />)
    // 全31件のタイトル合計276文字／31件 = 約8.903 → 8.9文字
    expect(
      screen.getByText(/実績タイトルの平均文字数: 8\.9文字（全31件）/),
    ).toBeInTheDocument()
  })

  it('表示中の実績タイトル一覧をコピーできる', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', {
      ...globalThis.navigator,
      clipboard: { writeText },
    })
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '表示中の実績タイトル一覧をコピー' }))
    expect(await screen.findByText('タイトル一覧をコピーしました')).toBeInTheDocument()
    const copied = writeText.mock.calls[0][0] as string
    expect(copied.split('\n')[0]).toBe('TODOアプリ開発')
    expect(copied).toContain('おみくじ')
  })

  it('Heroに背景動画とスクロールプログレスバーが表示される', () => {
    const { container } = render(<App />)
    const video = container.querySelector('video.hero-video')
    expect(video).not.toBeNull()
    expect(video?.getAttribute('src')).toContain('media/hero-loop.mp4')
    expect(video?.hasAttribute('loop')).toBe(true)
    expect(container.querySelector('.scroll-progress')).not.toBeNull()
    expect(container.querySelector('.video-band')).not.toBeNull()
  })
})
