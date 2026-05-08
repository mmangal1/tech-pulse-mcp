import type { ScoredStory } from "./types.js";

/**
 * Generate a short-form video hook for a tech story.
 *
 * The hook is written in a direct, technical, first-person voice
 * suitable for a 15–60 second video intro (TikTok, YouTube Shorts, etc.).
 */
export function generateHook(story: ScoredStory): string {
  const timeSince = getTimeSince(story.pubDate);
  const sourceTag =
    story.sources.length > 1
      ? `Covered by ${story.sources.join(", ")}.`
      : `Via ${story.sources[0]}.`;

  const lines = [
    openingLine(story.title),
    "",
    contextLine(story.description),
    "",
    `${sourceTag} Published ${timeSince}.`,
    "",
    closingCta(story.title),
  ];

  return lines.join("\n");
}

function openingLine(title: string): string {
  const templates = [
    `So this just dropped — ${title}.`,
    `I need to talk about this: ${title}.`,
    `Okay, ${title} — here's what you need to know.`,
    `${title}. Let me break this down for you.`,
    `Stop scrolling. ${title} — and it's a big deal.`,
  ];
  return templates[simpleHash(title) % templates.length]!;
}

function contextLine(description: string): string {
  if (!description) return "Details are still emerging, but here's what we know so far.";
  const trimmed = description.length > 200 ? description.slice(0, 200) + "..." : description;
  return `Here's the deal: ${trimmed}`;
}

function closingCta(title: string): string {
  const templates = [
    "Follow for more — I'm tracking this closely.",
    "I'll keep you posted as this develops. Hit follow.",
    "What do you think? Drop your take in the comments.",
    "This is going to have ripple effects. Stay tuned.",
    "More on this soon. Follow so you don't miss it.",
  ];
  return templates[simpleHash(title + "cta") % templates.length]!;
}

function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function getTimeSince(isoDate: string): string {
  const now = new Date();
  const then = new Date(isoDate);
  const diffMs = now.getTime() - then.getTime();

  if (diffMs < 0) return "just now";

  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
