import { describe, it, expect } from "vitest";
import { generateHook } from "../src/hooks.js";
import type { ScoredStory } from "../src/types.js";

function makeScored(overrides: Partial<ScoredStory> = {}): ScoredStory {
  return {
    id: "abc123",
    title: "OpenAI Releases GPT-5",
    link: "https://example.com/gpt5",
    description: "OpenAI has released GPT-5, their most advanced language model to date.",
    pubDate: new Date(Date.now() - 3600_000).toISOString(),
    sources: ["Hacker News", "TechCrunch"],
    score: 0.85,
    ...overrides,
  };
}

describe("generateHook", () => {
  it("should generate a non-empty hook string", () => {
    const hook = generateHook(makeScored());
    expect(hook).toBeTruthy();
    expect(hook.length).toBeGreaterThan(50);
  });

  it("should include the story title in the hook", () => {
    const story = makeScored({ title: "TypeScript 6.0 Released" });
    const hook = generateHook(story);
    expect(hook).toContain("TypeScript 6.0 Released");
  });

  it("should mention the sources", () => {
    const story = makeScored({ sources: ["Ars Technica", "Wired"] });
    const hook = generateHook(story);
    expect(hook).toContain("Ars Technica");
    expect(hook).toContain("Wired");
  });

  it("should include a time reference", () => {
    const story = makeScored({
      pubDate: new Date(Date.now() - 7200_000).toISOString(),
    });
    const hook = generateHook(story);
    expect(hook).toMatch(/\d+[hmd] ago/);
  });

  it("should include the story description context", () => {
    const story = makeScored({
      description: "A revolutionary new chip architecture was unveiled.",
    });
    const hook = generateHook(story);
    expect(hook).toContain("revolutionary new chip");
  });

  it("should handle a single source", () => {
    const story = makeScored({ sources: ["Hacker News"] });
    const hook = generateHook(story);
    expect(hook).toContain("Via Hacker News");
  });

  it("should handle multiple sources with 'Covered by'", () => {
    const story = makeScored({ sources: ["Hacker News", "The Verge"] });
    const hook = generateHook(story);
    expect(hook).toContain("Covered by");
  });

  it("should handle empty description gracefully", () => {
    const story = makeScored({ description: "" });
    const hook = generateHook(story);
    expect(hook).toContain("Details are still emerging");
  });

  it("should be deterministic for the same input", () => {
    const story = makeScored();
    const hook1 = generateHook(story);
    const hook2 = generateHook(story);
    expect(hook1).toBe(hook2);
  });

  it("should truncate long descriptions", () => {
    const story = makeScored({ description: "X".repeat(500) });
    const hook = generateHook(story);
    expect(hook).toContain("...");
  });
});
