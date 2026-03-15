"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";

// ---------------------------------------------------------------------------
// SVG icon paths
// ---------------------------------------------------------------------------

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.303 3.438 9.8 8.207 11.387.6.113.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
      <path d="M23.495 6.205a3.007 3.007 0 0 0-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 0 0 .527 6.205a31.247 31.247 0 0 0-.522 5.805 31.247 31.247 0 0 0 .522 5.783 3.007 3.007 0 0 0 2.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 0 0 2.088-2.088 31.247 31.247 0 0 0 .5-5.783 31.247 31.247 0 0 0-.5-5.805zM9.609 15.601V8.408l6.264 3.602z" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Glitch keyframe style injected once
// ---------------------------------------------------------------------------

const GLITCH_STYLE = `
@keyframes glitch-node {
  0%   { transform: translate(0, 0) scale(1.08); filter: hue-rotate(0deg); }
  10%  { transform: translate(-2px, 1px) scale(1.09); filter: hue-rotate(40deg); }
  20%  { transform: translate(2px, -1px) scale(1.08); filter: hue-rotate(-20deg); }
  30%  { transform: translate(-1px, 2px) scale(1.1); filter: hue-rotate(60deg); }
  40%  { transform: translate(1px, -2px) scale(1.08); filter: hue-rotate(0deg); }
  50%  { transform: translate(0, 0) scale(1.09); filter: hue-rotate(-40deg); }
  60%  { transform: translate(-2px, 0) scale(1.08); filter: hue-rotate(20deg); }
  70%  { transform: translate(2px, 1px) scale(1.09); filter: hue-rotate(0deg); }
  80%  { transform: translate(0, -1px) scale(1.08); filter: hue-rotate(-10deg); }
  90%  { transform: translate(-1px, 0) scale(1.09); filter: hue-rotate(30deg); }
  100% { transform: translate(0, 0) scale(1.08); filter: hue-rotate(0deg); }
}

@keyframes node-pulse {
  0%, 100% {
    box-shadow:
      0 0 8px #ff2d6b,
      0 0 20px rgba(255, 45, 107, 0.4),
      inset 0 0 8px rgba(255, 45, 107, 0.1);
  }
  50% {
    box-shadow:
      0 0 16px #ff2d6b,
      0 0 40px rgba(255, 45, 107, 0.6),
      inset 0 0 16px rgba(255, 45, 107, 0.2);
  }
}

@keyframes node-pulse-hover {
  0%, 100% {
    box-shadow:
      0 0 20px #ff2d6b,
      0 0 50px rgba(255, 45, 107, 0.7),
      0 0 80px rgba(255, 45, 107, 0.3),
      inset 0 0 20px rgba(255, 45, 107, 0.3);
  }
  50% {
    box-shadow:
      0 0 30px #ff2d6b,
      0 0 70px rgba(255, 45, 107, 0.9),
      0 0 100px rgba(255, 45, 107, 0.5),
      inset 0 0 30px rgba(255, 45, 107, 0.4);
  }
}
`;

// ---------------------------------------------------------------------------
// SocialNode
// ---------------------------------------------------------------------------

function SocialNode({ icon, label, href, delay }) {
  const [hovered, setHovered] = useState(false);
  const [glitching, setGlitching] = useState(false);
  const glitchTimeout = useRef(null);

  const handleMouseEnter = () => {
    setHovered(true);
    setGlitching(true);
    if (glitchTimeout.current) clearTimeout(glitchTimeout.current);
    glitchTimeout.current = setTimeout(() => setGlitching(false), 600);
  };

  const handleMouseLeave = () => {
    setHovered(false);
  };

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col items-center gap-3 cursor-pointer select-none no-underline"
      initial={{ opacity: 0, scale: 0.5 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: "backOut" }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Circle node */}
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: "50%",
          border: "2px solid #ff2d6b",
          background: "rgba(10,10,10,0.9)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#ff2d6b",
          position: "relative",
          animation: hovered
            ? "node-pulse-hover 0.8s ease-in-out infinite"
            : "node-pulse 2.5s ease-in-out infinite",
          animationDelay: hovered ? "0s" : `${delay * 0.4}s`,
          transition: "background 0.2s",
          ...(glitching
            ? { animation: "glitch-node 0.6s steps(1) forwards" }
            : {}),
        }}
      >
        {icon}

        {/* Inner scan ring */}
        <motion.div
          style={{
            position: "absolute",
            inset: -6,
            borderRadius: "50%",
            border: "1px solid rgba(255,45,107,0.3)",
          }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: delay * 0.3 }}
        />
      </div>

      {/* Label */}
      <motion.span
        className="font-mono text-xs tracking-widest uppercase"
        style={{
          color: hovered ? "#ff2d6b" : "#888888",
          textShadow: hovered
            ? "0 0 8px #ff2d6b, 0 0 20px rgba(255,45,107,0.5)"
            : "none",
          transition: "color 0.2s, text-shadow 0.2s",
          letterSpacing: "0.15em",
        }}
      >
        {label}
      </motion.span>
    </motion.a>
  );
}

