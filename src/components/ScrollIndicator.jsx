"use client";

import { motion } from "framer-motion";

export default function ScrollIndicator() {
  return (
    <div
      className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 cursor-pointer select-none"
      onClick={() => {
        window.scrollBy({ top: window.innerHeight, behavior: "smooth" });
      }}
      aria-label="Scroll down"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          window.scrollBy({ top: window.innerHeight, behavior: "smooth" });
        }
      }}
    >
      {/* Label */}
      <motion.span
        className="text-xs tracking-widest uppercase"
        style={{
          color: "#ff2d6b",
          fontFamily: "var(--font-jetbrains), monospace",
          opacity: 0.7,
          letterSpacing: "0.25em",
        }}
        animate={{ opacity: [0.4, 0.9, 0.4] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        scroll
      </motion.span>

      {/* Chevrons — three stacked, each delayed */}
      <div className="flex flex-col items-center">
        {[0, 1, 2].map((i) => (
          <motion.svg
            key={i}
            width="22"
            height="14"
            viewBox="0 0 22 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            animate={{ y: [0, 5, 0], opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.22,
            }}
            style={{ marginBottom: -4 }}
          >
            <polyline
              points="2,2 11,11 20,2"
              stroke="#ff2d6b"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
        ))}
      </div>
    </div>
  );
}
