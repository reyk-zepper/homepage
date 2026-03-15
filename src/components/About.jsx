"use client";

import { useRef, useMemo, useEffect, useState, useCallback } from "react";
import { motion, useInView } from "framer-motion";
import useDecryptionEffect from "@/hooks/useDecryptionEffect";

// ---------------------------------------------------------------------------
// Scan Line — horizontal neon beam sweeping top to bottom
// ---------------------------------------------------------------------------
function ScanLine() {
  return (
    <div
      className="absolute left-0 right-0 pointer-events-none"
      style={{
        height: "2px",
        zIndex: 4,
        animation: "scanSweep 4s ease-in-out infinite",
        willChange: "top",
      }}
      aria-hidden="true"
    >
      {/* Core line */}
      <div
        style={{
          height: "1px",
          background: "linear-gradient(90deg, transparent 5%, #ff2d6b 30%, #f5e642 50%, #ff2d6b 70%, transparent 95%)",
          boxShadow: "0 0 8px #ff2d6b, 0 0 20px rgba(255,45,107,0.6), 0 0 40px rgba(255,45,107,0.3)",
        }}
      />
      {/* Glow zone beneath the line */}
      <div
        style={{
          height: "60px",
          marginTop: "-30px",
          background: "linear-gradient(180deg, rgba(255,45,107,0.08) 0%, transparent 100%)",
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mouse Glow — neon light that follows the cursor
// ---------------------------------------------------------------------------
function MouseGlow() {
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const sectionRef = useRef(null);

  const handleMove = useCallback((e) => {
    const section = sectionRef.current?.closest("section");
    if (!section) return;
    const rect = section.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }, []);

  const handleLeave = useCallback(() => {
    setPos({ x: -200, y: -200 });
  }, []);

  useEffect(() => {
    const section = sectionRef.current?.closest("section");
    if (!section) return;

    section.addEventListener("mousemove", handleMove, { passive: true });
    section.addEventListener("mouseleave", handleLeave);
    // Make section capture pointer events for the glow
    section.style.cursor = "default";

    return () => {
      section.removeEventListener("mousemove", handleMove);
      section.removeEventListener("mouseleave", handleLeave);
    };
  }, [handleMove, handleLeave]);

  return (
    <div
      ref={sectionRef}
      className="absolute inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 3 }}
      aria-hidden="true"
    >
      {/* Large ambient glow */}
      <div
        style={{
          position: "absolute",
          left: pos.x - 150,
          top: pos.y - 150,
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,45,107,0.12) 0%, rgba(255,45,107,0.04) 40%, transparent 70%)",
          transition: "left 0.08s linear, top 0.08s linear",
          willChange: "left, top",
        }}
      />
      {/* Small bright core */}
      <div
        style={{
          position: "absolute",
          left: pos.x - 40,
          top: pos.y - 40,
          width: 80,
          height: 80,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(245,230,66,0.10) 0%, rgba(255,45,107,0.06) 50%, transparent 70%)",
          transition: "left 0.05s linear, top 0.05s linear",
          willChange: "left, top",
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Bio sentences — each is revealed independently as the user scrolls.
// ---------------------------------------------------------------------------
const SENTENCES = [
  "Ich arbeite an der Schnittstelle zwischen Technologie, Organisation und praktischer Umsetzung von KI.",
  "Als AI Adoption Manager begleite ich Unternehmen dabei, aus Potenzialen konkrete Anwendungen zu machen.",
  "Mich fasziniert, wie schnell sich Technologien verändern – und wie viel möglich wird, wenn man sie konsequent ausprobiert und versteht.",
  "Genau dort fühle ich mich am wohlsten: zwischen Idee, Experiment und funktionierender Lösung.",
];

// ---------------------------------------------------------------------------
// Cyberpunk Parallax Background — Tron-style grid + floating geometry
// ---------------------------------------------------------------------------
function CyberpunkParallax() {
  const containerRef = useRef(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const section = el.closest("section");
    if (!section) return;

    const handleScroll = () => {
      const rect = section.getBoundingClientRect();
      const progress = -rect.top / window.innerHeight;
      setOffset(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const gridY = offset * 40;
  const hexY = offset * -60;
  const circuitY = offset * 25;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {/* Layer 1: Perspective grid (deepest, slowest) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${gridY}px)`,
          willChange: "transform",
        }}
      >
        {/* Horizontal scanlines */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,45,107,0.03) 3px, rgba(255,45,107,0.03) 4px)",
            backgroundSize: "100% 4px",
          }}
        />
        {/* Perspective grid floor fading up from bottom */}
        <svg
          style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "60%" }}
          viewBox="0 0 1000 600"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="gridFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff2d6b" stopOpacity="0" />
              <stop offset="40%" stopColor="#ff2d6b" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#ff2d6b" stopOpacity="0.12" />
            </linearGradient>
          </defs>
          {/* Horizontal grid lines with perspective convergence */}
          {Array.from({ length: 12 }, (_, i) => {
            const y = 100 + i * (500 / 12);
            const opacity = 0.04 + (i / 12) * 0.08;
            return (
              <line
                key={`h${i}`}
                x1="0"
                y1={y}
                x2="1000"
                y2={y}
                stroke="#ff2d6b"
                strokeWidth="0.5"
                opacity={opacity}
              />
            );
          })}
          {/* Vertical lines converging to vanishing point */}
          {Array.from({ length: 16 }, (_, i) => {
            const x = (i / 15) * 1000;
            const topX = 500 + (x - 500) * 0.15;
            return (
              <line
                key={`v${i}`}
                x1={topX}
                y1="100"
                x2={x}
                y2="600"
                stroke="#ff2d6b"
                strokeWidth="0.5"
                opacity={0.05}
              />
            );
          })}
        </svg>
      </div>

      {/* Layer 2: Floating hexagons (mid-depth, medium speed) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${hexY}px)`,
          willChange: "transform",
        }}
      >
        {[
          { x: "8%", y: "15%", size: 80, rot: 15, color: "#ff2d6b", opacity: 0.14, dir: 1 },
          { x: "85%", y: "25%", size: 120, rot: -20, color: "#f5e642", opacity: 0.10, dir: -1 },
          { x: "75%", y: "70%", size: 60, rot: 45, color: "#ff2d6b", opacity: 0.12, dir: 1 },
          { x: "15%", y: "80%", size: 100, rot: -10, color: "#f5e642", opacity: 0.09, dir: -1 },
          { x: "50%", y: "10%", size: 50, rot: 30, color: "#ff2d6b", opacity: 0.10, dir: 1 },
        ].map((hex, i) => {
          const scrollRot = hex.rot + offset * 120 * hex.dir;
          // Color cycles between pink and yellow based on rotation
          const cycle = Math.abs(Math.sin(scrollRot * Math.PI / 180));
          const r = Math.round(255 * (1 - cycle * 0.04) + 245 * cycle * 0.04);
          const g = Math.round(45 * (1 - cycle) + 230 * cycle);
          const b = Math.round(107 * (1 - cycle) + 66 * cycle);
          const dynamicColor = `rgb(${r},${g},${b})`;
          const glowSize = 4 + cycle * 8;
          const dynamicOpacity = hex.opacity + cycle * 0.06;
          return (
            <svg
              key={i}
              style={{
                position: "absolute",
                left: hex.x,
                top: hex.y,
                width: hex.size,
                height: hex.size,
                transform: `rotate(${scrollRot}deg)`,
                opacity: dynamicOpacity,
                willChange: "transform",
              }}
              viewBox="0 0 100 100"
            >
              <polygon
                points="50,3 93,25 93,75 50,97 7,75 7,25"
                fill="none"
                stroke={dynamicColor}
                strokeWidth="1.5"
                filter={`drop-shadow(0 0 ${glowSize}px ${dynamicColor})`}
              />
              <polygon
                points="50,20 77,35 77,65 50,80 23,65 23,35"
                fill="none"
                stroke={dynamicColor}
                strokeWidth="0.8"
                opacity="0.6"
                filter={`drop-shadow(0 0 ${glowSize * 0.6}px ${dynamicColor})`}
              />
            </svg>
          );
        })}
      </div>

      {/* Layer 3: Circuit traces + glowing dots (closest, fastest) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${circuitY}px)`,
          willChange: "transform",
        }}
      >
        <svg
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Diagonal circuit traces */}
          {[
            { d: "M 0 200 L 150 200 L 150 400 L 300 400", color: "#ff2d6b" },
            { d: "M 1000 300 L 850 300 L 850 500 L 700 500", color: "#f5e642" },
            { d: "M 0 700 L 200 700 L 200 550 L 350 550", color: "#ff2d6b" },
            { d: "M 1000 800 L 800 800 L 800 650", color: "#f5e642" },
          ].map((trace, i) => (
            <g key={i}>
              <path
                d={trace.d}
                fill="none"
                stroke={trace.color}
                strokeWidth="0.8"
                opacity="0.07"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Glowing endpoint */}
              <circle
                cx={trace.d.split(" ").slice(-2, -1)[0]}
                cy={trace.d.split(" ").slice(-1)[0]}
                r="3"
                fill={trace.color}
                opacity="0.12"
              >
                <animate
                  attributeName="opacity"
                  values="0.05;0.15;0.05"
                  dur={`${2 + i * 0.7}s`}
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="r"
                  values="2;4;2"
                  dur={`${2 + i * 0.7}s`}
                  repeatCount="indefinite"
                />
              </circle>
            </g>
          ))}

          {/* Scattered glowing dots */}
          {[
            { cx: 120, cy: 150, color: "#ff2d6b" },
            { cx: 880, cy: 200, color: "#f5e642" },
            { cx: 200, cy: 850, color: "#f5e642" },
            { cx: 750, cy: 900, color: "#ff2d6b" },
            { cx: 500, cy: 100, color: "#ff2d6b" },
            { cx: 400, cy: 750, color: "#f5e642" },
            { cx: 900, cy: 600, color: "#ff2d6b" },
            { cx: 60, cy: 500, color: "#f5e642" },
          ].map((dot, i) => (
            <circle key={i} cx={dot.cx} cy={dot.cy} r="1.5" fill={dot.color} opacity="0.1">
              <animate
                attributeName="opacity"
                values="0.04;0.14;0.04"
                dur={`${1.5 + i * 0.5}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}
        </svg>
      </div>

      {/* Vignette overlay to keep center readable */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at center, rgba(10,10,10,0.6) 25%, rgba(10,10,10,0.95) 75%)",
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Data stream column — pure CSS scrolling characters (Matrix-style)
// ---------------------------------------------------------------------------
function DataStream({ side }) {
  const STREAM_CHARS = "01アイウエオカキクケコサシスセソタチツテトナニヌネノ!#%&=+<>{}[]";
  const NUM_COLUMNS = 2;

  const columns = useMemo(() => {
    return Array.from({ length: NUM_COLUMNS }, (_, colIdx) => {
      const chars = Array.from({ length: 40 }, () =>
        STREAM_CHARS[Math.floor(Math.random() * STREAM_CHARS.length)]
      ).join("\n");

      return {
        id: colIdx,
        chars,
        duration: 8 + colIdx * 3,
        delay: colIdx * -2.5,
        opacity: 0.08 + colIdx * 0.04,
      };
    });
  }, []);

  return (
    <div
      className="absolute top-0 bottom-0 flex gap-3 overflow-hidden pointer-events-none select-none"
      style={{
        [side === "left" ? "left" : "right"]: "0",
        width: "48px",
        zIndex: 5,
      }}
      aria-hidden="true"
    >
      {columns.map((col) => (
        <div
          key={col.id}
          className="flex flex-col text-[10px] leading-[1.4] whitespace-pre font-mono"
          style={{
            color: "#ff2d6b",
            opacity: col.opacity,
            animation: `dataStreamScroll ${col.duration}s ${col.delay}s linear infinite`,
            willChange: "transform",
          }}
        >
          {col.chars}
          {"\n"}
          {col.chars}
          {"\n"}
          {col.chars}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Single decrypting sentence
// ---------------------------------------------------------------------------
function DecryptingSentence({ text, index }) {
  const { displayText, ref, isComplete } = useDecryptionEffect(text, 0, 0.4);
  const sentenceRef = useRef(null);
  const isInView = useInView(sentenceRef, { once: false, margin: "0px 0px -100px 0px" });

  const setRefs = (el) => {
    sentenceRef.current = el;
    ref.current = el;
  };

  return (
    <motion.p
      ref={setRefs}
      className="font-mono text-base md:text-lg leading-relaxed"
      style={{ color: "#e0e0e0", minHeight: "1.5em" }}
      initial={{ opacity: 0, x: -8 }}
      animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -8 }}
      transition={{ duration: 0.4, delay: 0.05 * index }}
    >
      {displayText || "\u00A0"}
      {!isComplete && displayText && (
        <span
          className="inline-block w-[2px] h-[1em] ml-[2px] align-middle"
          style={{
            backgroundColor: "#ff2d6b",
            animation: "cursorBlink 0.7s step-end infinite",
            boxShadow: "0 0 6px #ff2d6b",
          }}
        />
      )}
    </motion.p>
  );
}

// ---------------------------------------------------------------------------
// Section separator line
// ---------------------------------------------------------------------------
function SectionSeparator() {
  return (
    <div className="relative w-full h-px overflow-visible" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background: "#ff2d6b",
          boxShadow:
            "0 0 6px #ff2d6b, 0 0 18px rgba(255,45,107,0.5), 0 0 40px rgba(255,45,107,0.2)",
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main About component
// ---------------------------------------------------------------------------
export default function About() {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const isHeadingInView = useInView(headingRef, { once: true, margin: "0px 0px -80px 0px" });

  return (
    <>
      <style>{`
        @keyframes dataStreamScroll {
          0%   { transform: translateY(-66.666%); }
          100% { transform: translateY(0%); }
        }
        @keyframes cursorBlink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        @keyframes scanSweep {
          0%   { top: -2%; opacity: 0; }
          5%   { opacity: 1; }
          90%  { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>

      <section
        ref={sectionRef}
        id="about"
        className="relative flex flex-col justify-center overflow-hidden"
        style={{ backgroundColor: "#0a0a0a", scrollSnapAlign: "start", scrollSnapStop: "always", height: "100vh" }}
      >
        {/* Top separator */}
        <SectionSeparator />

        {/* Cyberpunk parallax background */}
        <CyberpunkParallax />

        {/* Interactive mouse glow */}
        <MouseGlow />

        {/* Data stream decorations */}
        <DataStream side="left" />
        <DataStream side="right" />

        {/* Main content */}
        <div className="relative z-10 max-w-3xl mx-auto w-full px-16 md:px-24 py-24 flex flex-col gap-12">
          <motion.div
            ref={headingRef}
            initial={{ opacity: 0, y: -16 }}
            animate={isHeadingInView ? { opacity: 1, y: 0 } : { opacity: 0, y: -16 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <h2
              className="font-headline text-2xl md:text-3xl lg:text-4xl tracking-widest uppercase"
              style={{
                color: "#ff2d6b",
                textShadow:
                  "0 0 8px #ff2d6b, 0 0 24px rgba(255,45,107,0.6), 0 0 60px rgba(255,45,107,0.25)",
              }}
            >
              {"// ABOUT"}
            </h2>
            <motion.div
              className="mt-3 h-px"
              style={{ backgroundColor: "#ff2d6b", opacity: 0.35 }}
              initial={{ scaleX: 0, originX: 0 }}
              animate={isHeadingInView ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            />
          </motion.div>

          <div className="flex flex-col gap-6">
            {SENTENCES.map((sentence, i) => (
              <DecryptingSentence key={i} text={sentence} index={i} />
            ))}
          </div>

          {/* Corner bracket decorations */}
          <div className="absolute bottom-12 right-16 md:right-24 flex flex-col items-end gap-1" aria-hidden="true">
            <div className="h-px w-16 md:w-24" style={{ backgroundColor: "#ff2d6b", opacity: 0.3 }} />
            <div
              className="w-4 h-4 border-b border-r"
              style={{ borderColor: "#ff2d6b", opacity: 0.3 }}
            />
          </div>
          <div className="absolute top-12 left-16 md:left-24 flex flex-col gap-1" aria-hidden="true">
            <div
              className="w-4 h-4 border-t border-l"
              style={{ borderColor: "#ff2d6b", opacity: 0.3 }}
            />
            <div className="h-px w-16 md:w-24" style={{ backgroundColor: "#ff2d6b", opacity: 0.3 }} />
          </div>
        </div>
      </section>
    </>
  );
}
