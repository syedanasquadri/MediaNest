import { motion } from "motion/react";
import type { ContentItem } from "../../hooks/useContentQuery";
import { detectType, hostOf, savedAgo } from "../../lib/media";
import { Cover } from "./Cover";
import { Icon, MediaIcon } from "./Icons";

interface MediaCardProps {
  item: ContentItem;
  onOpen: (item: ContentItem) => void;
  onDelete: (item: ContentItem) => void;
}

export function MediaCard({ item, onOpen, onDelete }: MediaCardProps) {
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: -70, rotate: -4 }}
      animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className="group relative"
    >
      <button type="button" onClick={() => onOpen(item)} className="block w-full rounded-2xl text-left outline-offset-4 outline-egg-deep transition-transform active:scale-[0.98]">
        <motion.span layoutId={`cover-${item._id}`} className="block aspect-[16/10] overflow-hidden" style={{ borderRadius: 16 }}>
          <Cover item={item} />
        </motion.span>
        <span className="mt-3 line-clamp-2 font-display text-lg font-medium leading-snug">{item.title}</span>
      </button>
      <div className="mt-1.5 flex h-8 items-center gap-2 text-sm text-twig-soft">
        <MediaIcon type={detectType(item.link)} className="size-4 shrink-0" />
        <span className="truncate">{item.siteName || hostOf(item.link)}</span>
        <span className="ml-auto shrink-0 transition-opacity hoverable:group-focus-within:opacity-0 hoverable:group-hover:opacity-0">{savedAgo(item.createdAt)}</span>
        <button
          type="button"
          onClick={() => onDelete(item)}
          aria-label={`Delete ${item.title}`}
          className="absolute right-0 hidden size-8 place-items-center rounded-lg bg-white opacity-0 transition hover:bg-red-50 hover:text-red-700 focus-visible:opacity-100 active:scale-90 group-hover:opacity-100 hoverable:grid"
        >
          <Icon name="trash" className="size-[18px]" />
        </button>
      </div>
    </motion.li>
  );
}
