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
    for (const title of ['TODOアプリ開発', '歩行進捗トラッカー', 'レシートOCR台帳', 'ANAセールの見守り']) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    }
  })
})
