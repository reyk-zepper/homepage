"use client";

import { Suspense, useState, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { motion, AnimatePresence } from "framer-motion";
import ParticleCloud from "@/three/ParticleCloud";
import NeonGrid from "@/three/NeonGrid";
import ScrollIndicator from "@/components/ScrollIndicator";
import SoundToggle from "@/components/SoundToggle";

// ─── Camera setup ──────────────────────────────────────────────────────────────

const CAMERA_CONFIG = {
  fov: 55,
  near: 0.1,
  far: 100,
  position: [0, 0.4, 6],
};

// ─── Loading fallback ──────────────────────────────────────────────────────────

function CanvasFallback() {
  return (
    <div
      className="w-full h-full flex items-center justify-center"
      style={{ background: "#0a0a0a" }}
    >
      <span
        style={{
          color: "#ff2d6b",
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize: "0.75rem",
          letterSpacing: "0.3em",
          opacity: 0.5,
        }}
      >
        INITIALISING...
      </span>
    </div>
  );
}

// ─── Scene ────────────────────────────────────────────────────────────────────

function Scene({ onFormed }) {
  return (
    <>
      <NeonGrid />
      <ParticleCloud onFormed={onFormed} />
    </>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

export default function Hero() {
  // true once the particle cloud has finished forming the text
  const [textFormed, setTextFormed] = useState(false);

  const handleFormed = useCallback(() => {
    setTextFormed(true);
  }, []);

  return (
    <section
      aria-label="Hero section"
      style={{
        position: "relative",
        width: "100%",
        height: "100vh",
        background: "#0a0a0a",
        overflow: "hidden",
        scrollSnapAlign: "start",
        scrollSnapStop: "always",
        flexShrink: 0,
      }}
    >
      {/* ── Sound toggle (fixed, top-right) ─────────────────────────────── */}
      <SoundToggle />

      {/* ── Three.js Canvas ─────────────────────────────────────────────── */}
      <Canvas
        camera={CAMERA_CONFIG}
        style={{ position: "absolute", inset: 0 }}
        gl={{
          antialias: false,       // disabled for perf; particles are small
          alpha: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
        }}
        dpr={[1, 1.5]}           // cap pixel ratio for performance
      >
        <Suspense fallback={null}>
          <Scene onFormed={handleFormed} />
        </Suspense>
      </Canvas>

      {/* ── Overlay: subtitle fades in after particles form ─────────────── */}
      <AnimatePresence>
        {textFormed && (
          <motion.div
            key="subtitle"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "absolute",
              bottom: "22%",
              left: 0,
              right: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.5rem",
              pointerEvents: "none",
              userSelect: "none",
            }}
          >
            {/* Decorative horizontal rule */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
              style={{
                height: "1px",
                width: "160px",
                background:
                  "linear-gradient(to right, transparent, #ff2d6b, transparent)",
                transformOrigin: "center",
              }}
            />

            {/* Subtitle text */}
            <motion.p
              initial={{ opacity: 0, letterSpacing: "0.5em" }}
              animate={{ opacity: 1, letterSpacing: "0.35em" }}
              transition={{ duration: 0.8, delay: 0.35 }}
              style={{
                margin: 0,
                color: "#e0e0e0",
                fontFamily: "var(--font-jetbrains), monospace",
                fontSize: "clamp(0.65rem, 1.8vw, 0.9rem)",
                textTransform: "uppercase",
                letterSpacing: "0.35em",
              }}
            >
              AI Adoption Manager
            </motion.p>

            {/* Secondary decorative rule */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
              style={{
                height: "1px",
                width: "80px",
                background:
                  "linear-gradient(to right, transparent, #f5e642, transparent)",
                transformOrigin: "center",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Vignette overlay ────────────────────────────────────────────── */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at center, transparent 30%, rgba(10,10,10,0.75) 100%)",
        }}
      />

      {/* ── Scroll indicator ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {textFormed && (
          <motion.div
            key="scroll"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {/* re-enable pointer events only for the indicator */}
            <div style={{ pointerEvents: "auto" }}>
              <ScrollIndicator />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
