import { useState } from "react";
import { motion } from "motion/react";
import { api } from "../../api/client";
import { CopyButton } from "./CopyButton";
import { Dialog } from "./Dialog";
import { Icon } from "./Icons";

export function ShareDialog({ onClose }: { onClose: () => void }) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function setSharing(share: boolean) {
    setBusy(true);
    setMessage("");
    try {
      const { data } = await api.post("/brain/share", { share });
      setUrl(share ? `${window.location.origin}/share/${data.hash}` : "");
      if (!share) setMessage("Sharing is off. Old links no longer work.");
    } catch {
      setMessage("That didn't work. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog label="Share your nest" onClose={onClose} className="max-w-md p-6">
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-11 place-items-center rounded-full transition hover:bg-egg-shell active:scale-90">
        <Icon name="close" />
      </button>
      <h2 className="font-display text-2xl font-semibold">Share your nest</h2>
      <p className="mt-2 pr-8 leading-relaxed text-twig-soft">Anyone with the link can see everything you've saved. They can't change it.</p>
      {url && (
        <motion.p initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-5 break-all rounded-xl bg-egg-shell p-4">
          {url}
        </motion.p>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        {url ? (
          <CopyButton text={url} className="bg-yolk hover:brightness-95" />
        ) : (
          <button type="button" disabled={busy} onClick={() => setSharing(true)} className="h-11 rounded-xl bg-yolk px-5 font-semibold transition hover:brightness-95 active:scale-95 disabled:opacity-60">Get share link</button>
        )}
        <button type="button" disabled={busy} onClick={() => setSharing(false)} className="h-11 rounded-xl px-4 font-semibold transition hover:bg-egg-shell active:scale-95 disabled:opacity-60">Turn off sharing</button>
      </div>
      <p aria-live="polite" className="mt-3 text-sm text-twig-soft empty:hidden">{message}</p>
    </Dialog>
  );
}
