import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { UserProfile } from "../../hooks/useContentQuery";

export function AccountMenu({ user, onLogout }: { user?: UserProfile; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button type="button" aria-expanded={open} aria-label="Account" onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-full bg-twig font-display text-lg font-semibold uppercase text-white transition active:scale-90">
        {user?.username?.[0] ?? "?"}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.1 } }}
            transition={{ type: "spring", stiffness: 520, damping: 30 }}
            style={{ transformOrigin: "top right" }}
            className="absolute right-0 top-14 z-20 w-56 rounded-2xl bg-white p-2 shadow-[0_12px_32px_-10px_rgb(43_33_28/0.4)]"
          >
            <p className="truncate px-3 pt-2 font-semibold">{user?.username}</p>
            <p className="px-3 pb-3 text-sm text-twig-soft">{user?.contentCount ?? 0} saved</p>
            <button type="button" onClick={onLogout} className="h-11 w-full rounded-xl px-3 text-left font-medium transition hover:bg-egg-shell">Log out</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
