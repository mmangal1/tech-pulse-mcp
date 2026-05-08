import { describe, it, expect, beforeEach } from "vitest";
import { storyStore } from "../src/store.js";
import type { ScoredStory } from "../src/types.js";

function makeScored(overrides: Partial<ScoredStory> = {}): ScoredStory {
  return {
    id: "test-1",
    title: "Test Story",
    link: "https://example.com/test",
    description: "A test story.",
    pubDate: new Date().toISOString(),
    sources: ["Test Source"],
    score: 0.5,
    ...overrides,
  };
}

describe("StoryStore", () => {
  beforeEach(() => {
    storyStore.update([]);
  });

  it("should store and retrieve stories by ID", () => {
    const story = makeScored({ id: "story-1" });
    storyStore.update([story]);

    expect(storyStore.get("story-1")).toEqual(story);
  });

  it("should return undefined for unknown IDs", () => {
    expect(storyStore.get("nonexistent")).toBeUndefined();
  });

  it("should return all stories sorted by score", () => {
    const stories = [
      makeScored({ id: "low", score: 0.2 }),
      makeScored({ id: "high", score: 0.9 }),
      makeScored({ id: "mid", score: 0.5 }),
    ];
    storyStore.update(stories);

    const all = storyStore.getAll();
    expect(all[0]!.id).toBe("high");
    expect(all[1]!.id).toBe("mid");
    expect(all[2]!.id).toBe("low");
  });

  it("should return top N stories", () => {
    const stories = [
      makeScored({ id: "a", score: 0.9 }),
      makeScored({ id: "b", score: 0.8 }),
      makeScored({ id: "c", score: 0.7 }),
    ];
    storyStore.update(stories);

    const top = storyStore.getTop(2);
    expect(top).toHaveLength(2);
    expect(top[0]!.id).toBe("a");
    expect(top[1]!.id).toBe("b");
  });

  it("should clear old stories on update", () => {
    storyStore.update([makeScored({ id: "old" })]);
    storyStore.update([makeScored({ id: "new" })]);

    expect(storyStore.get("old")).toBeUndefined();
    expect(storyStore.get("new")).toBeDefined();
  });

  it("should report correct size", () => {
    storyStore.update([
      makeScored({ id: "a" }),
      makeScored({ id: "b" }),
    ]);
    expect(storyStore.size).toBe(2);
  });
});
