"use client";

import { useState, useEffect, useRef } from "react";

/**
 * Tracks scroll progress of a DOM element through the viewport.
 *
 * @param {React.RefObject} elementRef - ref attached to the element to track
 * @returns {number} progress value 0–1
 *   0 = element bottom just entered viewport (coming from below)
 *   1 = element top is at the top of the viewport (about to leave)
 */
export default function useScrollProgress(elementRef) {
  const [progress, setProgress] = useState(0);
  const isVisibleRef = useRef(false);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;

    function calculate() {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;

      // Total travel distance: from bottom of viewport to top of viewport
      // rect.bottom goes from vh (just entering) down to 0 (top of element at top)
      // We measure from when the element top enters the bottom of the viewport
      // to when the element top reaches the top of the viewport.
      const elementHeight = rect.height;
      const totalTravel = vh + elementHeight;

      // Distance from bottom of viewport to current top of element
      // When element bottom is at viewport bottom: rect.bottom === vh → start
      // When element top is at viewport top: rect.top === 0 → we're partway through
      const scrolled = vh - rect.top;

      const raw = scrolled / totalTravel;
      const clamped = Math.min(1, Math.max(0, raw));
      setProgress(clamped);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisibleRef.current = entry.isIntersecting;
        });
        if (isVisibleRef.current) calculate();
      },
      { threshold: Array.from({ length: 101 }, (_, i) => i / 100) }
    );

    observer.observe(el);

    function onScroll() {
      if (isVisibleRef.current) calculate();
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    calculate();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [elementRef]);

  return progress;
}