// ---------------------------------------------------------------------------
// Desktop circuit board layout
// ---------------------------------------------------------------------------

const NODES = [
  {
    id: "github",
    x: 80,
    y: 160,
    href: "https://github.com/reyk-zepper",
    label: "reyk-zepper",
    icon: <GitHubIcon />,
    tracePoints: [
      { x: 300, y: 160 },
      { x: 80, y: 160 },
    ],
    delay: 0.2,
    pulseDelay: 0,
  },
  {
    id: "linkedin",
    x: 480,
    y: 60,
    href: "https://www.linkedin.com/in/reyk-zepper-725428239/",
    label: "Reyk Zepper",
    icon: <LinkedInIcon />,
    tracePoints: [
      { x: 300, y: 160 },
      { x: 480, y: 160 },
      { x: 480, y: 60 },
    ],
    delay: 0.5,
    pulseDelay: 0.3,
  },
  {
    id: "youtube",
    x: 480,
    y: 260,
    href: "https://www.youtube.com/@reykzet",
    label: "@reykzet",
    icon: <YouTubeIcon />,
    tracePoints: [
      { x: 300, y: 160 },
      { x: 480, y: 160 },
      { x: 480, y: 260 },
    ],
    delay: 0.8,
    pulseDelay: 0.6,
  },
];

// ---------------------------------------------------------------------------
// CenterHub
// ---------------------------------------------------------------------------

function CenterHub({ isInView }) {
  return (
    <motion.div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: "translate(-50%, -50%)",
        width: 24,
        height: 24,
        borderRadius: "50%",
        background: "#ff2d6b",
        boxShadow:
          "0 0 12px #ff2d6b, 0 0 30px rgba(255,45,107,0.6), 0 0 60px rgba(255,45,107,0.3)",
        zIndex: 10,
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={isInView ? { scale: 1, opacity: 1 } : {}}
      transition={{ duration: 0.4, delay: 0.1, ease: "backOut" }}
    >
      {[1.8, 2.8].map((scale, i) => (
        <motion.div
          key={i}
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: "1px solid rgba(255,45,107,0.5)",
          }}
          animate={{
            scale: [1, scale, 1],
            opacity: [0.6, 0, 0.6],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.5,
          }}
        />
      ))}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Desktop circuit board
// ---------------------------------------------------------------------------

