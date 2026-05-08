/** RSS feed configuration with source authority scores. */
export interface FeedSource {
  url: string;
  name: string;
  /** Authority score from 0–1. Higher = more trusted/authoritative. */
  authority: number;
}

export const DEFAULT_FEEDS: FeedSource[] = [
  {
    url: "https://hnrss.org/frontpage",
    name: "Hacker News",
    authority: 0.9,
  },
  {
    url: "https://feeds.arstechnica.com/arstechnica/index",
    name: "Ars Technica",
    authority: 0.85,
  },
  {
    url: "https://www.theverge.com/rss/index.xml",
    name: "The Verge",
    authority: 0.8,
  },
  {
    url: "https://techcrunch.com/feed/",
    name: "TechCrunch",
    authority: 0.8,
  },
  {
    url: "https://feeds.feedburner.com/TechCrunch/startups",
    name: "TechCrunch Startups",
    authority: 0.75,
  },
  {
    url: "https://www.wired.com/feed/rss",
    name: "Wired",
    authority: 0.8,
  },
  {
    url: "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml",
    name: "NYT Technology",
    authority: 0.9,
  },
];
