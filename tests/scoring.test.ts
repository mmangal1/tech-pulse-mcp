import { describe, it, expect } from "vitest";
import { deduplicateAndScore } from "../src/scoring.js";
import type { RawStory } from "../src/types.js";

const NOW = new Date("2025-01-15T12:00:00Z");

function makeStory(overrides: Partial<RawStory> = {}): RawStory {
  return {
    title: "Test Story Title",
    link: "https://example.com/story",
    description: "A test story description.",
    pubDate: new Date("2025-01-15T11:00:00Z"),
    sourceName: "Test Source",
    sourceAuthority: 0.8,
    ...overrides,
  };
}

describe("deduplicateAndScore", () => {
  it("should return scored stories sorted by score descending", () => {
    const stories: RawStory[] = [
      makeStory({
        title: "Recent Story",
        link: "https://example.com/recent",
        pubDate: new Date("2025-01-15T11:30:00Z"),
        sourceAuthority: 0.9,
      }),
      makeStory({
        title: "Old Story",
        link: "https://example.com/old",
        pubDate: new Date("2025-01-13T12:00:00Z"),
        sourceAuthority: 0.7,
      }),
    ];

    const result = deduplicateAndScore(stories, NOW);

    expect(result).toHaveLength(2);
    expect(result[0]!.title).toBe("Recent Story");
    expect(result[0]!.score).toBeGreaterThan(result[1]!.score);
  });

  it("should deduplicate stories with the same title", () => {
    const stories: RawStory[] = [
      makeStory({
        title: "Breaking: AI Breakthrough",
        link: "https://source-a.com/story",
        sourceName: "Source A",
        sourceAuthority: 0.9,
      }),
      makeStory({
        title: "Breaking: AI Breakthrough",
        link: "https://source-b.com/story",
        sourceName: "Source B",
        sourceAuthority: 0.7,
      }),
    ];

    const result = deduplicateAndScore(stories, NOW);

    expect(result).toHaveLength(1);
    expect(result[0]!.sources).toContain("Source A");
    expect(result[0]!.sources).toContain("Source B");
  });

  it("should deduplicate titles that differ only in punctuation/case", () => {
    const stories: RawStory[] = [
      makeStory({
        title: "AI Breakthrough!",
        sourceName: "Source A",
      }),
      makeStory({
        title: "ai breakthrough",
        sourceName: "Source B",
      }),
    ];

    const result = deduplicateAndScore(stories, NOW);

    expect(result).toHaveLength(1);
    expect(result[0]!.sources).toHaveLength(2);
  });

  it("should give cross-posted stories a higher score", () => {
    const single: RawStory[] = [
      makeStory({
        title: "Single Source Story",
        link: "https://example.com/single",
        sourceName: "Source A",
        sourceAuthority: 0.8,
      }),
    ];

    const cross: RawStory[] = [
      makeStory({
        title: "Cross Posted Story",
        link: "https://example.com/cross",
        sourceName: "Source A",
        sourceAuthority: 0.8,
      }),
      makeStory({
        title: "Cross Posted Story",
        link: "https://example.com/cross2",
        sourceName: "Source B",
        sourceAuthority: 0.8,
      }),
      makeStory({
        title: "Cross Posted Story",
        link: "https://example.com/cross3",
        sourceName: "Source C",
        sourceAuthority: 0.8,
      }),
    ];

    const singleResult = deduplicateAndScore(single, NOW);
    const crossResult = deduplicateAndScore(cross, NOW);

    expect(crossResult[0]!.score).toBeGreaterThan(singleResult[0]!.score);
  });

  it("should prefer the description with the most content", () => {
    const stories: RawStory[] = [
      makeStory({
        title: "Story",
        description: "Short.",
        sourceName: "Source A",
      }),
      makeStory({
        title: "Story",
        description: "This is a much longer and more detailed description of the story.",
        sourceName: "Source B",
      }),
    ];

    const result = deduplicateAndScore(stories, NOW);

    expect(result[0]!.description).toContain("much longer");
  });

  it("should return empty array for empty input", () => {
    const result = deduplicateAndScore([], NOW);
    expect(result).toEqual([]);
  });

  it("should assign higher scores to more recent stories", () => {
    const stories: RawStory[] = [
      makeStory({
        title: "Very Recent",
        pubDate: new Date("2025-01-15T11:55:00Z"),
        sourceAuthority: 0.5,
      }),
      makeStory({
        title: "Very Old",
        pubDate: new Date("2025-01-13T11:00:00Z"),
        sourceAuthority: 0.5,
      }),
    ];

    const result = deduplicateAndScore(stories, NOW);
    expect(result[0]!.title).toBe("Very Recent");
  });

  it("should truncate descriptions longer than 500 characters", () => {
    const longDesc = "A".repeat(600);
    const stories: RawStory[] = [makeStory({ description: longDesc })];

    const result = deduplicateAndScore(stories, NOW);
    expect(result[0]!.description.length).toBeLessThanOrEqual(500);
  });

  it("should produce valid ISO date strings in pubDate", () => {
    const stories: RawStory[] = [makeStory()];
    const result = deduplicateAndScore(stories, NOW);
    const parsed = new Date(result[0]!.pubDate);
    expect(parsed.getTime()).not.toBeNaN();
  });
});
