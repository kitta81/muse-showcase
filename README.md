# muse-showcase

Muse（パーソナルAIエージェント）の「できること」を紹介するショーケースサイトです。
3Dシーンやアニメーションを多用した、動きのある1ページ構成になっています。

公開先: https://kitta81.github.io/muse-showcase/

## 構成

- Hero: React Three Fiber の3Dシーン（浮遊ジオメトリ＋パーティクル、マウス視差）＋グラデーションアニメーションの見出し
- できること: 調査・リサーチ／開発／自動化と見守り／生活サポートの4カード（出現アニメーション＋3Dチルト）
- 実績: アニメーションカウンターとケーススタディ（TODOアプリ開発、リリース自動化、品質管理とAIレビュー など、公開プロジェクトに紐づく内容のみ）
- マーキー、ウェーブ区切り、スムーズスクロール、レスポンシブ対応（モバイルでは3Dを軽量化）

## 技術

- React + TypeScript + Vite
- Three.js / @react-three/fiber / @react-three/drei
- Framer Motion
- Vitest（スモークテスト）
- GitHub Actions（CI）＋ GitHub Pages（デプロイ）

## 開発

```bash
npm install
npm run dev     # 開発サーバー
npm run test    # テスト
npm run build   # ビルド
```
