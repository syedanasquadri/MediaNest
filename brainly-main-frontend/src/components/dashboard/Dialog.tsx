import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "motion/react";

/** Render inside <AnimatePresence>. Closes on Escape or backdrop click and keeps focus inside. */
export function Dialog({ label, onClose, children, className = "" }: { label: string; onClose: () => void; children: ReactNode; className?: string }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      previous?.focus({ preventScroll: true });
    };
  }, []);

  // On the document, because focus is lost when a focused button is replaced.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== "Tab") return;
    const stops = panel.current?.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), input, iframe");
    if (!stops?.length) return;
    const first = stops[0];
    const last = stops[stops.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === panel.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto font-body text-twig" onKeyDown={onKeyDown}>
      <motion.div className="fixed inset-0 bg-twig/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
      <div className="relative flex min-h-full items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <motion.div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          tabIndex={-1}
          className={`relative w-full rounded-3xl bg-white outline-none ${className}`}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
