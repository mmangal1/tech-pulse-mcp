/** A single story parsed from an RSS feed. */
export interface RawStory {
  title: string;
  link: string;
  description: string;
  pubDate: Date;
  sourceName: string;
  sourceAuthority: number;
}

/** A deduplicated, scored story ready for display. */
export interface ScoredStory {
  id: string;
  title: string;
  link: string;
  description: string;
  pubDate: string;
  sources: string[];
  score: number;
}
