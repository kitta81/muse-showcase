import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./components/Scene3D', () => ({
  default: () => <div data-testid="scene3d-stub" />,
}))

describe('App', () => {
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
      'バグ退治シューティング',
      'リリース自動化',
      '品質管理とAIレビュー',
      'このサイトの構築',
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
