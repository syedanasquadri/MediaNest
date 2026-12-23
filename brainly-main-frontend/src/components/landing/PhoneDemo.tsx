import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { hostOf } from "../../lib/media";
import { Cover } from "../dashboard/Cover";
import { Icon, MediaIcon } from "../dashboard/Icons";
import { SAMPLE_POSTS } from "./samples";

const HEART = "#e5484d";

/** A phone showing the feed. Double-tapping a post hearts it, like in the real app. */
export function PhoneDemo() {
  const [hearted, setHearted] = useState<Record<string, boolean>>({});
  const [burst, setBurst] = useState<{ id: string; n: number } | null>(null);

  function heart(id: string) {
    setHearted((h) => ({ ...h, [id]: true }));
    setBurst((b) => ({ id, n: (b?.n ?? 0) + 1 }));
  }

  return (
    <div className="relative mx-auto w-[300px] rounded-[44px] bg-twig p-3 shadow-[0_30px_60px_-24px_rgb(43_33_28/0.6)]">
      <div className="no-scrollbar h-[560px] overflow-y-auto rounded-[34px] bg-white">
        <ul>
          {SAMPLE_POSTS.map((item) => (
            <li key={item._id} className="border-b border-twig-line pb-4">
              <div className="flex items-center gap-2.5 px-3 py-2.5">
                <span className="egg-shape grid h-8 w-7 place-items-center bg-egg"><MediaIcon type={item.type} className="size-4" /></span>
                <span className="text-sm font-semibold">{item.siteName || hostOf(item.link)}</span>
              </div>
              <div className={`group relative cursor-pointer ${item.type === "youtube" ? "aspect-video" : "aspect-[4/5]"} select-none overflow-hidden`} onDoubleClick={() => heart(item._id)}>
                <Cover item={item} />
                <AnimatePresence>
                  {burst?.id === item._id && (
                    <motion.svg
                      key={burst.n}
                      viewBox="0 0 24 24"
                      className="pointer-events-none absolute inset-0 m-auto size-24 drop-shadow-[0_6px_18px_rgb(0_0_0/0.3)]"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: [0, 1.25, 0.95, 1, 1], opacity: [0, 1, 1, 1, 0] }}
                      transition={{ duration: 0.95, times: [0, 0.25, 0.4, 0.55, 1] }}
                      onAnimationComplete={() => setBurst(null)}
                      aria-hidden
                    >
                      <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z" fill={HEART} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
                    </motion.svg>
                  )}
                </AnimatePresence>
              </div>
              <div className="px-3 pt-2">
                <button
                  type="button"
                  aria-pressed={!!hearted[item._id]}
                  aria-label={hearted[item._id] ? "Remove heart" : "Heart this post"}
                  onClick={() => (hearted[item._id] ? setHearted((h) => ({ ...h, [item._id]: false })) : heart(item._id))}
                  className="-ml-2 grid size-10 place-items-center rounded-xl"
                  style={{ color: hearted[item._id] ? HEART : undefined }}
                >
                  <Icon name="heart" filled={!!hearted[item._id]} className="size-6" />
                </button>
                <p className="font-semibold leading-snug">{item.title}</p>
                <p className="mt-1 text-sm font-medium text-egg-deep">#{item.tags?.[0]}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-4 text-center text-sm text-white/80">Try it: double-tap a post</p>
    </div>
  );
}
