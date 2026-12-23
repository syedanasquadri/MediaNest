import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import type { ContentItem } from "../../hooks/useContentQuery";
import { detectType, embedOf, hostOf, savedAgo, thumbnailOf } from "../../lib/media";
import { CopyButton } from "./CopyButton";
import { Cover } from "./Cover";
import { Icon, MediaIcon } from "./Icons";

interface FeedPostProps {
  item: ContentItem;
  onDelete: (item: ContentItem) => void;
  onTopic: (topic: string) => void;
}

const LONG_TEXT = 140;
const FITS_ON_COVER = 180;

export function FeedPost({ item, onDelete, onTopic }: FeedPostProps) {
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const media = useRef<HTMLDivElement>(null);
  const onScreen = useInView(media);
  const type = detectType(item.link);
  const embed = embedOf(item.link);
  const showEmbed = playing && embed !== null;

  // Scrolling away stops the video, so nothing keeps talking off screen.
  useEffect(() => {
    if (!onScreen) setPlaying(false);
  }, [onScreen]);

  const image = thumbnailOf(item.link, item.image);
  let shape = "aspect-square";
  if (type === "youtube") shape = "aspect-video";
  else if (showEmbed) shape = "h-[600px]";
  else if (type === "instagram") shape = "aspect-[4/5]";
  else if (image) shape = "aspect-[16/10]";

  // A cover without an image already shows short text, so the caption would repeat it.
  const onCover = !image && type !== "youtube" && (item.description ?? "").length <= FITS_ON_COVER;
  const text = onCover ? "" : (item.description ?? "");
  const isLong = text.length > LONG_TEXT;
  const cover = <Cover item={item} large />;

  return (
    <motion.li layout="position" initial={savedAgo(item.createdAt) === "Just now" ? { opacity: 0, y: -80, rotate: -3 } : false} animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.15 } }} transition={{ type: "spring", stiffness: 380, damping: 34 }} className="border-b border-twig-line pb-8">
      <div className="flex items-center gap-3 px-4 pb-3 sm:px-0">
        <span className="egg-shape grid h-11 w-10 place-items-center bg-egg"><MediaIcon type={type} className="size-5" /></span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate font-semibold">{item.siteName || hostOf(item.link)}</p>
          <p className="text-sm text-twig-soft">{savedAgo(item.createdAt)}</p>
        </div>
        <button type="button" onClick={() => onDelete(item)} aria-label={`Delete ${item.title}`} className="grid size-11 place-items-center rounded-full text-twig-soft transition hover:bg-red-50 hover:text-red-700 active:scale-90">
          <Icon name="trash" />
        </button>
      </div>

      <div ref={media} className={`group overflow-hidden bg-egg-shell sm:rounded-2xl ${shape}`}>
        {showEmbed ? (
          <iframe src={embed} title={item.title} className="size-full border-0" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : embed ? (
          <button type="button" onClick={() => setPlaying(true)} aria-label={type === "youtube" ? `Play ${item.title}` : `Show ${item.title}`} className="block size-full transition-transform duration-200 active:scale-[0.98]">{cover}</button>
        ) : (
          <a href={item.link} target="_blank" rel="noopener noreferrer" aria-label={`Open ${item.title}`} className="block size-full transition-transform duration-200 active:scale-[0.98]">{cover}</a>
        )}
      </div>

      <div className="px-4 pt-2 sm:px-0">
        <div className="-ml-3 flex">
          <a href={item.link} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl px-3 font-semibold transition hover:bg-egg-shell active:scale-95"><Icon name="open" /> Open</a>
          <CopyButton text={item.link} className="!px-3 hover:bg-egg-shell" />
        </div>
        <h2 className="mt-1 text-xl font-semibold leading-snug tracking-tight">{item.title}</h2>
        {text && (
          <p className="mt-1.5 leading-relaxed">
            {isLong && !expanded ? `${text.slice(0, LONG_TEXT).trimEnd()}… ` : text}
            {isLong && !expanded && <button type="button" onClick={() => setExpanded(true)} className="font-semibold text-egg-deep hover:underline">Read more</button>}
          </p>
        )}
        {!!item.tags?.length && (
          <p className="mt-1 flex flex-wrap gap-x-3">
            {item.tags.map((tag) => <button key={tag} type="button" onClick={() => onTopic(tag)} className="py-1.5 font-medium text-egg-deep hover:underline">#{tag}</button>)}
          </p>
        )}
      </div>
    </motion.li>
  );
}
