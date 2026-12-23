import { useState } from "react";
import { motion } from "motion/react";
import type { ContentItem } from "../../hooks/useContentQuery";
import { detectType, embedOf, hostOf, savedAgo } from "../../lib/media";
import { CopyButton } from "./CopyButton";
import { Cover } from "./Cover";
import { Dialog } from "./Dialog";
import { Icon } from "./Icons";

interface DetailDialogProps {
  item: ContentItem;
  onClose: () => void;
  onDelete: (item: ContentItem) => void;
}

export function DetailDialog({ item, onClose, onDelete }: DetailDialogProps) {
  // Embeds are heavy, so one loads only when asked for.
  const [showEmbed, setShowEmbed] = useState(false);
  const type = detectType(item.link);
  const embed = embedOf(item.link);

  return (
    <Dialog label={item.title} onClose={onClose} className="max-w-2xl p-3">
      <motion.div
        layoutId={`cover-${item._id}`}
        className={`group relative overflow-hidden ${showEmbed && type !== "youtube" ? "h-[70vh]" : "aspect-[16/10]"}`}
        style={{ borderRadius: 16 }}
      >
        {showEmbed && embed ? (
          <iframe src={embed} title={item.title} className="size-full border-0 bg-twig" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : embed ? (
          <button type="button" onClick={() => setShowEmbed(true)} className="size-full" aria-label={type === "youtube" ? "Play video" : "Show post"}>
            <Cover item={item} />
          </button>
        ) : (
          <Cover item={item} />
        )}
      </motion.div>
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-6 top-6 grid size-11 place-items-center rounded-full bg-white transition active:scale-90">
        <Icon name="close" />
      </button>
      <div className="px-3 pb-3 pt-5">
        <h2 className="font-display text-2xl font-semibold leading-tight">{item.title}</h2>
        <p className="mt-1 text-twig-soft">
          Saved from {item.siteName || hostOf(item.link)}, {savedAgo(item.createdAt).toLowerCase()}
        </p>
        {item.description && <p className="mt-4 max-w-prose leading-relaxed">{item.description}</p>}
        {!!item.tags?.length && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <li key={tag} className="rounded-lg bg-egg-shell px-2.5 py-1 text-sm font-medium text-egg-deep">{tag}</li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <a href={item.link} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl bg-twig px-4 font-semibold text-white transition active:scale-95">
            <Icon name="open" /> Open original
          </a>
          <CopyButton text={item.link} className="bg-egg-shell hover:bg-egg/50" />
          <button type="button" onClick={() => onDelete(item)} className="inline-flex h-11 items-center gap-2 rounded-xl px-4 font-semibold text-red-700 transition hover:bg-red-50 active:scale-95 sm:ml-auto">
            <Icon name="trash" /> Delete
          </button>
        </div>
      </div>
    </Dialog>
  );
}
