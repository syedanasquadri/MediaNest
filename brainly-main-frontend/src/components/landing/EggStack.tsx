import { Cover } from "../dashboard/Cover";
import { SAMPLE_POSTS } from "./samples";

const TILT = ["-rotate-6 translate-y-4", "rotate-2 -translate-y-2", "rotate-[8deg] translate-y-6"];

/** Three sample covers fanned out, like saves piling up. */
export function EggStack({ className = "" }: { className?: string }) {
  return (
    <div className={`flex max-w-md ${className}`} aria-hidden>
      {SAMPLE_POSTS.slice(0, 3).map((item, i) => (
        <div key={item._id} className={`group -mr-10 aspect-[4/5] w-44 shrink-0 overflow-hidden rounded-2xl shadow-[0_18px_40px_-18px_rgb(43_33_28/0.55)] ring-4 ring-white ${TILT[i]}`}>
          <Cover item={item} />
        </div>
      ))}
    </div>
  );
}
