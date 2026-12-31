# 検索エンジンと AI エージェント向けの入口

公開ページの内容は、HTML を解析しなくても読める。ログインや書き込みの機能はないため、認証と A2A は公開しない。

| 経路 | 内容 |
|------|------|
| `/mcp` | MCP (Streamable HTTP)。読み取り専用の `get_schedule` と `get_clips` |
| 各ページ + `Accept: text/markdown` | 同じ内容の Markdown。言語は URL で決まる |
| `/llms.txt`、`/.well-known/*`、`/mcp/server-card` | 入口の一覧。静的ファイルなので Worker を起動しない |
| `/robots.txt` | 検索と AI の回答への利用は許可し、学習への利用は拒否する |
| WebMCP | 対応ブラウザでだけ `get_schedule` と `open_page` を登録する |

- MCP と Markdown は `src/features/agent/api/agentData.ts` を共用し、題名・URL・チャンネル・時刻・状態・視聴数だけを返す。
- データを取得できないときは空の一覧にせず、MCP は `isError`、Markdown は 503 を返す。
- `SKILL.md` を変えたら `agent-skills/index.json` の `digest` も更新する (テストが一致を確認する)。
