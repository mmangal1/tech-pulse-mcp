import type { RawStory, ScoredStory } from "./types.js";

/**
 * Normalize a title for deduplication.
 * Lowercases, strips punctuation, and collapses whitespace.
 */
function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Generate a stable ID from a story's link or title.
 * Uses a simple hash to avoid collisions while staying deterministic.
 */
function storyId(link: string, title: string): string {
  const input = link || title;
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash + char) | 0;
  }
  return Math.abs(hash).toString(36);
}

/**
 * Compute a score for a story based on recency and source authority.
 *
 * - Recency: stories from the last hour score 1.0, decaying to 0 over 48 hours.
 * - Authority: the maximum authority score among all sources that published it.
 * - Cross-posting bonus: stories appearing in multiple feeds get a small boost.
 *
 * Final score = (0.5 * recency) + (0.35 * authority) + (0.15 * crossPostBonus)
 */
function computeScore(
  pubDate: Date,
  maxAuthority: number,
  sourceCount: number,
  now: Date = new Date()
): number {
  const ageMs = now.getTime() - pubDate.getTime();
  const ageHours = Math.max(0, ageMs / (1000 * 60 * 60));
  const maxAgeHours = 48;
  const recency = Math.max(0, 1 - ageHours / maxAgeHours);

  const crossPostBonus = Math.min(1, (sourceCount - 1) / 3);

  return 0.5 * recency + 0.35 * maxAuthority + 0.15 * crossPostBonus;
}

/** Group raw stories by normalized title, merge sources, score, and rank. */
export function deduplicateAndScore(
  stories: RawStory[],
  now: Date = new Date()
): ScoredStory[] {
  const groups = new Map<
    string,
    {
      stories: RawStory[];
      sources: Set<string>;
      maxAuthority: number;
      latestDate: Date;
    }
  >();

  for (const story of stories) {
    const key = normalizeTitle(story.title);
    if (!key) continue;

    const existing = groups.get(key);
    if (existing) {
      existing.stories.push(story);
      existing.sources.add(story.sourceName);
      existing.maxAuthority = Math.max(existing.maxAuthority, story.sourceAuthority);
      if (story.pubDate > existing.latestDate) {
        existing.latestDate = story.pubDate;
      }
    } else {
      groups.set(key, {
        stories: [story],
        sources: new Set([story.sourceName]),
        maxAuthority: story.sourceAuthority,
        latestDate: story.pubDate,
      });
    }
  }

  const scored: ScoredStory[] = [];

  for (const [, group] of groups) {
    const best = group.stories.reduce((a, b) =>
      a.description.length >= b.description.length ? a : b
    );

    scored.push({
      id: storyId(best.link, best.title),
      title: best.title,
      link: best.link,
      description: best.description.slice(0, 500),
      pubDate: group.latestDate.toISOString(),
      sources: [...group.sources],
      score: computeScore(group.latestDate, group.maxAuthority, group.sources.size, now),
    });
  }

  return scored.sort((a, b) => b.score - a.score);
}
