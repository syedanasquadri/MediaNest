import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { AccountMenu } from "../components/dashboard/AccountMenu";
import { DetailDialog } from "../components/dashboard/DetailDialog";
import { Feed } from "../components/dashboard/Feed";
import { Filters, type Filter } from "../components/dashboard/Filters";
import { Icon } from "../components/dashboard/Icons";
import { MediaCard } from "../components/dashboard/MediaCard";
import { NestBar } from "../components/dashboard/NestBar";
import { NestLogo } from "../components/dashboard/NestLogo";
import { ShareDialog } from "../components/dashboard/ShareDialog";
import { Topics } from "../components/dashboard/Topics";
import { ViewSwitch, type View } from "../components/dashboard/ViewSwitch";
import { useContents, useDeleteContent, useToggleFavourite, useUserProfile, type ContentItem } from "../hooks/useContentQuery";
import { detectType, isUrl, type MediaType } from "../lib/media";

const UNDO_MS = 5000;
const VIEW_KEY = "medianest-view";
const GRID = "grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3";

// Fixed positions, so the shell doesn't reshuffle on every render.
const SPECKLES = Array.from({ length: 46 }, (_, i) => ({ x: (i * 61.8) % 100, y: (i * 37.3 + (i % 5) * 9) % 100, r: 1.5 + (i % 4) }));

function matches(item: ContentItem, words: string[]) {
  const text = [item.title, item.description, item.siteName, item.link, ...(item.tags ?? [])].join(" ").toLowerCase();
  return words.every((word) => text.includes(word));
}

function rememberedView(): View {
  try {
    return localStorage.getItem(VIEW_KEY) === "grid" ? "grid" : "feed";
  } catch {
    return "feed";
  }
}

/** Orders ids differently for each seed, but the same way on every render. */
function shuffleRank(id: string, seed: number) {
  let hash = seed * 2654435761;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash ^ (hash >>> 15)) >>> 0;
}

