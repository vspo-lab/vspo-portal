---
name: vspo-schedule
description: Read VSPO! (Vspo) schedule and clip data from the vspo-schedule.com fan site using its MCP server or Markdown endpoints.
---

# VSPO Schedule

Tracks VSPO! (Vspo) streams, clips, and free chats on the unofficial fan site.

## MCP server

- Endpoint: `https://www.vspo-schedule.com/mcp` (Streamable HTTP, stateless, read-only).
- `get_schedule` - `status`: `live` | `upcoming` | `archive` | `all`; optional `date` (YYYY-MM-DD), `platform`, `language`, `limit`.
- `get_clips` - `platform`: `youtube` | `twitch`; `type`: `clip` | `short`; `period`: `day` | `week` | `month` | `year`; `sort`: `views` | `newest`; `limit`.

## Markdown pages

Request any public page with `Accept: text/markdown` to receive Markdown instead of HTML:

```sh
curl -H "Accept: text/markdown" https://www.vspo-schedule.com/schedule/all
```

Available pages: `schedule/<status>`, `clips`, `clips/youtube`, `clips/youtube/shorts`, `clips/twitch`, `freechat`, `multiview`, `about`, `terms`, `privacy-policy`, `site-news`, `site-news/<id>`.

## Notes

- Data updates on load and comes from the YouTube, Twitch, and TwitCasting APIs.
- This is a fan site, not affiliated with VSPO!. Do not scrape video or thumbnail data; use each platform's own API.
