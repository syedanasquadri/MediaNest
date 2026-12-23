import { motion } from "motion/react";
import { APP_NAME } from "../../lib/brand";

/** The egg rocks once each time `saves` goes up. */
export function NestLogo({ saves = 0 }: { saves?: number }) {
  return (
    <span className="flex items-center gap-2 font-display text-2xl font-semibold">
      <svg viewBox="0 0 32 32" className="size-9" aria-hidden>
        <motion.g
          key={saves}
          animate={saves ? { rotate: [0, -16, 13, -8, 4, 0], y: [0, -4, 0, 0, 0, 0] } : undefined}
          transition={{ duration: 0.8 }}
          style={{ transformOrigin: "50% 90%" }}
        >
          <path d="M16 3c5 0 9 8 9 14a9 9 0 0 1-18 0C7 11 11 3 16 3Z" fill="#fff" />
          <path d="M13 10v.01M18 8v.01M20 13v.01M15 14v.01" stroke="#17626b" strokeWidth={1.6} strokeLinecap="round" />
        </motion.g>
        <path d="M3 18c2 7 7 11 13 11s11-4 13-11c-4 3-8 4-13 4S7 21 3 18Z" fill="#2b211c" />
      </svg>
      {APP_NAME}
    </span>
  );
}
