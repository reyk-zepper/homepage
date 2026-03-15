"use client";

import { useState } from "react";
import { motion } from "framer-motion";

// ─── SVG Icons ─────────────────────────────────────────────────────────────────

function IconSpeakerOn() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Speaker body */}
      <path
        d="M3 9H7L13 4V20L7 15H3V9Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Sound waves */}
      <path
        d="M16.5 7.5C17.9 8.9 18.5 10.4 18.5 12C18.5 13.6 17.9 15.1 16.5 16.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M19.5 5C21.8 7.3 23 9.6 23 12C23 14.4 21.8 16.7 19.5 19"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconSpeakerOff() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Speaker body */}
      <path
        d="M3 9H7L13 4V20L7 15H3V9Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* X mark */}
      <line
        x1="17"
        y1="9"
        x2="22"
        y2="15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1="22"
        y1="9"
        x2="17"
        y2="15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function SoundToggle() {
  const [soundOn, setSoundOn] = useState(false);

  return (
    <motion.button
      onClick={() => setSoundOn((prev) => !prev)}
      aria-label={soundOn ? "Mute sound" : "Enable sound"}
      aria-pressed={soundOn}
      whileHover={{ scale: 1.12 }}
      whileTap={{ scale: 0.92 }}
      style={{
        position: "fixed",
        top: "1.25rem",
        right: "1.25rem",
        zIndex: 100,
        background: "transparent",
        border: "1px solid rgba(255, 45, 107, 0.35)",
        borderRadius: "8px",
        padding: "8px 10px",
        cursor: "pointer",
        color: "#ff2d6b",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        transition: "box-shadow 0.2s ease, border-color 0.2s ease",
        boxShadow: soundOn
          ? "0 0 12px rgba(255, 45, 107, 0.6), 0 0 24px rgba(255, 45, 107, 0.25)"
          : "none",
      }}
      // Hover glow handled via inline hover state in motion.button
    >
      {soundOn ? <IconSpeakerOn /> : <IconSpeakerOff />}
    </motion.button>
  );
}
