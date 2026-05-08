import type { ScoredStory } from "./types.js";

/**
 * Format a daily briefing of the top stories, ready to post to Slack.
 *
 * Uses Slack's mrkdwn formatting:
 * - Bold with *text*
 * - Links with <url|text>
 * - Dividers with ---
 */
export function formatDailyBriefing(stories: ScoredStory[]): string {
  const top = stories.slice(0, 3);
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const header = `:newspaper: *Tech Pulse — Daily Briefing*\n_${dateStr}_\n`;

  if (top.length === 0) {
    return `${header}\nNo stories found today. Check back later!`;
  }

  const storyBlocks = top.map((story, i) => {
    const num = i + 1;
    const sources = story.sources.join(", ");
    const description = story.description
      ? `\n> ${truncate(story.description, 280)}`
      : "";

    return [
      `*${num}. <${story.link}|${escapeSlack(story.title)}>*`,
      `_Sources: ${sources} · Score: ${story.score.toFixed(2)}_`,
      description,
    ]
      .filter(Boolean)
      .join("\n");
  });

  const footer = `\n---\n_Powered by Tech Pulse MCP · ${top.length} stories curated from ${countUniqueSources(top)} sources_`;

  return [header, ...storyBlocks, footer].join("\n\n");
}

function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 3) + "...";
}

function escapeSlack(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function countUniqueSources(stories: ScoredStory[]): number {
  const sources = new Set<string>();
  for (const story of stories) {
    for (const source of story.sources) {
      sources.add(source);
    }
  }
  return sources.size;
}
