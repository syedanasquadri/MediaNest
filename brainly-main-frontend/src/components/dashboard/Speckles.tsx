// Fixed positions, so the shell doesn't reshuffle on every render.
const SPECKLES = Array.from({ length: 46 }, (_, i) => ({ x: (i * 61.8) % 100, y: (i * 37.3 + (i % 5) * 9) % 100, r: 1.5 + (i % 4) }));

/** The robin's-egg speckles behind a blue band. Put it inside a `relative` parent. */
export function Speckles({ className = "text-egg-deep/15" }: { className?: string }) {
  return (
    <svg className={`pointer-events-none absolute inset-0 size-full ${className}`} aria-hidden>
      {SPECKLES.map((s, i) => <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="currentColor" />)}
    </svg>
  );
}
