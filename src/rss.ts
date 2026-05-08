import { XMLParser } from "fast-xml-parser";
import type { FeedSource } from "./feeds.js";
import type { RawStory } from "./types.js";

const parser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: true,
});

interface RSSItem {
  title?: string;
  link?: string;
  description?: string;
  pubDate?: string;
  "dc:date"?: string;
  published?: string;
  updated?: string;
  content?: string;
  summary?: string;
  id?: string;
}

interface AtomEntry {
  title?: string | { "#text": string };
  link?: { "@_href": string } | Array<{ "@_href": string }>;
  summary?: string;
  content?: string;
  published?: string;
  updated?: string;
  id?: string;
}

function extractText(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "#text" in (value as Record<string, unknown>)) {
    return String((value as Record<string, unknown>)["#text"]);
  }
  return "";
}

function extractAtomLink(link: AtomEntry["link"]): string {
  if (!link) return "";
  if (Array.isArray(link)) {
    const alternate = link.find(
      (l) => !("@_rel" in l) || (l as Record<string, string>)["@_rel"] === "alternate"
    );
    return alternate?.["@_href"] ?? link[0]?.["@_href"] ?? "";
  }
  return link["@_href"] ?? "";
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/&[a-z]+;/gi, " ").trim();
}

function parseDate(dateStr: string | undefined): Date {
  if (!dateStr) return new Date(0);
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date(0) : d;
}

function parseRSSItems(items: RSSItem[], source: FeedSource): RawStory[] {
  const list = Array.isArray(items) ? items : [items];
  return list
    .filter((item) => item.title)
    .map((item) => ({
      title: stripHtml(String(item.title ?? "")),
      link: String(item.link ?? ""),
      description: stripHtml(String(item.description ?? "")),
      pubDate: parseDate(item.pubDate ?? item["dc:date"]),
      sourceName: source.name,
      sourceAuthority: source.authority,
    }));
}

function parseAtomEntries(entries: AtomEntry[], source: FeedSource): RawStory[] {
  const list = Array.isArray(entries) ? entries : [entries];
  return list
    .filter((entry) => entry.title)
    .map((entry) => ({
      title: stripHtml(extractText(entry.title)),
      link: extractAtomLink(entry.link),
      description: stripHtml(String(entry.summary ?? entry.content ?? "")),
      pubDate: parseDate(entry.published ?? entry.updated),
      sourceName: source.name,
      sourceAuthority: source.authority,
    }));
}

/** Fetch and parse stories from a single RSS/Atom feed. */
export async function fetchFeed(source: FeedSource): Promise<RawStory[]> {
  try {
    const response = await fetch(source.url, {
      headers: { "User-Agent": "TechPulseMCP/1.0" },
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error(`Failed to fetch ${source.name}: ${response.status}`);
      return [];
    }

    const xml = await response.text();
    const parsed = parser.parse(xml);

    if (parsed.rss?.channel?.item) {
      return parseRSSItems(parsed.rss.channel.item, source);
    }

    if (parsed.feed?.entry) {
      return parseAtomEntries(parsed.feed.entry, source);
    }

    if (parsed.rss?.channel) {
      return [];
    }

    console.error(`Unknown feed format for ${source.name}`);
    return [];
  } catch (error) {
    console.error(`Error fetching ${source.name}:`, error);
    return [];
  }
}

/** Fetch stories from all feeds concurrently. */
export async function fetchAllFeeds(sources: FeedSource[]): Promise<RawStory[]> {
  const results = await Promise.allSettled(sources.map((s) => fetchFeed(s)));
  return results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}