export function Dashboard() {
  const [view, setView] = useState<View>(rememberedView);
  const [topic, setTopic] = useState<string | null>(null);
  const [shuffle, setShuffle] = useState(0);
  const results = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [opened, setOpened] = useState<ContentItem | null>(null);
  const [sharing, setSharing] = useState(false);
  const [saves, setSaves] = useState(0);
  const [removing, setRemoving] = useState<ContentItem | null>(null);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const bar = useRef<HTMLInputElement>(null);

  const { data: user } = useUserProfile();
  const { data: contents = [], isLoading, isError, refetch } = useContents();
  const { mutate: deleteContent, variables: deletingId, isPending: isDeleting } = useDeleteContent();
  const { mutate: toggleFavourite } = useToggleFavourite();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, [role=dialog]");
      if (e.key !== "/" || typing) return;
      e.preventDefault();
      bar.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // The item leaves the screen at once, and the server only after the undo time is up.
  useEffect(() => {
    if (!removing) return;
    const timer = setTimeout(() => {
      deleteContent(removing._id, { onError: () => setDeleteFailed(true) });
      setRemoving(null);
    }, UNDO_MS);
    return () => clearTimeout(timer);
  }, [removing, deleteContent]);

  function remove(item: ContentItem) {
    if (removing) deleteContent(removing._id, { onError: () => setDeleteFailed(true) });
    setOpened(null);
    setDeleteFailed(false);
    setRemoving(item);
  }

  function changeView(next: View) {
    setView(next);
    setTopic(null);
    setShuffle(0);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // Private browsing: the choice lasts until the page closes.
    }
  }

  // After a change made far down the feed, go back to where the new results start.
  function showResults() {
    if (results.current && results.current.getBoundingClientRect().top < 0) results.current.scrollIntoView();
  }

  function changeTopic(next: string | null) {
    setTopic(next);
    showResults();
  }

  function reset() {
    setText("");
    setFilter("all");
    setTopic(null);
  }

  function logout() {
    localStorage.removeItem("token");
    queryClient.clear();
    navigate("/signin");
  }

  const kept = useMemo(
    () => contents.filter((c) => c._id !== removing?._id && !(isDeleting && c._id === deletingId)),
    [contents, removing, isDeleting, deletingId],
  );
  const counts = useMemo(() => {
    const result: Partial<Record<MediaType, number>> = {};
    for (const item of kept) {
      const type = detectType(item.link);
      result[type] = (result[type] ?? 0) + 1;
    }
    return result;
  }, [kept]);

  const query = isUrl(text.trim()) ? "" : text.trim().toLowerCase();
  const words = query.split(/\s+/).filter(Boolean);
  const shown = kept.filter((c) => (filter === "all" || (filter === "favourites" ? c.favourite : detectType(c.link) === filter)) && (!topic || c.tags?.includes(topic)) && matches(c, words));
  if (shuffle) shown.sort((a, b) => shuffleRank(a._id, shuffle) - shuffleRank(b._id, shuffle));

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white pb-24 font-body text-twig">
        <header className="relative bg-egg pb-20">
          <svg className="absolute inset-0 size-full text-egg-deep/15" aria-hidden>
            {SPECKLES.map((s, i) => <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="currentColor" />)}
          </svg>
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex items-center gap-2 py-5">
              <NestLogo saves={saves} />
              <button type="button" onClick={() => setSharing(true)} className="ml-auto h-11 rounded-xl bg-white/60 px-4 font-semibold transition hover:bg-white active:scale-95">Share</button>
              <AccountMenu user={user} onLogout={logout} />
            </div>
            <h1 className="pt-8 font-display text-[40px] font-bold leading-none tracking-[-0.035em] sm:pt-12 sm:text-6xl">Everything you’ve saved</h1>
          </div>
        </header>

        <main className="relative mx-auto -mt-10 max-w-6xl px-4 sm:px-6">
          <NestBar
            inputRef={bar}
            value={text}
            onChange={setText}
            contents={kept}
            onSaved={() => { setSaves((n) => n + 1); reset(); setShuffle(0); }}
            onOpen={setOpened}
          />

          {isLoading ? (
            <div className={`${GRID} mt-24`} role="status" aria-label="Loading your nest">
              {[1, 2, 3].map((n) => <div key={n} className="aspect-[16/10] animate-pulse rounded-2xl bg-egg-shell" />)}
            </div>
          ) : isError ? (
            <Message title="Your nest didn’t load" body="Check your connection, then try again." action="Try again" onAction={() => refetch()} />
          ) : kept.length === 0 ? (
            <Message title="Nothing saved yet" body="Copy a link to any video, article or post, then paste it in the bar above." action="Paste a link" onAction={() => bar.current?.focus()} />
          ) : (
            <LayoutGroup>
              <div ref={results} className="-scroll-mt-3 pt-4" />
              <div className="sticky top-0 z-20 -mx-4 mb-5 flex items-center gap-3 bg-white px-4 py-3">
                <div className="min-w-0 flex-1"><Filters counts={counts} total={kept.length} favourites={kept.filter((c) => c.favourite).length} value={filter} onChange={(f) => { setFilter(f); showResults(); }} /></div>
                <ViewSwitch value={view} onChange={changeView} />
              </div>
              {view === "feed" && <Topics items={kept} value={topic} onChange={changeTopic} />}
              {view === "feed" ? (
                <Feed items={shown} onDelete={remove} onTopic={changeTopic} onFavourite={(item, favourite) => toggleFavourite({ id: item._id, favourite })} onShuffle={() => { setShuffle((n) => n + 1); showResults(); }} />
              ) : (
              <ul className={GRID}>
                <AnimatePresence initial={false} mode="popLayout">
                  {shown.map((item) => <MediaCard key={item._id} item={item} onOpen={setOpened} onDelete={remove} />)}
                </AnimatePresence>
              </ul>
              )}
              {shown.length === 0 && (
                <Message title="No matches" body="Try a different word, or look through everything." action="Show everything" onAction={reset} />
              )}
              <AnimatePresence>
                {opened && <DetailDialog key={opened._id} item={opened} onClose={() => setOpened(null)} onDelete={remove} />}
              </AnimatePresence>
            </LayoutGroup>
          )}
        </main>

        <AnimatePresence>{sharing && <ShareDialog onClose={() => setSharing(false)} />}</AnimatePresence>

        <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-5 z-40 flex justify-center">
          <AnimatePresence>
            {(removing || deleteFailed) && (
              <motion.div
                key={removing?._id ?? "failed"}
                initial={{ y: 80 }}
                animate={{ y: 0 }}
                exit={{ y: 80, opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="pointer-events-auto relative flex h-14 items-center gap-3 overflow-hidden rounded-2xl bg-twig pl-5 pr-2 text-white"
              >
                {removing ? "Deleted" : "That didn’t delete. Try again."}
                <button type="button" onClick={() => { setRemoving(null); setDeleteFailed(false); }} className="h-11 rounded-xl px-4 font-semibold text-yolk transition hover:bg-white/10 active:scale-95">
                  {removing ? "Undo" : "Close"}
                </button>
                {removing && <motion.span className="absolute inset-x-0 bottom-0 h-1 origin-left bg-yolk" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: UNDO_MS / 1000, ease: "linear" }} />}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}

function Message({ title, body, action, onAction }: { title: string; body: string; action: string; onAction: () => void }) {
  return (
    <div className="py-16 text-center">
      <h2 className="font-display text-3xl font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-twig-soft">{body}</p>
      <button type="button" onClick={onAction} className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-yolk px-5 font-semibold transition hover:brightness-95 active:scale-95">
        {action === "Paste a link" && <Icon name="plus" />}{action}
      </button>
    </div>
  );
}