function DesktopCircuitBoard() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  const SVG_W = 600;
  const SVG_H = 320;

  return (
    <div
      ref={ref}
      className="hidden md:block relative mx-auto"
      style={{ width: SVG_W, height: SVG_H }}
    >
      <svg
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          overflow: "visible",
          pointerEvents: "none",
        }}
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {NODES.map((node) => {
            const fId = `glow-${node.id}`;
            return (
              <filter key={fId} id={fId} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            );
          })}
          {NODES.map((node) => {
            const fId = `glow-dot-${node.id}`;
            return (
              <filter key={fId} id={fId} x="-200%" y="-200%" width="500%" height="500%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            );
          })}
        </defs>

        {NODES.map((node) => {
          const pathD = node.tracePoints
            .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
            .join(" ");

          const traceDuration = 0.9;
          const pulseDuration = traceDuration + 1.8;
          const pulseBegin = node.delay + node.pulseDelay + traceDuration * 0.8;

          return (
            <g key={node.id}>
              <path d={pathD} fill="none" stroke="#ff2d6b" strokeWidth={2} strokeOpacity={0.12} strokeLinecap="round" strokeLinejoin="round" />
              <motion.path
                d={pathD}
                fill="none"
                stroke="#ff2d6b"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={`url(#glow-${node.id})`}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={isInView ? { pathLength: 1, opacity: 1 } : {}}
                transition={{
                  pathLength: { duration: traceDuration, delay: node.delay, ease: "easeInOut" },
                  opacity: { duration: 0.1, delay: node.delay },
                }}
              />
              {node.tracePoints.length > 2 &&
                node.tracePoints.slice(1, -1).map((pt, ji) => (
                  <motion.circle
                    key={ji}
                    cx={pt.x}
                    cy={pt.y}
                    r={3}
                    fill="#ff2d6b"
                    filter={`url(#glow-${node.id})`}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={isInView ? { opacity: 1, scale: 1 } : {}}
                    transition={{ delay: node.delay + 0.4, duration: 0.3 }}
                  />
                ))}
              <circle r={4} fill="#ff2d6b" filter={`url(#glow-dot-${node.id})`}>
                <animateMotion dur={`${pulseDuration}s`} begin={`${pulseBegin.toFixed(2)}s`} repeatCount="indefinite" path={pathD} />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.88;1" dur={`${pulseDuration}s`} begin={`${pulseBegin.toFixed(2)}s`} repeatCount="indefinite" />
              </circle>
            </g>
          );
        })}
      </svg>

      <CenterHub isInView={isInView} />

      {NODES.map((node) => (
        <div
          key={node.id}
          style={{
            position: "absolute",
            left: node.x,
            top: node.y,
            transform: "translate(-50%, -50%)",
          }}
        >
          <SocialNode icon={node.icon} label={node.label} href={node.href} delay={node.delay + 0.3} />
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mobile
// ---------------------------------------------------------------------------

function MobileCircuitBoard() {
  return (
    <div className="flex md:hidden flex-col items-center gap-12 w-full">
      <div className="relative flex flex-col items-center gap-10 w-full">
        <svg
          style={{
            position: "absolute",
            left: "50%",
            top: 0,
            transform: "translateX(-50%)",
            width: 2,
            height: "100%",
            overflow: "visible",
            pointerEvents: "none",
            zIndex: 0,
          }}
          viewBox="0 0 2 1000"
          preserveAspectRatio="none"
        >
          <defs>
            <filter id="glow-mobile-line" x="-500%" y="-50%" width="1100%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <line x1="1" y1="0" x2="1" y2="1000" stroke="#ff2d6b" strokeWidth={2} strokeOpacity={0.15} filter="url(#glow-mobile-line)" />
          <motion.line
            x1="1" y1="0" x2="1" y2="1000"
            stroke="#ff2d6b" strokeWidth={2}
            filter="url(#glow-mobile-line)"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
          />
        </svg>

        {NODES.map((node, i) => (
          <div key={node.id} style={{ position: "relative", zIndex: 1 }}>
            <SocialNode icon={node.icon} label={node.label} href={node.href} delay={i * 0.25} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main SocialLinks section
// ---------------------------------------------------------------------------

export default function SocialLinks() {
  const currentYear = new Date().getFullYear();

  return (
    <>
      <style>{GLITCH_STYLE}</style>

      <section
        id="connect"
        className="relative flex flex-col items-center justify-between"
        style={{
          height: "100vh",
          background: "#0a0a0a",
          paddingTop: "6rem",
          paddingBottom: "3rem",
          overflow: "hidden",
          scrollSnapAlign: "start",
          scrollSnapStop: "always",
        }}
      >
        {/* Subtle grid background */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,45,107,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,45,107,0.03) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            pointerEvents: "none",
          }}
        />

        {/* Heading */}
        <motion.div
          className="text-center mb-12 relative z-10"
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <p className="font-mono text-xs tracking-widest mb-3" style={{ color: "#888888" }}>
            04 / NETWORK_NODE
          </p>
          <h2
            className="font-headline text-4xl md:text-5xl font-bold tracking-widest uppercase"
            style={{
              color: "#ff2d6b",
              textShadow: "0 0 10px #ff2d6b, 0 0 40px rgba(255,45,107,0.5), 0 0 80px rgba(255,45,107,0.2)",
            }}
          >
            {"// CONNECT"}
          </h2>
          <motion.div
            style={{
              height: 1,
              background: "linear-gradient(90deg, transparent, #ff2d6b, transparent)",
              marginTop: "1rem",
              boxShadow: "0 0 8px #ff2d6b",
            }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
          />
        </motion.div>

        {/* Circuit board */}
        <div className="relative z-10 w-full flex justify-center px-4">
          <DesktopCircuitBoard />
          <MobileCircuitBoard />
        </div>

        {/* Corner decorations */}
        {["top-4 left-4", "top-4 right-4", "bottom-4 left-4", "bottom-4 right-4"].map(
          (pos, i) => (
            <div
              key={i}
              aria-hidden
              className={`absolute ${pos} w-6 h-6`}
              style={{
                borderTop: i < 2 ? "1px solid rgba(255,45,107,0.4)" : "none",
                borderBottom: i >= 2 ? "1px solid rgba(255,45,107,0.4)" : "none",
                borderLeft: i % 2 === 0 ? "1px solid rgba(255,45,107,0.4)" : "none",
                borderRight: i % 2 === 1 ? "1px solid rgba(255,45,107,0.4)" : "none",
              }}
            />
          )
        )}

        {/* Footer */}
        <motion.footer
          className="relative z-10 mt-16 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          <div
            style={{
              width: 200,
              height: 1,
              background: "linear-gradient(90deg, transparent, rgba(255,45,107,0.4), transparent)",
              margin: "0 auto 1.5rem",
            }}
          />
          <div
            className="font-headline text-sm tracking-[0.3em] uppercase"
            style={{
              color: "#ff2d6b",
              textShadow: "0 0 8px rgba(255,45,107,0.6), 0 0 20px rgba(255,45,107,0.3)",
            }}
          >
            zepper.me
          </div>
          <div className="font-mono text-xs mt-2" style={{ color: "#444444" }}>
            &copy; {currentYear} — All systems operational
          </div>
        </motion.footer>
      </section>
    </>
  );
}
