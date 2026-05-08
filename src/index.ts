#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { DEFAULT_FEEDS } from "./feeds.js";
import { fetchAllFeeds } from "./rss.js";
import { deduplicateAndScore } from "./scoring.js";
import { generateHook } from "./hooks.js";
import { formatDailyBriefing } from "./briefing.js";
import { storyStore } from "./store.js";

const server = new McpServer({
  name: "tech-pulse-mcp",
  version: "1.0.0",
});

server.tool(
  "get_top_stories",
  "Fetches tech stories from RSS feeds, deduplicates across sources, and scores them by recency and source authority. Returns the top N stories.",
  { n: z.number().int().min(1).max(50).describe("Number of top stories to return") },
  async ({ n }) => {
    const raw = await fetchAllFeeds(DEFAULT_FEEDS);
    const scored = deduplicateAndScore(raw);
    storyStore.update(scored);
    const top = scored.slice(0, n);

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(top, null, 2),
        },
      ],
    };
  }
);

server.tool(
  "draft_hook",
  "Takes a story ID (from get_top_stories) and generates a short-form video hook in a direct, technical, first-person voice suitable for TikTok/YouTube Shorts.",
  { story_id: z.string().describe("The story ID returned by get_top_stories") },
  async ({ story_id }) => {
    const story = storyStore.get(story_id);

    if (!story) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Story not found: "${story_id}". Run get_top_stories first to load stories.`,
          },
        ],
        isError: true,
      };
    }

    const hook = generateHook(story);

    return {
      content: [
        {
          type: "text" as const,
          text: hook,
        },
      ],
    };
  }
);

server.tool(
  "get_daily_briefing",
  "Returns a Slack-formatted summary of the top 3 tech stories, ready to post.",
  {},
  async () => {
    let stories = storyStore.getAll();

    if (stories.length === 0) {
      const raw = await fetchAllFeeds(DEFAULT_FEEDS);
      const scored = deduplicateAndScore(raw);
      storyStore.update(scored);
      stories = scored;
    }

    const briefing = formatDailyBriefing(stories);

    return {
      content: [
        {
          type: "text" as const,
          text: briefing,
        },
      ],
    };
  }
);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Tech Pulse MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
