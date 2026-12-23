import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import type { ContentItem } from "../../hooks/useContentQuery";
import { detectType, embedOf, hostOf, savedAgo, thumbnailOf } from "../../lib/media";
import { CopyButton } from "./CopyButton";
import { Cover } from "./Cover";
import { Icon, MediaIcon } from "./Icons";

interface FeedPostProps {
  item: ContentItem;
  onDelete: (item: ContentItem) => void;
  onTopic: (topic: string) => void;
  onFavourite: (item: ContentItem, favourite: boolean) => void;
}

const LONG_TEXT = 140;
const FITS_ON_COVER = 180;
const DOUBLE_TAP_MS = 280;
const HEART = "#e5484d";

export function FeedPost({ item, onDelete, onTopic, onFavourite }: FeedPostProps) {
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [bursts, setBursts] = useState(0);
  const lastTap = useRef(0);
  const pendingPlay = useRef<number | undefined>(undefined);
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

  useEffect(() => () => clearTimeout(pendingPlay.current), []);

  // A second tap soon after the first is a double tap, so a single tap waits a moment before playing.
  function tapMedia() {
    const now = Date.now();
    if (now - lastTap.current < DOUBLE_TAP_MS) {
      clearTimeout(pendingPlay.current);
      lastTap.current = 0;
      setBursts((n) => n + 1);
      if (!item.favourite) onFavourite(item, true);
      return;
    }
    lastTap.current = now;
    if (embed) pendingPlay.current = window.setTimeout(() => setPlaying(true), DOUBLE_TAP_MS);
  }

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

      <div ref={media} className={`group relative select-none overflow-hidden bg-egg-shell sm:rounded-2xl ${shape}`}>
        {showEmbed ? (
          <iframe src={embed} title={item.title} className="size-full border-0" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : embed ? (
          <button type="button" onClick={tapMedia} aria-label={type === "youtube" ? `Play ${item.title}` : `Show ${item.title}`} className="block size-full transition-transform duration-200 active:scale-[0.98]">{cover}</button>
        ) : (
          <div onClick={tapMedia} className="size-full">{cover}</div>
        )}
        <AnimatePresence>
          {bursts > 0 && (
            <motion.svg
              key={bursts}
              viewBox="0 0 24 24"
              className="pointer-events-none absolute inset-0 m-auto size-28 drop-shadow-[0_6px_18px_rgb(0_0_0/0.3)]"
              initial={{ scale: 0, opacity: 0, rotate: -12 }}
              animate={{ scale: [0, 1.25, 0.95, 1, 1], opacity: [0, 1, 1, 1, 0], rotate: [-12, 6, 0, 0, 0] }}
              transition={{ duration: 0.95, times: [0, 0.25, 0.4, 0.55, 1] }}
              onAnimationComplete={() => setBursts(0)}
              aria-hidden
            >
              <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z" fill={HEART} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
            </motion.svg>
          )}
        </AnimatePresence>
      </div>

      <div className="px-4 pt-2 sm:px-0">
        <div className="-ml-3 flex">
          <button
            type="button"
            aria-pressed={!!item.favourite}
            aria-label={item.favourite ? "Remove from favourites" : "Add to favourites"}
            onClick={() => onFavourite(item, !item.favourite)}
            className="grid size-11 place-items-center rounded-xl transition hover:bg-egg-shell"
          >
            <motion.span
              key={String(!!item.favourite)}
              initial={item.favourite ? { scale: 0.3 } : false}
              animate={{ scale: 1 }}
              whileTap={{ scale: 0.8 }}
              transition={{ type: "spring", stiffness: 600, damping: 12 }}
              style={{ color: item.favourite ? HEART : undefined }}
            >
              <Icon name="heart" filled={!!item.favourite} className="size-6" />
            </motion.span>
          </button>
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
