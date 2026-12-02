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
