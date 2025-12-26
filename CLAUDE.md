# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Mog Softwareホームページのトップコンテンツ用Three.jsアニメーション。浮遊する球体パーティクルを表示するWebGLベースのビジュアル。

## Commands

- `npm run dev` - 開発サーバー起動（Vite）
- `npm run build` - プロダクションビルド（`dist/`に出力）
- `npm run preview` - ビルド結果のプレビュー

## Architecture

エントリーポイントは`main.js`。主要コンポーネント：

- **main.js**: Three.jsのシーン、カメラ、レンダラー、アニメーションループのセットアップ。マウスインタラクション対応
- **Particles.js**: シャボン玉風の球体パーティクルを生成・管理。フレネル効果、色バリエーション、ゆらゆら動き、きらめき効果を実装
