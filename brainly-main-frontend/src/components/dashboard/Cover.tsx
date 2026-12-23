import { useState } from "react";
import type { ContentItem } from "../../hooks/useContentQuery";
import { detectType, thumbnailOf } from "../../lib/media";
import { MediaIcon } from "./Icons";

const PLAY = "absolute inset-0 m-auto grid size-14 place-items-center rounded-full bg-yolk text-twig transition-transform duration-300 ease-out group-hover:scale-110";

/** Each kind of media looks like itself: a page, a player, or a quote. */
export function Cover({ item, large = false }: { item: ContentItem; large?: boolean }) {
  const [broken, setBroken] = useState(false);
  const type = detectType(item.link);
  const image = thumbnailOf(item.link, item.image);
  const text = item.description || item.title;
  const play = type === "youtube" && (
    <span className={PLAY}>
      <svg viewBox="0 0 24 24" className="size-6 translate-x-0.5" fill="currentColor" aria-hidden><path d="M7 4.5v15l12-7.5z" /></svg>
    </span>
  );

  if (image && !broken) {
    return (
      <span className="relative block size-full bg-egg-shell">
        <img src={image} alt="" loading="lazy" onError={() => setBroken(true)} className="size-full object-cover" />
        {play}
      </span>
    );
  }

  if (type === "youtube") {
    return (
      <span className="relative block size-full bg-twig">
        {play}
        <span className="absolute inset-x-5 bottom-5 h-1 overflow-hidden rounded-full bg-white/25">
          <span className="block h-full w-1/4 rounded-full bg-yolk transition-[width] duration-500 group-hover:w-2/3" />
        </span>
      </span>
    );
  }

  if (type === "link") {
    return (
      <span className="relative block size-full overflow-hidden bg-egg">
        <span className={`absolute inset-x-[14%] bottom-0 top-[16%] translate-y-2 rounded-t-lg bg-white ${large ? "px-7 pt-7" : "px-5 pt-5"} text-left transition-transform duration-300 ease-out group-hover:translate-y-0`}>
          <span className={`${large ? "line-clamp-[9] text-xl" : "line-clamp-5 text-[15px]"} leading-snug text-twig`}>{text}</span>
        </span>
      </span>
    );
  }

  return (
    <span className={`relative flex size-full flex-col justify-between bg-yolk-soft ${large ? "p-7 sm:p-9" : "p-5"} text-left text-twig`}>
      <span className={`${large ? "line-clamp-[7] text-3xl sm:text-4xl" : "line-clamp-4 text-xl"} font-semibold leading-tight tracking-tight`}>{text}</span>
      <MediaIcon type={type} className="size-6 transition-transform duration-300 group-hover:-rotate-12" />
    </span>
  );
}
