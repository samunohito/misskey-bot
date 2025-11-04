# Misskey Scheduler Bot

Misskey に登録済みの文言を一定間隔で自動投稿するための Cloudflare Workers / Node.js 兼用 Bot です。Hono、Drizzle ORM、tsyringe を採用し、Service 層にメインロジックを集約しています。UI は Hono の JSX と Bootstrap/ReactBootstrap を用いたシンプルな管理画面です。

## 主な機能

- 複数ユーザー・複数アカウント対応の投稿スケジューラ
- Drizzle ORM + Cloudflare D1（ローカルは SQLite）でデータ管理
- tsyringe による DI コンテナ構成
- Hono による REST API / UI 提供
- RFC 7807 形式のエラーレスポンス
- Cloudflare Workers の Scheduled Event 及び Node.js の interval で定期投稿を実行

## 必要要件

- Node.js 18 以降
- pnpm
- Cloudflare アカウント（Workers + D1）

## セットアップ

```bash
pnpm install
pnpm migrate:generate   # 初回のみ: drizzle の SQL を生成
# Cloudflare D1 にテーブルを反映
pnpm migrate:push
```

ローカルの Node.js サーバーで動かす場合は、`.env` などで以下の環境変数を設定できます。

- `DATABASE_PATH` : SQLite ファイルパス（未指定時はメモリ DB）
- `MISSKEY_TIMEOUT_MS` : Misskey API 呼び出しのタイムアウト（ミリ秒）
- `PROCESS_INTERVAL_SECONDS` : 投稿チェック間隔（秒）
- `PORT` : 起動ポート（デフォルト 8787）

起動コマンド:

```bash
pnpm dev
```

Cloudflare Workers で動かす場合は `wrangler.toml` の D1 設定を実際の値に書き換えた上で:

```bash
pnpm worker
```

## API エンドポイント

| メソッド | パス | 説明 |
| --- | --- | --- |
| GET | `/api/users` | ユーザー一覧 |
| POST | `/api/users` | ユーザー作成 |
| GET | `/api/users/:id/accounts` | ユーザーに紐づくアカウント一覧 |
| GET | `/api/users/:id/messages` | ユーザーに紐づく投稿文言一覧 |
| POST | `/api/accounts` | アカウント作成 |
| POST | `/api/messages` | 文言作成 |
| POST | `/api/schedules` | 投稿スケジュール作成 |
| POST | `/api/schedules/trigger` | 期限到来スケジュールの即時処理 |

すべてのエラーレスポンスは RFC 7807 形式 (`application/problem+json`) で返ります。

## UI について

`/` にアクセスすると、ReactBootstrap と Bootstrap を用いた管理画面が表示され、
ユーザー・アカウント・文言・スケジュールをブラウザ上で登録できます。

## ライセンス

MIT
