# My TODO App

ログイン機能付きの TODO アプリ。利用者ごとに、自分の TODO だけを表示・操作できる。

## 作業の前に読むもの

次の作業をする前に、`AGENTS.md` を読んで従う。

- アプリのコードを書く・変える
- `npm run dev` または `npm run build` を実行する

## 技術スタック

- Node.js 24 以上の LTS、npm、TypeScript
- Next.js 16（App Router）、Tailwind CSS
- Prisma 7：データベースの定義と読み書き。`prisma`・`@prisma/client`・`@prisma/adapter-pg` のメジャーバージョンをそろえる
- Supabase：PostgreSQL と認証（Supabase Auth）
- Vercel：公開先

## ファイルの置き場所

| 置くもの | 場所 |
|---|---|
| 画面 | `app/**/page.tsx` |
| API | `app/api/**/route.ts`（Route Handler） |
| ログイン状態の管理と、未ログイン時の移動 | `proxy.ts` |
| Supabase への接続 | `lib/supabase/` |
| データベースの定義 | `prisma/schema.prisma` |
| Prisma の CLI の接続設定 | `prisma.config.ts` |
| Prisma が生成するコード | `app/_generated/prisma` |

- `src/` ディレクトリは使わない
- import の別名は `@/*` を使う

## コーディングの決まり

### 画面と API

- 画面はクライアントコンポーネントで作り、ファイルの先頭に `"use client"` を付ける
- 新規登録・ログイン・ログアウトは、画面から supabase-js を呼び出す
- サーバー側の処理は Route Handler に書き、画面から `fetch` で呼び出す
- API のリクエストとレスポンスの型は `route.ts` で定義して export し、画面では `import type` で使う

### データベース

- データの読み書きは Prisma で行う
- 表の変更は `prisma/schema.prisma` を編集し、`npx prisma db push` で反映する
- 実行時の接続には `DATABASE_URL`、Prisma の CLI の接続には `DIRECT_URL` を使う

### データの保護

- API では、最初にログイン中の利用者を確認する
- TODO を読み書きするときは、必ず `user_id` で絞り込む。Prisma の接続には RLS が効かないため、絞り込みを省くと他人の TODO が見える
- `todos` テーブルの RLS を有効に保ち、自分の行だけを操作できるポリシーを付ける

### デザイン

- Tailwind CSS で、ダークテーマにする
- 中央寄せのカード型にし、スマホの幅でも崩れないようにする

## やってはいけないこと

- 画面をサーバーコンポーネントで作ることと、Server Actions を使うこと
- supabase-js でデータベースを読み書きすること（supabase-js は認証とストレージ専用）
- `middleware.ts` を作ること（Next.js 16 では `proxy.ts` を使う）
- `next.config.ts` の `cacheComponents: false` を変えること
- Supabase の Secret key（`sb_secret_...`）を使うこと（使うのは Publishable key）
- `.env` をコミットすることと、パスワードや接続文字列をコードに書くこと
- `package.json` の `postinstall`（`prisma generate`）を消すこと（Vercel のビルドが失敗することがある）
