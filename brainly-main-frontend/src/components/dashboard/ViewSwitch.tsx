import { motion } from "motion/react";
import { Icon } from "./Icons";

export type View = "feed" | "grid";

export function ViewSwitch({ value, onChange }: { value: View; onChange: (view: View) => void }) {
  return (
    <div role="group" aria-label="View" className="flex shrink-0 rounded-xl bg-egg-shell">
      {(["feed", "grid"] as const).map((view) => (
        <button key={view} type="button" aria-pressed={value === view} aria-label={view === "feed" ? "Feed" : "Grid"} title={view === "feed" ? "Feed" : "Grid"} onClick={() => onChange(view)} className="relative grid size-11 place-items-center rounded-xl transition active:scale-90">
          {value === view && <motion.span layoutId="view-pill" className="absolute inset-0 bg-twig" style={{ borderRadius: 12 }} transition={{ type: "spring", stiffness: 480, damping: 34 }} />}
          <Icon name={view} className={`relative size-5 transition-colors ${value === view ? "text-white" : ""}`} />
        </button>
      ))}
    </div>
  );
}
