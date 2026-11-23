"use client";

import { AnimatePresence, motion } from "framer-motion";

export default function AnimatedAnswer({ value }: { value: string }) {
  return (
    <span
      data-answer-display
      aria-live="polite"
      className="inline-flex min-w-12 justify-end"
    >
      <AnimatePresence initial={false}>
        {value ? (
          value.split("").map((character, index) => (
            <motion.span
              key={`${index}-${character}`}
              initial={{ opacity: 0.2, scale: 1.7, color: "#000000" }}
              animate={{ opacity: 1, scale: 1, color: "#000000" }}
              exit={{ opacity: 0, scale: 0.35, color: "#dc2626" }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="inline-block origin-center"
            >
              {character}
            </motion.span>
          ))
        ) : (
          <span aria-hidden="true">&nbsp;</span>
        )}
      </AnimatePresence>
    </span>
  );
}
