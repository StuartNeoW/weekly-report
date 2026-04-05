import { FEEDS } from "./feeds";

export interface RawArticle {
  title: string;
  url: string;
  source: string;
  publishedDate: string;
  description: string;
}

export async function fetchAllFeeds(): Promise<RawArticle[]> {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const results = await Promise.allSettled(
    FEEDS.map((feed) => fetchFeed(feed.url, feed.name, weekAgo))
  );

  return results
    .filter((r): r is PromiseFulfilledResult<RawArticle[]> => r.status === "fulfilled")
    .flatMap((r) => r.value);
}

async function fetchFeed(url: string, sourceName: string, since: Date): Promise<RawArticle[]> {
  const res = await fetch(url, { next: { revalidate: 3600 } });
  const xml = await res.text();
  return parseRSS(xml, sourceName, since);
}

function parseRSS(xml: string, sourceName: string, since: Date): RawArticle[] {
  const items: RawArticle[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;

  while ((match = itemRegex.exec(xml)) !== null) {
    const item = match[1];
    const title = extractTag(item, "title");
    const link = extractTag(item, "link");
    const pubDate = extractTag(item, "pubDate");
    const description = extractTag(item, "description");

    if (!title || !link || !pubDate) continue;

    const published = new Date(pubDate);
    if (published < since) continue;

    items.push({
      title: stripCDATA(title),
      url: stripCDATA(link),
      source: sourceName,
      publishedDate: published.toISOString(),
      description: stripHTML(stripCDATA(description)).slice(0, 500),
    });
  }

  return items;
}

function extractTag(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`));
  return match ? match[1].trim() : "";
}

function stripCDATA(str: string): string {
  return str.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
}

function stripHTML(str: string): string {
  return str.replace(/<[^>]+>/g, "").trim();
}
