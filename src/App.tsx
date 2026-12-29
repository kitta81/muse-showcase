import { Suspense, lazy, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { MotionConfig, motion, useScroll, useSpring, useTransform } from 'framer-motion'
import Counter from './components/Counter'
import HeroVideo from './components/HeroVideo'
import Magnetic from './components/Magnetic'
import VideoBand from './components/VideoBand'
import { useIsMobile, useProjectStats } from './hooks'
import type { ProjectStats } from './lib/projectStats'
import {
  averageCasesPerMonth,
  averageCasesPerTag,
  averageIntervalDays,
  averageTitleLength,
  collectTags,
  countByMonth,
  countPublishedApps,
  countByTag,
  formatCaseTitles,
  formatMonth,
  filterCases,
  isFilterActive,
  latestCasesByTag,
  newestCase,
  oldestCase,
  pickRandomCase,
  sortCases,
  tagShares,
  type CaseSortOrder,
} from './lib/caseFilter'
import { formatLastUpdated } from './lib/lastUpdated'

const Scene3D = lazy(() => import('./components/Scene3D'))

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 })
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />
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
        ref.current?.style.setProperty('--mx', `${(px + 0.5) * 100}%`)
        ref.current?.style.setProperty('--my', `${(py + 0.5) * 100}%`)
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

const headReveal = {
  initial: { opacity: 0, y: 30, scale: 0.96 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, margin: '-60px' },
}

function SectionHead({ kicker, title, lead }: { kicker: string; title: string; lead: string }) {
  return (
    <motion.div className="section-head" {...headReveal} transition={{ duration: 0.65, ease: 'easeOut' }}>
      <div className="kicker">{kicker}</div>
      <h2>{title}</h2>
      <motion.div
        className="section-underline"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7, delay: 0.25, ease: 'easeOut' }}
      />
      <p>{lead}</p>
    </motion.div>
  )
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

function buildStats(project: ProjectStats, publishedApps: number) {
  return [
    { to: project.todoTests, suffix: ' 件', label: 'TODOアプリの単体テスト' },
    { to: 6, suffix: ' 機能', label: '一晩で追加した機能' },
    { to: 90, suffix: ' %', label: 'カバレッジの品質ゲート' },
    { to: publishedApps, suffix: ' つ', label: '公開中の自作アプリ' },
  ]
}

type CaseStudy = {
  tag: string
  /** 実績を公開した年月（'YYYY-MM'）。 */
  month: string
  title: string
  body: string
  metric: string
  links?: { label: string; href: string }[]
}

