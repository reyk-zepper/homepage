"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";

/**
 * CircuitTrace — animated SVG PCB-style trace with optional energy pulse dot.
 *
 * Props:
 *   points    — array of {x, y} waypoints (minimum 2: start + end).
 *               The trace follows each segment in order (right-angle routing).
 *   delay     — Framer Motion animation delay in seconds (default 0)
 *   duration  — draw animation duration in seconds (default 1.2)
 *   color     — stroke color (default #ff2d6b)
 *   pulse     — show a traveling dot (default true)
 *   pulseDelay — CSS animation delay for the pulse dot in seconds (default 0)
 */
export default function CircuitTrace({
  points = [],
  delay = 0,
  duration = 1.2,
  color = "#ff2d6b",
  pulse = true,
  pulseDelay = 0,
  width = 2,
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  // Build the SVG path string from the waypoints array.
  // Each segment is either horizontal or vertical (right-angle PCB style).
  const pathD = points
    .map((pt, i) => (i === 0 ? `M ${pt.x} ${pt.y}` : `L ${pt.x} ${pt.y}`))
    .join(" ");

  // Compute total path length client-side so the dash animation is accurate.
  const [pathLength, setPathLength] = useState(2000);
  const pathRef = useRef(null);

  useEffect(() => {
    if (pathRef.current) {
      const len = pathRef.current.getTotalLength();
      setPathLength(len > 0 ? len : 2000);
    }
  }, [pathD]);

  if (points.length < 2) return null;

  // Build bounding box for the SVG viewport.
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);
  // Padding so glow doesn't clip.
  const pad = 20;
  const vbX = minX - pad;
  const vbY = minY - pad;
  const vbW = maxX - minX + pad * 2;
  const vbH = maxY - minY + pad * 2;

  const filterId = `glow-trace-${delay}-${pulseDelay}`.replace(/\./g, "");
  const pulseId = `pulse-${filterId}`;

  // Pulse animation duration (how long it takes the dot to travel the full path).
  const pulseDuration = (duration + 1.5).toFixed(2);

  return (
    <svg
      ref={ref}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        overflow: "visible",
        pointerEvents: "none",
      }}
      viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
      preserveAspectRatio="none"
    >
      <defs>
        <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        {pulse && (
          <filter
            id={`${filterId}-dot`}
            x="-200%"
            y="-200%"
            width="500%"
            height="500%"
          >
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        )}
      </defs>

      {/* Dim base trace (always visible, subtle) */}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeOpacity={0.15}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Animated glowing trace */}
      <motion.path
        ref={pathRef}
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#${filterId})`}
        initial={{
          strokeDasharray: pathLength,
          strokeDashoffset: pathLength,
          opacity: 0,
        }}
        animate={
          isInView
            ? {
                strokeDashoffset: 0,
                opacity: 1,
              }
            : {}
        }
        transition={{
          strokeDashoffset: {
            duration,
            delay,
            ease: "easeInOut",
          },
          opacity: {
            duration: 0.1,
            delay,
          },
        }}
      />

      {/* Energy pulse dot traveling along the path */}
      {pulse && (
        <circle r="4" fill={color} filter={`url(#${filterId}-dot)`}>
          <animateMotion
            dur={`${pulseDuration}s`}
            begin={`${(delay + pulseDelay + duration * 0.8).toFixed(2)}s`}
            repeatCount="indefinite"
            path={pathD}
          />
          <animate
            attributeName="opacity"
            values="0;1;1;0"
            keyTimes="0;0.05;0.9;1"
            dur={`${pulseDuration}s`}
            begin={`${(delay + pulseDelay + duration * 0.8).toFixed(2)}s`}
            repeatCount="indefinite"
          />
        </circle>
      )}
    </svg>
  );
}
