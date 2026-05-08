import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchFeed, fetchAllFeeds } from "../src/rss.js";
import type { FeedSource } from "../src/feeds.js";

const MOCK_SOURCE: FeedSource = {
  url: "https://example.com/feed.xml",
  name: "Test Feed",
  authority: 0.8,
};

const RSS_XML = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Test Feed</title>
    <item>
      <title>Story One</title>
      <link>https://example.com/story-1</link>
      <description>First story description</description>
      <pubDate>Wed, 15 Jan 2025 10:00:00 GMT</pubDate>
    </item>
    <item>
      <title>Story Two</title>
      <link>https://example.com/story-2</link>
      <description>&lt;p&gt;Second story with &lt;b&gt;HTML&lt;/b&gt;&lt;/p&gt;</description>
      <pubDate>Wed, 15 Jan 2025 11:00:00 GMT</pubDate>
    </item>
  </channel>
</rss>`;

const ATOM_XML = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Test Atom Feed</title>
  <entry>
    <title>Atom Story</title>
    <link href="https://example.com/atom-1" />
    <summary>An atom story summary</summary>
    <published>2025-01-15T10:00:00Z</published>
  </entry>
</feed>`;

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("fetchFeed", () => {
  it("should parse RSS 2.0 feeds correctly", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(RSS_XML, { status: 200 })
    );

    const stories = await fetchFeed(MOCK_SOURCE);

    expect(stories).toHaveLength(2);
    expect(stories[0]!.title).toBe("Story One");
    expect(stories[0]!.link).toBe("https://example.com/story-1");
    expect(stories[0]!.sourceName).toBe("Test Feed");
    expect(stories[0]!.sourceAuthority).toBe(0.8);
  });

  it("should strip HTML from descriptions", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(RSS_XML, { status: 200 })
    );

    const stories = await fetchFeed(MOCK_SOURCE);
    const htmlStory = stories.find((s) => s.title === "Story Two");

    expect(htmlStory).toBeDefined();
    expect(htmlStory!.description).not.toContain("<p>");
    expect(htmlStory!.description).not.toContain("<b>");
  });

  it("should parse Atom feeds correctly", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(ATOM_XML, { status: 200 })
    );

    const stories = await fetchFeed(MOCK_SOURCE);

    expect(stories).toHaveLength(1);
    expect(stories[0]!.title).toBe("Atom Story");
    expect(stories[0]!.link).toBe("https://example.com/atom-1");
  });

  it("should return empty array on HTTP error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response("Not Found", { status: 404 })
    );

    const stories = await fetchFeed(MOCK_SOURCE);
    expect(stories).toEqual([]);
  });

  it("should return empty array on fetch failure", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("Network error"));

    const stories = await fetchFeed(MOCK_SOURCE);
    expect(stories).toEqual([]);
  });

  it("should parse dates correctly", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(RSS_XML, { status: 200 })
    );

    const stories = await fetchFeed(MOCK_SOURCE);
    expect(stories[0]!.pubDate).toBeInstanceOf(Date);
    expect(stories[0]!.pubDate.getFullYear()).toBe(2025);
  });
});

describe("fetchAllFeeds", () => {
  it("should fetch from multiple feeds concurrently", async () => {
    const sources: FeedSource[] = [
      { url: "https://a.com/feed", name: "Feed A", authority: 0.9 },
      { url: "https://b.com/feed", name: "Feed B", authority: 0.8 },
    ];

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(RSS_XML, { status: 200 }))
      .mockResolvedValueOnce(new Response(ATOM_XML, { status: 200 }));

    const stories = await fetchAllFeeds(sources);
    expect(stories.length).toBeGreaterThanOrEqual(3);
  });

  it("should handle partial failures gracefully", async () => {
    const sources: FeedSource[] = [
      { url: "https://a.com/feed", name: "Feed A", authority: 0.9 },
      { url: "https://b.com/feed", name: "Feed B", authority: 0.8 },
    ];

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(RSS_XML, { status: 200 }))
      .mockRejectedValueOnce(new Error("Network error"));

    const stories = await fetchAllFeeds(sources);
    expect(stories).toHaveLength(2);
  });

  it("should return empty array when all feeds fail", async () => {
    const sources: FeedSource[] = [
      { url: "https://a.com/feed", name: "Feed A", authority: 0.9 },
    ];

    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("fail"));

    const stories = await fetchAllFeeds(sources);
    expect(stories).toEqual([]);
  });
});
