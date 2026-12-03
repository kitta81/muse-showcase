# muse-showcase 進捗

## 2026-12-03
- [x] Vite (React + TypeScript) でプロジェクト作成
- [x] 依存追加: three / @react-three/fiber / @react-three/drei / framer-motion、テスト用に vitest / @testing-library/react / @testing-library/jest-dom / jsdom / @types/three
- [x] Hero: react-three-fiber の3Dシーン（浮遊ジオメトリ＋Sparkles、マウス視差、Canvas は遅延読み込み、モバイルは軽量化）
- [x] 「できること」4カード（framer-motion 出現アニメーション＋ホバーの3Dチルト）
- [x] 「実績」: アニメーションカウンター（101件 / 6機能 / 90% / 公開アプリ2つ）＋ケーススタディ6件（公開プロジェクトに紐づく一般的な内容のみ。個人的な事例・数字はユーザー指示により掲載しない）
- [x] マーキー、ウェーブ区切り、スムーズスクロール、フッター（使用技術）
- [x] Vitest スモークテスト3件（Scene3D はモック）
- [x] CI（テスト＋ビルド）と GitHub Pages デプロイ（公式 Pages アクション方式、base=/muse-showcase/）
- [x] ローカルビルド・テスト確認（テスト3件パス、ビルド成功）
- [x] GitHub へ push（初期コミット。空リポジトリのため contents API で main を作成してから gh_push_files で送信）
- [x] CI のビルド失敗を修正（setupTests のスタブが TS の erasableSyntaxOnly に抵触していた）
- [ ] Pages 有効化（リポジトリ設定側、後処理）

## 2026-12-03 パワーアップ（動画＋アニメーション追加）
- [x] 生成済みループ動画 `public/media/hero-loop.mp4`（1280x720 / 10秒 / 約1.1MB）を配置
- [x] Hero 背景に動画レイヤーを追加（3Dシーンの奥に配置し、グラデーションオーバーレイで可読性を確保。モバイルは preload="metadata"、prefers-reduced-motion では動画を出さずグラデーションにフォールバック）
- [x] セクション間の動画バンドを追加（同じ動画をスクロール連動パララックスで背景に使用。モバイル／reduced-motion ではグラデーション表示）
- [x] スクロールプログレスバー（画面上部、spring 連動）
- [x] スクロール連動パララックス（Hero のコンテンツと3Dキャンバスがスクロールでずれてフェード）
- [x] Hero 見出し「Muse」を文字単位の出現アニメーションに変更
- [x] CTA ボタンにマグネティックホバー、能力カードにカーソル追従グロー＋従来の3Dチルト
- [x] セクション見出しにスケール＋スライドの出現アニメーションとグラデーションの下線アニメーション
- [x] MotionConfig の reducedMotion="user" で reduced-motion 時は framer-motion の transform アニメーションも抑制
- [x] テスト追加（Hero動画・プログレスバー・動画バンドの存在確認）→ テスト4件パス、ビルド成功

## 2026-12-03 実績に「バグ退治シューティング」を追加
- [x] ケーススタディに新作ブラウザゲーム「バグ退治シューティング」を追加（Canvas 2D の縦スクロールSTG、敵5種＋ボス、パワーアップ、Web Audio 合成SE、単体テスト23件、CI/CD で GitHub Pages 公開）
- [x] ケースにリンク対応を追加し、ゲーム本体（https://kitta81.github.io/bug-shooter/）とリポジトリへのリンクを設置
- [x] TODOアプリのケースにも公開先リンク（https://kitta81.github.io/todo-app/）とリポジトリへのリンクを追加
- [x] 数字カウンター「公開中の自作Webアプリ」を 2 → 3 に更新（TODOアプリ／このサイト／バグ退治シューティング）
- [x] テストに新ケースとリンクの確認を追加 → テスト5件パス、ビルド成功

## 2026-12-03 TODOアプリのケーススタディを v0.4.0 に最新化
- [x] 数字カウンター「TODOアプリの単体テスト」を 101 件 → 107 件に更新
- [x] TODOアプリのケーススタディ metric を「単体テスト 107 件」に更新
- [x] ケーススタディ本文に v0.4.0 の内容（ファーストビューのコントロール整理: 追加フォーム詳細項目の折り畳み、検索・統計のアイコン化、エクスポート等のメニュー化）を追記

## 2026-12-03 TODOアプリのケーススタディを v0.5.0 に最新化
- [x] 数字カウンター「TODOアプリの単体テスト」を 107 件 → 111 件に更新
- [x] TODOアプリのケーススタディ metric を「単体テスト 111 件」に更新
- [x] ケーススタディ本文を v0.5.0 の内容に差し替え（インポートの「元に戻す」でリストも復元、検索は大文字小文字を区別せずタグ・サブタスクも対象。あわせて仕様書・設計書の整備と開発ハーネスへの TDD 導入に言及）

## 2026-12-03 TODOアプリのケーススタディを v0.6.0 に最新化
- [x] 数字カウンター「TODOアプリの単体テスト」を 111 件 → 186 件に更新
- [x] TODOアプリのケーススタディ metric を「単体テスト 186 件」に更新
- [x] ケーススタディ本文を v0.6.0 の内容に差し替え（バックエンド導入: Supabase（PostgreSQL + RLS）と Google ログインでアカウント単位のクラウド同期、未ログイン時は localStorage のみで動作。あわせて App.tsx の domain / hooks / components 分割リファクタに言及）

## 2026-12-04 実績に「TODOアプリ開発ダッシュボード」を追加
- [x] ケーススタディに新プロジェクト「TODOアプリ開発ダッシュボード」を追加（kitta81/todo-app の開発状況を GitHub API から取得して可視化: KPI（最新バージョン、総リリース数、累計マージPR数、クローズ済みIssue数、CI成功率、CI平均所要時間）、週ごとのマージPR数グラフ、CI実行結果の推移、リリースタイムライン、最近のPR一覧。React + Vite + TypeScript + Mantine、単体テスト19件、localStorage キャッシュ付き）
- [x] ケースにリンク対応（公開サイト https://kitta81.github.io/todo-dev-dashboard/ とリポジトリ https://github.com/kitta81/todo-dev-dashboard）
- [x] 数字カウンター「公開中の自作Webアプリ」を 3 → 4 に更新（TODOアプリ／このサイト／バグ退治シューティング／TODOアプリ開発ダッシュボード）
- [x] テストに新ケースとリンクの確認を追加 → テスト5件パス、ビルド成功
