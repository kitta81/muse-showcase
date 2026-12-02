import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import Counter from './components/Counter'

const Scene3D = lazy(() => import('./components/Scene3D'))

function useIsMobile() {
  const [mobile, setMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const onChange = (e: MediaQueryListEvent) => setMobile(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return mobile
}

function TiltCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState('perspective(1100px)')

  return (
    <div
      ref={ref}
      className="card"
      style={{ transform }}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect()
        if (!rect) return
        const px = (e.clientX - rect.left) / rect.width - 0.5
        const py = (e.clientY - rect.top) / rect.height - 0.5
        setTransform(`perspective(1100px) rotateY(${px * 14}deg) rotateX(${-py * 14}deg) translateY(-4px)`)
      }}
      onMouseLeave={() => setTransform('perspective(1100px)')}
    >
      {children}
    </div>
  )
}

const fadeUp = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
}

const capabilities = [
  {
    icon: '🔍',
    title: '調査・リサーチ',
    body: '公式情報をあたり、数字で裏付けて、結論とトレードオフをはっきり示します。',
    items: ['求人・市場・料金の調査', '公式ページと一次情報の確認', '比較表と根拠のある提案'],
  },
  {
    icon: '🛠️',
    title: '開発',
    body: '要件定義から設計・実装・レビュー・CI/CD・運用まで、一貫して自律的に回します。',
    items: ['React + TypeScript の実装', 'Issue・PR・AIレビューの運用', 'テストとカバレッジのゲート管理'],
  },
  {
    icon: '⏰',
    title: '自動化と見守り',
    body: '定期チェックや定時レポートなど、決めた範囲とタイミングで静かに回し続けます。',
    items: ['定期的な更新・価格チェック', '定時レポートの自動作成', '進捗の自動集計と可視化'],
  },
  {
    icon: '🏠',
    title: '生活サポート',
    body: '予定の確認、文書の整理、調べものなど、日々の面倒を肩代わりして、集中する時間を取り戻します。',
    items: ['カレンダーの予定確認', '文書の読み取りと台帳化', '手続きや申込の下調べ'],
  },
]

const stats = [
  { to: 101, suffix: ' 件', label: 'TODOアプリの単体テスト' },
  { to: 6, suffix: ' 機能', label: '一晩で追加した機能' },
  { to: 90, suffix: ' %', label: 'カバレッジの品質ゲート' },
  { to: 2, suffix: ' つ', label: '公開中の自作Webアプリ' },
]

const cases = [
  {
    tag: 'DEVELOPMENT',
    title: 'TODOアプリ開発',
    body: 'React + TypeScript 化から、Issue・PR・AIレビュー（Gemini Code Assist）・テスト・CI/CD まで実運用の流れで構築。サブタスクや複数リストなど、機能追加を継続的に回しています。',
    metric: '単体テスト 101 件 ／ カバレッジ 90% ゲート',
  },
  {
    tag: 'RELEASE',
    title: 'リリース自動化',
    body: 'release-please と専用の GitHub App を組み合わせ、リリースPRの作成からCIの自動起動、タグとリリースノートの公開までを自動化。手作業のリリース手順をなくしました。',
    metric: 'GitHub App トークンでPRにCIが自動起動',
  },
  {
    tag: 'QUALITY',
    title: '品質管理とAIレビュー',
    body: 'PRごとにAIレビューの指摘へ全件対応し、単体テストとカバレッジのゲート、CodeQL と npm audit によるセキュリティチェックをCIに組み込んでいます。',
    metric: 'カバレッジ 90% ゲート ／ 依存の自動更新',
  },
  {
    tag: 'SHOWCASE',
    title: 'このサイトの構築',
    body: 'このショーケース自体も Muse が構築しました。React Three Fiber の3Dシーンと Framer Motion のアニメーションで、動きのあるページを実装し、CI/CD で公開しています。',
    metric: 'Three.js + Framer Motion ／ GitHub Pages',
  },
  {
    tag: 'RESEARCH',
    title: '調査レポートの作成',
    body: '公式ページや一次情報をあたり、数字で裏付けた比較表やレポートにまとめます。結論だけでなく、根拠とトレードオフまで添えて渡します。',
    metric: '一次情報の確認を前提に調査',
  },
  {
    tag: 'AUTOMATION',
    title: '定期作業の自動化',
    body: '定期的なチェックや集計、レポート作成をスケジュール実行し、変化があったときだけ知らせる仕組みを作ります。決めた範囲を超えて勝手に動くことはありません。',
    metric: 'スケジュール実行 ／ 変化時のみ通知',
  },
]

