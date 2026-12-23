import { TwitterIcon } from "../../icons/TwitterIcon";
import type { MediaType } from "../../lib/media";

const PATHS = {
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l4.5 4.5",
  plus: "M12 5v14M5 12h14",
  feed: "M5 4h14v10H5zM5 18h14M5 21h8",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  heart: "M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z",
  close: "M6 6l12 12M18 6 6 18",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  open: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  link: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",
  youtube: "M3 6h18v12H3zM10 9.5v5l4.5-2.5z",
  article: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3",
  linkedin: "M4 4h16v16H4zM8 11v5M8 8v.01M12 16v-5M12 13.5c0-3 4-3 4 0V16",
  instagram: "M4 4h16v16H4zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM16.5 7.5v.01",
};

export function Icon({ name, className = "size-5", filled = false }: { name: keyof typeof PATHS; className?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}

export function MediaIcon({ type, className }: { type: MediaType; className?: string }) {
  if (type === "twitter") return <span aria-hidden className={`${className} [&>svg]:size-full`}><TwitterIcon /></span>;
  return <Icon name={type === "link" ? "article" : type} className={className} />;
}
