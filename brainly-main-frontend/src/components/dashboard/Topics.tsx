import { motion } from "motion/react";
import type { ContentItem } from "../../hooks/useContentQuery";
import { thumbnailOf } from "../../lib/media";

interface TopicsProps {
  items: ContentItem[];
  value: string | null;
  onChange: (topic: string | null) => void;
}

const MAX_TOPICS = 14;

/** A row of eggs, one per tag, with the most used first. */
export function Topics({ items, value, onChange }: TopicsProps) {
  const byTag = new Map<string, ContentItem[]>();
  for (const item of items) for (const tag of item.tags ?? []) byTag.set(tag, [...(byTag.get(tag) ?? []), item]);
  const topics = [...byTag].sort((a, b) => b[1].length - a[1].length).slice(0, MAX_TOPICS);
  if (topics.length === 0) return null;

  return (
    <div role="group" aria-label="Filter by topic" className="no-scrollbar -mx-4 mb-8 flex gap-3 overflow-x-auto px-4 py-2 sm:mx-auto sm:max-w-[560px] sm:px-0">
      {topics.map(([tag, tagged], i) => {
        const image = tagged.map((t) => thumbnailOf(t.link, t.image)).find(Boolean);
        const active = value === tag;
        return (
          <button key={tag} type="button" aria-pressed={active} onClick={() => onChange(active ? null : tag)} className="w-[76px] shrink-0 text-center">
            <motion.span
              className={`egg-shape mx-auto block h-[78px] w-[66px] border-[3px] p-[3px] transition-colors ${active ? "border-yolk" : "border-egg"}`}
              animate={active ? { rotate: [0, -9, 7, -3, 0] } : { rotate: 0 }}
              whileTap={{ scale: 0.9 }}
              transition={{ duration: 0.5 }}
            >
              <span className={`egg-shape relative grid size-full place-items-center overflow-hidden text-2xl font-semibold uppercase ${i % 2 ? "bg-egg-shell" : "bg-yolk-soft"}`}>
                {tag[0]}
                {image && <img src={image} alt="" loading="lazy" onError={(e) => e.currentTarget.remove()} className="absolute inset-0 size-full object-cover" />}
              </span>
            </motion.span>
            <span className={`mt-1.5 block truncate text-sm ${active ? "font-semibold" : ""}`}>{tag}</span>
          </button>
        );
      })}
    </div>
  );
}
