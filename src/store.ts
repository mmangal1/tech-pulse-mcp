import type { ScoredStory } from "./types.js";

/**
 * In-memory store for scored stories.
 * Allows the tools to share state (e.g. draft_hook can look up a story by ID).
 */
class StoryStore {
  private stories: Map<string, ScoredStory> = new Map();

  /** Replace the store contents with a fresh set of stories. */
  update(stories: ScoredStory[]): void {
    this.stories.clear();
    for (const story of stories) {
      this.stories.set(story.id, story);
    }
  }

  /** Get a story by its ID. */
  get(id: string): ScoredStory | undefined {
    return this.stories.get(id);
  }

  /** Get all stories, sorted by score descending. */
  getAll(): ScoredStory[] {
    return [...this.stories.values()].sort((a, b) => b.score - a.score);
  }

  /** Get the top N stories. */
  getTop(n: number): ScoredStory[] {
    return this.getAll().slice(0, n);
  }

  get size(): number {
    return this.stories.size;
  }
}

export const storyStore = new StoryStore();
