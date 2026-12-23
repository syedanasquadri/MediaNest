import { useEffect, useState, type FormEvent, type RefObject } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useAddContent, useLinkPreview, type ContentItem } from "../../hooks/useContentQuery";
import { detectType, hostOf, isUrl } from "../../lib/media";
import { Cover } from "./Cover";
import { Icon } from "./Icons";

interface NestBarProps {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
  contents: ContentItem[];
  onSaved: () => void;
  onOpen: (item: ContentItem) => void;
}

/** One bar for everything: words search the nest, a pasted link opens the save panel. */
export function NestBar({ inputRef, value, onChange, contents, onSaved, onOpen }: NestBarProps) {
  const url = isUrl(value.trim()) ? value.trim() : "";
  const existing = url ? contents.find((c) => c.link === url) : undefined;

  return (
    <div className="rounded-3xl bg-white shadow-[0_10px_30px_-12px_rgb(23_98_107/0.45)] ring-2 ring-twig transition-shadow focus-within:ring-4">
      <div className="flex h-16 items-center gap-3 pl-5 pr-3">
        <motion.span key={url ? "link" : "search"} initial={{ scale: 0.4, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 20 }}>
          <Icon name={url ? "link" : "search"} className="size-6" />
        </motion.span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && onChange("")}
          aria-label="Search your nest or paste a link to save it"
          placeholder="Search, or paste a link to save"
          className="h-full min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-twig-soft"
        />
        {value && (
          <button type="button" onClick={() => { onChange(""); inputRef.current?.focus(); }} aria-label="Clear" className="grid size-11 place-items-center rounded-xl transition hover:bg-egg-shell active:scale-90">
            <Icon name="close" />
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {url && (
          <motion.div
            key="save"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            className="overflow-hidden"
          >
            {existing ? (
              <div className="flex flex-wrap items-center gap-3 border-t border-twig-line p-5">
                <p>You already saved this as <strong>{existing.title}</strong>.</p>
                <button type="button" onClick={() => { onChange(""); onOpen(existing); }} className="h-11 rounded-xl bg-egg-shell px-4 font-semibold transition hover:bg-egg/50 active:scale-95">Show it</button>
              </div>
            ) : (
              <SavePanel key={url} url={url} onSaved={() => { onChange(""); onSaved(); }} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const FIELD = "h-12 w-full rounded-xl bg-egg-shell px-4 text-base outline-2 outline-offset-0 outline-egg-deep placeholder:text-twig-soft focus:outline";

function SavePanel({ url, onSaved }: { url: string; onSaved: () => void }) {
  const [settledUrl, setSettledUrl] = useState("");
  const [typedTitle, setTypedTitle] = useState<string | null>(null);
  const [tags, setTags] = useState("");
  const add = useAddContent();
  const { data: preview, isFetching } = useLinkPreview(settledUrl);

  // Wait for typing to stop before asking the server for a preview.
  useEffect(() => {
    const timer = setTimeout(() => setSettledUrl(url), 350);
    return () => clearTimeout(timer);
  }, [url]);

  const loading = isFetching || !settledUrl;
  const title = typedTitle ?? preview?.title ?? "";
  const type = detectType(url);
  const details = { description: preview?.description, image: preview?.image, siteName: preview?.siteName, favicon: preview?.favicon };

  function save(e: FormEvent) {
    e.preventDefault();
    const tagList = [...new Set(tags.split(",").map((t) => t.trim().replace(/^#/, "").toLowerCase()).filter(Boolean))];
    add.mutate({ title: title.trim() || hostOf(url), link: url, type, tags: tagList, ...details }, { onSuccess: onSaved });
  }

  return (
    <form onSubmit={save} className="grid gap-5 border-t border-twig-line p-5 sm:grid-cols-[220px_minmax(0,1fr)]">
      <div className="group aspect-[16/10] overflow-hidden rounded-2xl">
        {loading ? <div className="size-full animate-pulse bg-egg/50" /> : <Cover key={preview?.image} item={{ _id: "new", link: url, type, title: title || hostOf(url), ...details }} />}
      </div>
      <div className="grid content-start gap-3">
        <input aria-label="Title" className={FIELD} value={title} onChange={(e) => setTypedTitle(e.target.value)} placeholder={loading ? "Finding the title…" : "Title"} />
        <input aria-label="Tags, separated by commas" className={FIELD} value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags, separated by commas" />
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={add.isPending} className="h-12 rounded-xl bg-yolk px-6 font-semibold transition hover:brightness-95 active:scale-95 disabled:opacity-60">
            {add.isPending ? "Saving…" : "Save link"}
          </button>
          {add.isError && <p role="alert" className="text-red-700">That didn't save. Check your connection and try again.</p>}
        </div>
      </div>
    </form>
  );
}