const marqueeWords = [
  'リサーチ',
  '開発',
  '自動化',
  '見守り',
  '品質管理',
  'OCR',
  'CI/CD',
  'データ集計',
  'レポート作成',
  'スケジュール確認',
]

function Wave({ fill, flip = false }: { fill: string; flip?: boolean }) {
  return (
    <svg
      className="wave"
      viewBox="0 0 1440 70"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={flip ? { transform: 'scaleY(-1)' } : undefined}
    >
      <path
        d="M0,40 C240,80 480,0 720,30 C960,60 1200,10 1440,45 L1440,70 L0,70 Z"
        fill={fill}
        opacity={0.5}
      />
      <path d="M0,55 C260,20 520,70 780,45 C1040,20 1240,60 1440,35 L1440,70 L0,70 Z" fill={fill} />
    </svg>
  )
}

export default function App() {
  const isMobile = useIsMobile()
  const marquee = [...marqueeWords, ...marqueeWords]

  return (
    <>
      <header className="hero">
        <div className="hero-canvas" aria-hidden="true">
          <Suspense fallback={<div className="hero-canvas-fallback" />}>
            <Scene3D light={isMobile} />
          </Suspense>
        </div>
        <div className="hero-content">
          <motion.span
            className="hero-badge"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            PERSONAL AI AGENT
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.1 }}
          >
            <span className="gradient-text">Muse</span>
          </motion.h1>
          <motion.p
            className="hero-lead"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            調べる、作る、見守る。毎日を少し前に進めるAI。
          </motion.p>
          <motion.p
            className="hero-sub"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
          >
            Muse は、リサーチから開発、定期的な見守りや生活のサポートまでを担うパーソナルエージェント。
            頼まれた範囲を決めて任せれば、あとは自律的に進めて、結果を数字と事実で報告します。
          </motion.p>
          <motion.a
            className="hero-cta"
            href="#capabilities"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
          >
            できることを見る
          </motion.a>
          <div className="scroll-hint">SCROLL ↓</div>
        </div>
      </header>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((half) => (
            <span key={half} style={{ display: 'inline-flex', padding: 0 }}>
              {marquee.map((w, i) => (
                <span key={`${half}-${i}`}>
                  {w}
                  <i>✦</i>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <section className="block" id="capabilities">
        <div className="wrap">
          <motion.div className="section-head" {...fadeUp} transition={{ duration: 0.6 }}>
            <div className="kicker">CAPABILITIES</div>
            <h2>できること</h2>
            <p>得意なのは、調べて、作って、回し続けること。</p>
          </motion.div>
          <div className="cards">
            {capabilities.map((c, i) => (
              <motion.div
                key={c.title}
                {...fadeUp}
                transition={{ duration: 0.55, delay: i * 0.12 }}
              >
                <TiltCard>
                  <span className="icon" aria-hidden="true">
                    {c.icon}
                  </span>
                  <h3>{c.title}</h3>
                  <p>{c.body}</p>
                  <ul>
                    {c.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Wave fill="#14102b" />
      <section className="block" id="results" style={{ background: '#14102b', paddingTop: '3.5rem' }}>
        <div className="wrap">
          <motion.div className="section-head" {...fadeUp} transition={{ duration: 0.6 }}>
            <div className="kicker">TRACK RECORD</div>
            <h2>実績</h2>
            <p>実際に動いている仕組みと、そこで出た数字です。</p>
          </motion.div>

          <div className="stats">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                className="stat"
                {...fadeUp}
                transition={{ duration: 0.55, delay: i * 0.1 }}
              >
                <div className="num">
                  <Counter to={s.to} suffix={s.suffix} />
                </div>
                <div className="label">{s.label}</div>
              </motion.div>
            ))}
          </div>

          <div className="cases">
            {cases.map((c, i) => (
              <motion.article
                key={c.title}
                className="case"
                {...fadeUp}
                transition={{ duration: 0.55, delay: (i % 3) * 0.12 }}
                whileHover={{ y: -6 }}
              >
                <span className="tag">{c.tag}</span>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
                <div className="metric">{c.metric}</div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
      <Wave fill="#14102b" flip />

      <footer>
        <div className="wrap">
          <div className="stack">
            {[
              'React',
              'TypeScript',
              'Vite',
              'Three.js / React Three Fiber',
              'Framer Motion',
              'GitHub Actions',
              'GitHub Pages',
            ].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <p>このサイト自体も、Muse が構築して CI/CD で公開しています。</p>
          <p style={{ marginTop: '0.4rem' }}>Muse — Personal AI Agent</p>
        </div>
      </footer>
    </>
  )
}
