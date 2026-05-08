import { describe, it, expect } from "vitest";
import { formatDailyBriefing } from "../src/briefing.js";
import type { ScoredStory } from "../src/types.js";

function makeScored(overrides: Partial<ScoredStory> = {}): ScoredStory {
  return {
    id: "abc123",
    title: "Test Story",
    link: "https://example.com/test",
    description: "A test story about technology.",
    pubDate: new Date().toISOString(),
    sources: ["Hacker News"],
    score: 0.85,
    ...overrides,
  };
}

describe("formatDailyBriefing", () => {
  it("should include the header with date", () => {
    const briefing = formatDailyBriefing([makeScored()]);
    expect(briefing).toContain("Tech Pulse");
    expect(briefing).toContain("Daily Briefing");
  });

  it("should format up to 3 stories", () => {
    const stories = [
      makeScored({ id: "1", title: "Story One" }),
      makeScored({ id: "2", title: "Story Two" }),
      makeScored({ id: "3", title: "Story Three" }),
      makeScored({ id: "4", title: "Story Four" }),
    ];

    const briefing = formatDailyBriefing(stories);
    expect(briefing).toContain("Story One");
    expect(briefing).toContain("Story Two");
    expect(briefing).toContain("Story Three");
    expect(briefing).not.toContain("Story Four");
  });

  it("should include story links in Slack format", () => {
    const briefing = formatDailyBriefing([
      makeScored({ link: "https://example.com/test", title: "Test Story" }),
    ]);
    expect(briefing).toContain("<https://example.com/test|Test Story>");
  });

  it("should include source names", () => {
    const briefing = formatDailyBriefing([
      makeScored({ sources: ["TechCrunch", "Wired"] }),
    ]);
    expect(briefing).toContain("TechCrunch");
    expect(briefing).toContain("Wired");
  });

  it("should include score", () => {
    const briefing = formatDailyBriefing([makeScored({ score: 0.85 })]);
    expect(briefing).toContain("0.85");
  });

  it("should include story description as a quote", () => {
    const briefing = formatDailyBriefing([
      makeScored({ description: "A groundbreaking discovery." }),
    ]);
    expect(briefing).toContain("> A groundbreaking discovery.");
  });

  it("should handle empty stories array", () => {
    const briefing = formatDailyBriefing([]);
    expect(briefing).toContain("No stories found today");
  });

  it("should include footer with source count", () => {
    const stories = [
      makeScored({ sources: ["Hacker News", "TechCrunch"] }),
      makeScored({ id: "2", title: "Story 2", sources: ["Wired"] }),
    ];
    const briefing = formatDailyBriefing(stories);
    expect(briefing).toContain("Powered by Tech Pulse MCP");
    expect(briefing).toContain("3 sources");
  });

  it("should escape special Slack characters in titles", () => {
    const briefing = formatDailyBriefing([
      makeScored({ title: "AI <beats> humans & robots" }),
    ]);
    expect(briefing).toContain("&amp;");
    expect(briefing).toContain("&lt;beats&gt;");
  });

  it("should number stories sequentially", () => {
    const stories = [
      makeScored({ id: "1", title: "First" }),
      makeScored({ id: "2", title: "Second" }),
      makeScored({ id: "3", title: "Third" }),
    ];
    const briefing = formatDailyBriefing(stories);
    expect(briefing).toContain("*1.");
    expect(briefing).toContain("*2.");
    expect(briefing).toContain("*3.");
  });

  it("should truncate long descriptions", () => {
    const longDesc = "Z".repeat(500);
    const briefing = formatDailyBriefing([makeScored({ description: longDesc })]);
    expect(briefing).toContain("...");
  });
});
