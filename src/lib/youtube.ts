import { XMLParser } from "fast-xml-parser";

export interface Video {
  id: string;
  title: string;
  date: string; // ISO
  url: string;
  thumbnail: string;
  description?: string;
  channel?: string;
}

const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID ?? "UCJpLh9pjKBELgQ664dNEazA";

interface RssEntry {
  id?: string;
  title?: string;
  published?: string;
  updated?: string;
  link?: { "@_href"?: string } | Array<{ "@_href"?: string }>;
  author?: { name?: string };
  "yt:videoId"?: string;
  "media:group"?: {
    "media:thumbnail"?: { "@_url"?: string };
    "media:description"?: string;
  };
}

interface RssFeed {
  feed?: {
    entry?: RssEntry | RssEntry[];
    title?: string;
  };
}

function normalizeEntry(entry: RssEntry, channelName?: string): Video | null {
  const videoId = entry["yt:videoId"];
  if (!videoId) return null;
  const title = typeof entry.title === "string" ? entry.title : "";
  const published = entry.published ?? entry.updated ?? "";
  const link = Array.isArray(entry.link) ? entry.link[0]?.["@_href"] : entry.link?.["@_href"];
  const url = link ?? `https://www.youtube.com/watch?v=${videoId}`;
  const thumb =
    entry["media:group"]?.["media:thumbnail"]?.["@_url"] ??
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  const description = entry["media:group"]?.["media:description"] ?? undefined;
  const channel = entry.author?.name ?? channelName;
  return {
    id: videoId,
    title,
    date: new Date(published).toISOString(),
    url,
    thumbnail: thumb,
    description: typeof description === "string" ? description.slice(0, 320) : undefined,
    channel,
  };
}

export async function getVideos(): Promise<{
  items: Video[];
  channelId: string;
  source: "rss";
}> {
  const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
  const res = await fetch(rssUrl, {
    next: { revalidate: 1800 },
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; AgendaConsejoBot/1.0; +https://github.com/hernanleok/agenda-consejo-magistratura)",
    },
  });
  if (!res.ok) {
    throw new Error(`No se pudo obtener el RSS: ${res.status} ${res.statusText}`);
  }
  const xml = await res.text();
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
  });
  const parsed = parser.parse(xml) as RssFeed;
  const entries = parsed.feed?.entry;
  const channelName = parsed.feed?.title;
  const list: RssEntry[] = Array.isArray(entries) ? entries : entries ? [entries] : [];
  const items = list
    .map((e) => normalizeEntry(e, typeof channelName === "string" ? channelName : undefined))
    .filter((v): v is Video => v !== null);
  return { items, channelId: CHANNEL_ID, source: "rss" };
}
