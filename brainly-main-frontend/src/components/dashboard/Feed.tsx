import { useEffect, useRef, useState } from "react";
import { AnimatePresence, useInView } from "motion/react";
import type { ContentItem } from "../../hooks/useContentQuery";
import { FeedPost } from "./FeedPost";

const PAGE = 5;

interface FeedProps {
  items: ContentItem[];
  onDelete: (item: ContentItem) => void;
  onTopic: (topic: string) => void;
  onFavourite: (item: ContentItem, favourite: boolean) => void;
  onShuffle: () => void;
}

export function Feed({ items, onDelete, onTopic, onFavourite, onShuffle }: FeedProps) {
  const [limit, setLimit] = useState(PAGE);
  const end = useRef<HTMLDivElement>(null);
  // Starts adding posts well before the reader gets to the last one.
  const nearEnd = useInView(end, { margin: "0px 0px 1200px 0px" });
  const hasMore = limit < items.length;

  useEffect(() => {
    if (nearEnd && hasMore) setLimit((n) => n + PAGE);
  }, [nearEnd, hasMore, limit]);

  return (
    <div className="-mx-4 sm:mx-auto sm:max-w-[560px]">
      <ul className="grid gap-7">
        <AnimatePresence initial={false} mode="popLayout">
          {items.slice(0, limit).map((item) => <FeedPost key={item._id} item={item} onDelete={onDelete} onTopic={onTopic} onFavourite={onFavourite} />)}
        </AnimatePresence>
      </ul>
      <div ref={end} />
      {!hasMore && items.length > 1 && (
        <div className="px-4 pt-12 text-center">
          <p className="text-xl font-semibold tracking-tight">You’ve reached the end</p>
          <p className="mt-1 text-twig-soft">Shuffle to come across something you forgot you saved.</p>
          <button type="button" onClick={onShuffle} className="mt-5 h-12 rounded-xl bg-yolk px-6 font-semibold transition hover:brightness-95 active:scale-95">Shuffle my feed</button>
        </div>
      )}
    </div>
  );
}
