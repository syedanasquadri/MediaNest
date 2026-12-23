import { motion } from "motion/react";
import { MEDIA_LABELS, type MediaType } from "../../lib/media";

export type Filter = "all" | "favourites" | MediaType;

interface FiltersProps {
  counts: Partial<Record<MediaType, number>>;
  total: number;
  favourites: number;
  value: Filter;
  onChange: (filter: Filter) => void;
}

export function Filters({ counts, total, favourites, value, onChange }: FiltersProps) {
  const types = (Object.keys(MEDIA_LABELS) as MediaType[]).filter((t) => counts[t] || t === value);
  const options: [Filter, string, number][] = [["all", "Everything", total], ...(favourites || value === "favourites" ? [["favourites", "Favourites", favourites] as [Filter, string, number]] : []), ...types.map((t): [Filter, string, number] => [t, MEDIA_LABELS[t], counts[t] ?? 0])];

  return (
    <div role="group" aria-label="Filter by kind" className="no-scrollbar flex gap-1 overflow-x-auto">
      {options.map(([key, label, count]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className="relative h-11 shrink-0 rounded-xl px-4 font-semibold outline-egg-deep transition active:scale-95"
        >
          {value === key && <motion.span layoutId="filter-pill" className="absolute inset-0 bg-egg" style={{ borderRadius: 12 }} transition={{ type: "spring", stiffness: 480, damping: 34 }} />}
          <span className="relative">{label} <span className="font-normal text-twig-soft">{count}</span></span>
        </button>
      ))}
    </div>
  );
}