function buildCases(project: ProjectStats): CaseStudy[] {
  return [
    {
      tag: 'DEVELOPMENT',
      month: '2026-12',
      title: 'TODOアプリ開発',
      body: `React + TypeScript 化から、Issue・PR・AIレビュー（Gemini Code Assist）・テスト・CI/CD まで実運用の流れで構築。サブタスクや複数リストなど、機能追加を継続的に回しています。v0.6.0 ではバックエンドを導入し、Supabase（PostgreSQL + RLS）と Google ログインを追加。ログインするとアカウント単位でクラウド同期し、未ログイン時は localStorage のみで動作します。あわせて App.tsx を domain / hooks / components へ分割する大規模リファクタも実施しました。v0.8.0 で Sentry によるエラー監視、v0.9.0 で GitHub Actions による30分間隔の死活監視（公開中の3サイトが対象で、ダウン時は Issue を自動作成し、復旧時に自動で閉じる）が稼働し始め、運用面も整いました。v0.10.0 ではテンプレートリポジトリ化し、手順書（docs/template.md）と初期化スクリプト、開発環境の再現性整備、AIツール向けの入口ファイルまで『型』として整備。最新版 ${project.todoVersion} では TypeScript 7 をサイドバイサイド方式（型チェックは TS 7、Lint は TS 6 の API）で導入し、周辺ツールの対応を待たずに最新コンパイラへ移行しています。`,
      metric: `単体テスト ${project.todoTests} 件 ／ カバレッジ 90% ゲート`,
    links: [
      { label: 'サイトを開く', href: 'https://kitta81.github.io/todo-app/' },
      { label: 'リポジトリ', href: 'https://github.com/kitta81/todo-app' },
    ],
  },
    {
      tag: 'DASHBOARD',
      month: '2026-12',
      title: 'TODOアプリ開発ダッシュボード',
      body: 'TODOアプリ（kitta81/todo-app）の開発状況を GitHub API から取得して可視化するダッシュボード。最新バージョン、総リリース数、累計マージPR数、クローズ済みIssue数、CI成功率、CI平均所要時間の KPI に加え、週ごとのマージPR数グラフ、CI実行結果の推移、リリースのタイムライン、最近のPR一覧を表示します。さらに、PRの平均リードタイムやIssueの平均クローズ日数といったリードタイム系の指標、PRサイズとレビューコメント数、テスト数・カバレッジの推移グラフも表示します。データはブラウザから API を取得し、localStorage にキャッシュして表示します。',
      metric: '単体テスト 33 件 ／ GitHub API + Mantine',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/todo-dev-dashboard/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/todo-dev-dashboard' },
      ],
    },
    {
      tag: 'TEMPLATE',
      month: '2026-12',
      title: '読書記録アプリ',
      body: 'TODOアプリをテンプレートリポジトリとして生成した、最初の派生アプリ。本の登録（タイトル・著者）に、読みたい／読書中／読了の状態管理、★1〜5の評価、読了日、一言感想の記録ができ、検索・状態フィルタ、状態別の冊数と今年の読了数の統計を表示します。データは localStorage に保存し、JSON のエクスポート／インポート、ダークモード、PWA に対応。CI、CodeQL、メトリクス履歴、死活監視、ブランチ保護、Gemini レビューといったテンプレート由来の土台をそのまま継承しています。',
      metric: `単体テスト ${project.readingTests} 件 ／ カバレッジ 90% ゲート`,
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/reading-log/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/reading-log' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: 'FF7風ポモドーロタイマー',
      body: 'TODOアプリのテンプレートから作った、1997年版『ファイナルファンタジーVII』のUIを再現した Materia UI 製のポモドーロタイマー。集中時間の進行を ATB ゲージ風に表示し、集中セッションが終わると Limit Break 演出と効果音で知らせます。集中・休憩・長い休憩の時間は変更でき、セッション数と集中時間は localStorage に記録します。',
      metric: '単体テスト 94 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/pomodoro-timer/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/pomodoro-timer' },
      ],
    },
    {
      tag: 'ART',
      month: '2026-12',
      title: '光の森',
      body: '画面をなぞるとホタルが生まれ、光と音が重なるインタラクティブ作品。なぞった軌跡に沿ってホタルが舞い、ふわりと漂いながら明滅して、ゆっくり消えていく。なぞるたびに Web Audio API でペンタトニックの短いトーンが重なり、サウンドのオン・オフを切り替えられる。背景は深い緑から黒へのグラデーションに木々のシルエットを重ねた暗い森で、保存するのはサウンド設定のみ。PWA にも対応している。',
      metric: '単体テスト 100 件 ／ Canvas 2D + Web Audio',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/firefly-lights/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/firefly-lights' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: 'カウントダウンタイマー',
      body: 'TODOアプリのテンプレートから作った、目標日時までの残り時間を表示するミニアプリ。タイトルと目標日時を登録すると「あと○日 ○時間 ○分 ○秒」を1秒ごとにリアルタイム表示し、期限を過ぎると終了表示に切り替わります。複数のカウントダウンを期限の近い順に並べて管理でき、データは localStorage に保存して再訪時に復元します。PWA にも対応しています。',
      metric: '単体テスト 60 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/countdown-timer/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/countdown-timer' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: 'おみくじ',
      body: 'TODOアプリのテンプレートから作った、今日の運勢を引くミニアプリ。ボタンを押すと総合運勢（大吉・中吉・小吉・吉・末吉・凶）を重み付きで抽選し、運勢ごとの一言メッセージと、仕事運・金運・健康運・恋愛運の項目別運勢を表示します。引いた結果は履歴として localStorage に保存し、直近の結果を再訪時に復元します。PWA にも対応しています。',
      metric: '単体テスト 57 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/omikuji/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/omikuji' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: 'パスワード生成器',
      body: 'TODOアプリのテンプレートから作った、ランダムパスワードを生成するミニアプリ。長さ（8〜64文字）と文字種（小文字・大文字・数字・記号）を選ぶと、暗号学的に安全な乱数（crypto.getRandomValues）で生成し、強度の目安も表示します。生成したパスワードは保存せず、設定だけを localStorage に残します。PWA にも対応しています。',
      metric: '単体テスト 70 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/password-generator/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/password-generator' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: '単位変換ツール',
      body: 'TODOアプリのテンプレートから作った、長さ・重さ・温度など8カテゴリ57単位を変換できるミニアプリ。数値を入力すると変換先の単位で即座に結果を表示し、変換元と変換先の入れ替えや結果のコピーにも対応します。設定は localStorage に保存して再訪時に復元し、PWA にも対応しています。',
      metric: '単体テスト 100 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/unit-converter/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/unit-converter' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: 'ストップウォッチ',
      body: 'TODOアプリのテンプレートから作った、ラップ記録付きのストップウォッチ。計測の開始・一時停止・再開・リセットに加え、計測中にラップを記録して一覧で確認できます。PWA にも対応しています。',
      metric: '単体テスト 79 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/stopwatch/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/stopwatch' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: '文字数カウンター',
      body: 'TODOアプリのテンプレートから作った、入力したテキストの文字数を数えるミニアプリ。文字数に加えて行数・段落・単語・文・UTF-8バイト数・原稿用紙換算までまとめて表示します。PWA にも対応しています。',
      metric: '単体テスト 67 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/character-counter/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/character-counter' },
      ],
    },
    {
      tag: 'CLI',
      month: '2026-12',
      title: '文字数カウンターCLI',
      body: 'Web版の文字数カウンターをターミナル向けに作ったCLIツール。ファイルや標準入力から文字数・行数・バイト数を数えます。GitHubから直接実行できる形で配布し、npx github:kitta81/character-counter-cli でそのまま使えます。',
      metric: '単体テスト 7 件 ／ TypeScript CLI',
      links: [
        { label: 'リポジトリ', href: 'https://github.com/kitta81/character-counter-cli' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: 'ランダム選択ツール',
      body: 'TODOアプリのテンプレートから作った、候補を入力して1つ抽選するミニアプリ。候補は1行1件で入力し、件数を表示しながら抽選・再抽選・クリアができます。候補は localStorage に保存して再訪時に復元し、PWA にも対応しています。',
      metric: '単体テスト 65 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/random-picker/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/random-picker' },
      ],
    },
    {
      tag: 'CLI',
      month: '2026-12',
      title: 'JSON整形・検証CLI',
      body: '標準入力やファイルのJSONを整形・検証するCLIツール。インデント幅の指定や1行への圧縮、キーの再帰的な並べ替えに加え、トップレベルキーの一覧表示やパス指定での値抽出もできます。不正なJSONは理由を表示して終了コード1で知らせます。GitHubから直接実行できる形で配布し、npx github:kitta81/json-formatter-cli でそのまま使えます。',
      metric: '単体テスト 28 件 ／ TypeScript CLI',
      links: [
        { label: 'リポジトリ', href: 'https://github.com/kitta81/json-formatter-cli' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: '割引・割合計算ツール',
      body: 'TODOアプリのテンプレートから作った、割引後の価格・割引額・税込価格、割引後価格からの元価格の逆算、割合・増減率を入力するたびに即計算する日常計算ツール。消費税率は10%と8%（軽減）を切り替えられ、入力は localStorage に保存して再訪時に復元し、PWA にも対応しています。',
      metric: '単体テスト 64 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/discount-calculator/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/discount-calculator' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: 'BMI計算ツール',
      body: 'TODOアプリのテンプレートから作った、身長と体重からBMIを計算するミニアプリ。日本肥満学会の基準（18.5 / 25 / 30 / 35 / 40）で低体重・普通体重・肥満（1〜4度）を判定し、標準体重（BMI 22）・標準体重との差・普通体重の範囲も表示します。入力は localStorage に保存して再訪時に復元し、PWA にも対応しています。',
      metric: '単体テスト 58 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/bmi-calculator/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/bmi-calculator' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: '色コード変換ツール',
      body: 'TODOアプリのテンプレートから作った、HEXとRGBを相互に変換するミニアプリ。#RGB の短縮形や # 省略・大文字小文字にも対応し、色プレビューとHEX / RGBのコピー、不正入力のエラー表示も備えます。入力は localStorage に保存して再訪時に復元し、PWA にも対応しています。',
      metric: '単体テスト 63 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/color-converter/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/color-converter' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: '年齢・日数計算ツール',
      body: 'TODOアプリのテンプレートから作った、生年月日から年齢と経過日数を計算するミニアプリ。基準日（初期値は今日）時点の満年齢を「◯歳◯か月◯日」で表示し、経過日数・経過週数・次の誕生日までの日数も計算します。うるう日生まれは平年は3月1日を誕生日として扱い、結果のコピーにも対応。入力は localStorage に保存して再訪時に復元し、PWA にも対応しています。',
      metric: '単体テスト 62 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/age-calculator/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/age-calculator' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: '割り勘計算ツール',
      body: 'TODOアプリのテンプレートから作った、合計金額と人数から1人あたりを計算するミニアプリ。端数は1 / 10 / 100 / 500 / 1000円単位で切り上げを選べ、集まる金額と余りも表示します。結果のコピーにも対応し、入力は localStorage に保存して再訪時に復元、PWA にも対応しています。',
      metric: '単体テスト 64 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/bill-splitter/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/bill-splitter' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: 'サイコロツール',
      body: 'TODOアプリのテンプレートから作った、個数と面数を選んで振るサイコロツール。出目の一覧と合計に加え、平均・最大・最小も表示し、直近10回の履歴と結果のコピーにも対応します。設定は localStorage に保存して再訪時に復元し、PWA にも対応しています。',
      metric: '単体テスト 68 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/dice-roller/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/dice-roller' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: '和暦・西暦変換ツール',
      body: 'TODOアプリのテンプレートから作った、西暦と和暦（明治〜令和）を相互変換するミニアプリ。改元の境界年（1912・1926・1989・2019年）は両方の元号で表示し、1年は「元年」と表示します。結果のコピーにも対応し、入力は localStorage に保存して再訪時に復元、PWA にも対応しています。',
      metric: '単体テスト 81 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/wareki-converter/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/wareki-converter' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: 'ペース計算ツール',
      body: 'TODOアプリのテンプレートから作った、距離（km）と時間（時・分・秒）から1kmあたりのペースと速度を入力のたびに即計算するミニアプリ。結果のコピーにも対応し、不正な入力ではエラーを表示します。入力は localStorage に保存して再訪時に復元し、PWA にも対応しています。',
      metric: '単体テスト 65 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/pace-calculator/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/pace-calculator' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: '世界時計ツール',
      body: 'TODOアプリのテンプレートから作った、主要都市の現在時刻を並べて表示するミニアプリ。東京・ロンドン・パリ・ニューヨークなど各都市の時刻・日付・曜日・UTCオフセットを1秒ごとに更新し、夏時間にも自動で追随します。都市の追加・削除と24時間／12時間表示の切替ができ、設定は localStorage に保存して再訪時に復元します。PWA にも対応しています。',
      metric: '単体テスト 59 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/world-clock/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/world-clock' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: '笑い男フィルター',
      body: 'TODOアプリのテンプレートから作った、カメラ映像の顔をブラウザ内で検出し、検出した全ての顔に笑い男風ロゴ（自作描画）やアップロードしたGIF（アニメーション含む）を重ねるミニアプリ。映像もGIFもサーバーに送らず、GIFは保存しません。PWA にも対応しています。',
      metric: '単体テスト 81 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/laughing-man-filter/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/laughing-man-filter' },
      ],
    },
    {
      tag: 'APP',
      month: '2026-12',
      title: 'キッチンタイマーツール',
      body: 'TODOアプリのテンプレートから作った、分・秒を指定してカウントダウンするミニアプリ。0分0秒〜99分59秒の範囲で指定でき、1・3・5・10・15分のプリセット、一時停止・再開・リセット、残り時間と経過割合の表示に対応します。終了時は画面表示と通知音（Web Audioで生成、オン・オフ切替可）で知らせ、設定は localStorage に保存して再訪時に復元します。PWA にも対応しています。',
      metric: '単体テスト 63 件 ／ カバレッジ 90% ゲート',
      links: [
        { label: 'サイトを開く', href: 'https://kitta81.github.io/kitchen-timer/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/kitchen-timer' },
      ],
    },
    {
      tag: 'GAME',
      month: '2026-12',
      title: 'バグ退治シューティング',
      body: 'Canvas 2D で描く縦スクロールシューティング。直進・サイン波・狙撃・分裂など敵バグ5種と大型ボス「本番障害」、ショット強化やシールドのパワーアップを実装。効果音は Web Audio API で合成し、素材ファイルなしで鳴らしています。',
      metric: '単体テスト 23 件 ／ Canvas 2D + Web Audio',
      links: [
        { label: 'ゲームで遊ぶ', href: 'https://kitta81.github.io/bug-shooter/' },
        { label: 'リポジトリ', href: 'https://github.com/kitta81/bug-shooter' },
      ],
    },
    {
      tag: 'RELEASE',
      month: '2026-12',
      title: 'リリース自動化',
      body: 'release-please と専用の GitHub App を組み合わせ、リリースPRの作成からCIの自動起動、タグとリリースノートの公開までを自動化。手作業のリリース手順をなくしました。',
      metric: 'GitHub App トークンでPRにCIが自動起動',
    },
    {
      tag: 'QUALITY',
      month: '2026-12',
      title: '品質管理とAIレビュー',
      body: 'PRごとにAIレビューの指摘へ全件対応し、単体テストとカバレッジのゲート、CodeQL と npm audit によるセキュリティチェックをCIに組み込んでいます。',
      metric: 'カバレッジ 90% ゲート ／ 依存の自動更新',
    },
    {
      tag: 'SHOWCASE',
      month: '2026-12',
      title: 'このサイトの構築',
      body: 'このショーケース自体も Muse が構築しました。React Three Fiber の3Dシーンと Framer Motion のアニメーションで、動きのあるページを実装し、CI/CD で公開しています。',
      metric: 'Three.js + Framer Motion ／ GitHub Pages',
    },
    {
      tag: 'RESEARCH',
      month: '2026-12',
      title: '調査レポートの作成',
      body: '公式ページや一次情報をあたり、数字で裏付けた比較表やレポートにまとめます。結論だけでなく、根拠とトレードオフまで添えて渡します。',
      metric: '一次情報の確認を前提に調査',
    },
    {
      tag: 'AUTOMATION',
      month: '2026-12',
      title: '定期作業の自動化',
      body: '定期的なチェックや集計、レポート作成をスケジュール実行し、変化があったときだけ知らせる仕組みを作ります。決めた範囲を超えて勝手に動くことはありません。',
      metric: 'スケジュール実行 ／ 変化時のみ通知',
    },
  ]
}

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
  const project = useProjectStats()
  const cases = useMemo(() => buildCases(project), [project])
  const stats = buildStats(project, countPublishedApps(cases))
  const marquee = [...marqueeWords, ...marqueeWords]

  const [caseKeyword, setCaseKeyword] = useState('')
  const [caseTag, setCaseTag] = useState<string | null>(null)
  const caseTags = useMemo(() => collectTags(cases), [cases])
  const caseTagCounts = useMemo(() => countByTag(cases), [cases])
  const caseMonthCounts = useMemo(() => countByMonth(cases), [cases])
  const caseTagShares = useMemo(() => tagShares(cases), [cases])
  const caseLatestByTag = useMemo(() => latestCasesByTag(cases), [cases])
  const caseAverageIntervalDays = useMemo(() => averageIntervalDays(cases), [cases])
  const caseAveragePerTag = useMemo(() => averageCasesPerTag(cases), [cases])
  const caseMonthlyAverage = useMemo(() => averageCasesPerMonth(cases), [cases])
  const caseAverageTitleLength = useMemo(() => averageTitleLength(cases), [cases])
  const [caseOrder, setCaseOrder] = useState<CaseSortOrder>('oldest')
  const visibleCases = useMemo(
    () => sortCases(filterCases(cases, { keyword: caseKeyword, tag: caseTag }), caseOrder),
    [cases, caseKeyword, caseTag, caseOrder],
  )
  const caseFilterActive = isFilterActive({ keyword: caseKeyword, tag: caseTag })
  const [randomCaseTitle, setRandomCaseTitle] = useState<string | null>(null)
  const displayedCases =
    randomCaseTitle === null
      ? visibleCases
      : visibleCases.filter((caseStudy) => caseStudy.title === randomCaseTitle)
  const resetCaseFilter = () => {
    setCaseKeyword('')
    setCaseTag(null)
    setRandomCaseTitle(null)
    setTitlesCopyState('idle')
  }
  const [titlesCopyState, setTitlesCopyState] = useState<'idle' | 'done' | 'failed'>('idle')
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current)
    },
    [],
  )
  const copyCaseTitles = async () => {
    if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current)
    try {
      if (!navigator.clipboard) throw new Error('clipboard unavailable')
      await navigator.clipboard.writeText(formatCaseTitles(displayedCases))
      setTitlesCopyState('done')
    } catch {
      setTitlesCopyState('failed')
    }
    copyTimeoutRef.current = setTimeout(() => setTitlesCopyState('idle'), 2000)
  }
  const showRandomCase = () => {
    const picked = pickRandomCase(visibleCases, Math.random, randomCaseTitle)
    if (picked) setRandomCaseTitle(picked.title)
  }

  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroContentY = useTransform(heroProgress, [0, 1], [0, 130])
  const heroContentOpacity = useTransform(heroProgress, [0, 0.75], [1, 0.2])
  const heroCanvasY = useTransform(heroProgress, [0, 1], [0, 60])

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <header className="hero" ref={heroRef}>
        <HeroVideo light={isMobile} />
        <motion.div className="hero-canvas" style={{ y: heroCanvasY }} aria-hidden="true">
          <Suspense fallback={<div className="hero-canvas-fallback" />}>
            <Scene3D light={isMobile} />
          </Suspense>
        </motion.div>
        <motion.div
          className="hero-content"
          style={{ y: heroContentY, opacity: heroContentOpacity }}
        >
          <motion.span
            className="hero-badge"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            PERSONAL AI AGENT
          </motion.span>
          <h1 aria-label="Muse">
            {'Muse'.split('').map((ch, i) => (
              <span key={i} className="h1-char" aria-hidden="true">
                <motion.span
                  className="gradient-text"
                  initial={{ y: '112%', rotate: 8 }}
                  animate={{ y: 0, rotate: 0 }}
                  transition={{ duration: 0.75, delay: 0.15 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  {ch}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            className="hero-lead"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55 }}
          >
            調べる、作る、見守る。毎日を少し前に進めるAI。
          </motion.p>
          <motion.p
            className="hero-sub"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            Muse は、リサーチから開発、定期的な見守りや生活のサポートまでを担うパーソナルエージェント。
            頼まれた範囲を決めて任せれば、あとは自律的に進めて、結果を数字と事実で報告します。
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.85 }}
          >
            <Magnetic>
              <motion.a
                className="hero-cta"
                href="#capabilities"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
              >
                できることを見る
              </motion.a>
            </Magnetic>
          </motion.div>
          <div className="scroll-hint">SCROLL ↓</div>
        </motion.div>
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
          <SectionHead
            kicker="CAPABILITIES"
            title="できること"
            lead="得意なのは、調べて、作って、回し続けること。"
          />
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

      <VideoBand />

      <Wave fill="#14102b" />
      <section className="block" id="results" style={{ background: '#14102b', paddingTop: '3.5rem' }}>
        <div className="wrap">
          <SectionHead
            kicker="TRACK RECORD"
            title="実績"
            lead="実際に動いている仕組みと、そこで出た数字です。"
          />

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

          <div className="case-filter">
            <label className="case-search">
              <span className="case-search-label">実績を検索</span>
              <input
                type="search"
                value={caseKeyword}
                onChange={(e) => {
                  setCaseKeyword(e.target.value)
                  setRandomCaseTitle(null)
                }}
                placeholder="キーワードで検索（例: Canvas、テスト）"
                aria-label="実績をキーワードで検索"
              />
            </label>
            <div className="case-tags" role="group" aria-label="タグで絞り込み">
              <button
                type="button"
                className={caseTag === null ? 'case-tag is-active' : 'case-tag'}
                aria-pressed={caseTag === null}
                onClick={() => {
                  setCaseTag(null)
                  setRandomCaseTitle(null)
                }}
              >
                すべて ({cases.length})
              </button>
              {caseTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={caseTag === tag ? 'case-tag is-active' : 'case-tag'}
                  aria-pressed={caseTag === tag}
                  onClick={() => {
                  setCaseTag(caseTag === tag ? null : tag)
                  setRandomCaseTitle(null)
                }}
                >
                  {tag} ({caseTagCounts.get(tag) ?? 0})
                </button>
              ))}
            </div>
            <div className="case-sort" role="group" aria-label="並び順">
              <span className="case-sort-label">並び順</span>
              <button
                type="button"
                className={caseOrder === 'oldest' ? 'case-tag is-active' : 'case-tag'}
                aria-pressed={caseOrder === 'oldest'}
                onClick={() => setCaseOrder('oldest')}
              >
                古い順
              </button>
              <button
                type="button"
                className={caseOrder === 'newest' ? 'case-tag is-active' : 'case-tag'}
                aria-pressed={caseOrder === 'newest'}
                onClick={() => setCaseOrder('newest')}
              >
                新しい順
              </button>
            </div>
            <div className="case-random">
              <button
                type="button"
                className="case-tag"
                onClick={showRandomCase}
                disabled={visibleCases.length === 0}
              >
                ランダムに1件表示
              </button>
              {randomCaseTitle !== null && (
                <>
                  <span>ランダム表示中: {randomCaseTitle}</span>
                  <button
                    type="button"
                    className="case-reset"
                    onClick={() => setRandomCaseTitle(null)}
                  >
                    ランダム表示を解除
                  </button>
                </>
              )}
            </div>
            {caseMonthCounts.length > 0 && (
              <p className="case-months">
                年月別件数:{' '}
                {caseMonthCounts
                  .map(({ month, count }) => `${formatMonth(month)} ${count}件`)
                  .join(' ／ ')}
              </p>
            )}
            {caseTagShares.length > 0 && (
              <p className="case-months">
                カテゴリ別割合:{' '}
                {caseTagShares
                  .map(({ tag, count, percent }) => `${tag} ${count}件（${percent}%）`)
                  .join(' ／ ')}
              </p>
            )}
            {caseLatestByTag.length > 0 && (
              <p className="case-months">
                カテゴリ別最新実績:{' '}
                {caseLatestByTag
                  .map(({ tag, caseStudy }) => `${tag}: ${caseStudy.title}`)
                  .join(' ／ ')}
              </p>
            )}
            {caseAveragePerTag !== null && (
              <p className="case-months">
                タグあたり平均実績数: {caseAveragePerTag.toFixed(1)}件（全{cases.length}件／
                {caseTags.length}種類）
              </p>
            )}
            {caseAverageIntervalDays !== null && (
              <p className="case-months">
                実績の平均間隔: {caseAverageIntervalDays.toFixed(1)}日（年月を各月1日として計算）
              </p>
            )}
            {caseMonthlyAverage !== null && (
              <p className="case-months">
                実績の月平均件数: {caseMonthlyAverage.average.toFixed(1)}件（年月あり全
                {caseMonthlyAverage.total}件／{caseMonthlyAverage.months}か月）
              </p>
            )}
            {caseAverageTitleLength !== null && (
              <p className="case-months">
                実績タイトルの平均文字数: {caseAverageTitleLength.toFixed(1)}文字（全
                {cases.length}件）
              </p>
            )}
            {oldestCase(cases) && (
              <p className="case-oldest">
                最も古い実績: {oldestCase(cases)?.title}（{oldestCase(cases)?.tag}）
              </p>
            )}
            {newestCase(cases) && (
              <p className="case-newest">
                最も新しい実績: {newestCase(cases)?.title}（{newestCase(cases)?.tag}）
              </p>
            )}
            <div className="case-copy">
              <button
                type="button"
                className="case-tag"
                onClick={() => void copyCaseTitles()}
                disabled={displayedCases.length === 0}
              >
                {titlesCopyState === 'done'
                  ? 'タイトル一覧をコピーしました'
                  : titlesCopyState === 'failed'
                    ? 'コピーできませんでした'
                    : '表示中の実績タイトル一覧をコピー'}
              </button>
            </div>
            <p className="case-count" aria-live="polite">
              全{cases.length}件中 {displayedCases.length}件を表示（タグは全{caseTags.length}種類）
              {caseFilterActive && (
                <button type="button" className="case-reset" onClick={resetCaseFilter}>
                  絞り込みをリセット
                </button>
              )}
            </p>
          </div>

          {displayedCases.length === 0 ? (
            <div className="case-empty">
              <p>条件に合う実績がありません。キーワードやタグを変えてみてください。</p>
              <button type="button" className="case-reset" onClick={resetCaseFilter}>
                絞り込みをリセット
              </button>
            </div>
          ) : (
          <div className="cases">
            {displayedCases.map((c, i) => (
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
                {c.links && (
                  <div className="case-links">
                    {c.links.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                        {l.label} →
                      </a>
                    ))}
                  </div>
                )}
              </motion.article>
            ))}
          </div>
          )}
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
          <p style={{ marginTop: '0.4rem' }}>最終更新: {formatLastUpdated(__LAST_UPDATED__)}</p>
        </div>
      </footer>
    </MotionConfig>
  )
}
