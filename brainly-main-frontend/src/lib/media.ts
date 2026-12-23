export type MediaType = "youtube" | "twitter" | "linkedin" | "instagram" | "link";

export const MEDIA_LABELS: Record<MediaType, string> = {
  youtube: "Videos",
  link: "Articles",
  twitter: "X posts",
  linkedin: "LinkedIn",
  instagram: "Instagram",
};

export function hostOf(link: string): string {
  try {
    return new URL(link).hostname.replace(/^(www|m)\./, "").toLowerCase();
  } catch {
    return "";
  }
}

const HOSTS: [MediaType, string[]][] = [
  ["youtube", ["youtube.com", "youtu.be"]],
  ["twitter", ["twitter.com", "x.com"]],
  ["linkedin", ["linkedin.com", "lnkd.in"]],
  ["instagram", ["instagram.com", "instagr.am"]],
];

/** Compares whole hostnames, so dropbox.com is not mistaken for x.com. */
export function detectType(link: string): MediaType {
  const host = hostOf(link);
  const match = HOSTS.find(([, hosts]) => hosts.some((h) => host === h || host.endsWith(`.${h}`)));
  return match ? match[0] : "link";
}

export function isUrl(text: string): boolean {
  return /^https?:\/\/\S+$/i.test(text) && hostOf(text).includes(".");
}

function youTubeId(link: string): string | null {
  return link.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/)?.[1] ?? null;
}

export function thumbnailOf(link: string, image?: string): string | undefined {
  if (image) return image;
  const id = detectType(link) === "youtube" ? youTubeId(link) : null;
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined;
}

/** The address to show inside the app, or null when the site has no embed. */
export function embedOf(link: string): string | null {
  switch (detectType(link)) {
    case "youtube": {
      const id = youTubeId(link);
      return id && `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
    }
    case "linkedin": {
      const urn = link.match(/(activity|ugcPost|share)[-:](\d+)/);
      return urn && `https://www.linkedin.com/embed/feed/update/urn:li:${urn[1]}:${urn[2]}`;
    }
    case "instagram": {
      const post = link.match(/\/(reel|p|tv)s?\/([\w-]+)/);
      return post && `https://www.instagram.com/${post[1]}/${post[2]}/embed`;
    }
    default:
      return null;
  }
}

export function savedAgo(iso?: string): string {
  if (!iso) return "";
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
  const days = Math.floor(minutes / 1440);
  if (days < 30) return days === 1 ? "Yesterday" : `${days} days ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
