# Tech Pulse MCP

An open-source [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server that curates top tech stories from RSS feeds, generates short-form video hooks, and delivers Slack-ready daily briefings.

## Tools

| Tool | Description |
|---|---|
| `get_top_stories(n)` | Fetches stories from multiple RSS feeds, deduplicates across sources, scores by recency & source authority, and returns the top **n** stories. |
| `draft_hook(story_id)` | Takes a story ID and generates a short-form video hook in a direct, technical, first-person voice (TikTok / YouTube Shorts style). |
| `get_daily_briefing()` | Returns a Slack-formatted summary of the top 3 stories, ready to post. |

## Default RSS Sources

- Hacker News
- Ars Technica
- The Verge
- TechCrunch
- Wired
- NYT Technology

Sources are configured in `src/feeds.ts` — add, remove, or adjust authority scores as needed.

## Scoring Algorithm

Stories are ranked by a weighted composite score:

- **Recency (50%)** — stories from the last hour score highest, decaying to zero over 48 hours
- **Source Authority (35%)** — configurable per-feed (0–1 scale)
- **Cross-posting Bonus (15%)** — stories appearing in multiple feeds get a boost

## Quick Start

### Prerequisites

- Node.js ≥ 18

### Install

```bash
git clone https://github.com/mmangal1/tech-pulse-mcp.git
cd tech-pulse-mcp
npm install
```

### Build

```bash
npm run build
```

### Run

```bash
# Via stdio (standard MCP transport)
npm start

# Development mode (no build step)
npm run dev
```

### Use with Claude Desktop

Add this to your Claude Desktop config (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "tech-pulse": {
      "command": "node",
      "args": ["/path/to/tech-pulse-mcp/dist/index.js"]
    }
  }
}
```

### Use with any MCP client

The server communicates over **stdio** using the standard MCP protocol. Point any MCP-compatible client at the built `dist/index.js` entry point.

## Development

```bash
# Typecheck
npm run typecheck

# Lint
npm run lint

# Run tests
npm test

# Watch mode
npm run test:watch
```

## Project Structure

```
src/
├── index.ts        # MCP server entry point & tool registration
├── feeds.ts        # RSS feed configuration & authority scores
├── rss.ts          # RSS/Atom feed fetching & parsing
├── scoring.ts      # Deduplication & scoring algorithm
├── hooks.ts        # Short-form video hook generation
├── briefing.ts     # Slack-formatted daily briefing
├── store.ts        # In-memory story store
└── types.ts        # Shared TypeScript types
tests/
├── scoring.test.ts
├── hooks.test.ts
├── briefing.test.ts
├── rss.test.ts
└── store.test.ts
```

## License

[MIT](LICENSE)
