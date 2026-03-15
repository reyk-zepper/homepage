"use client";

import { useState, useEffect, useRef, useCallback } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*(){}[]|;:,.<>?/~";

function randomChar() {
  return CHARS[Math.floor(Math.random() * CHARS.length)];
}

/**
 * Decryption reveal effect hook.
 *
 * @param {string} target         - The final string to reveal
 * @param {number} triggerProgress - 0–1 scroll progress at which to start (default 0)
 * @param {number} speed          - Characters revealed per frame tick (default 0.5)
 * @returns {{ displayText: string, ref: React.RefObject, isComplete: boolean }}
 */
export default function useDecryptionEffect(target, triggerProgress = 0, speed = 0.5) {
  const [displayText, setDisplayText] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  const ref = useRef(null);
  const rafRef = useRef(null);
  const hasTriggeredRef = useRef(false);
  const isInViewRef = useRef(false);
  const revealedCountRef = useRef(0); // fractional position of how many chars are "locked in"
  const iterationRef = useRef([]); // per-char iteration counter
  const ITERATIONS_PER_CHAR = 6; // random cycles before locking

  const buildDisplay = useCallback(
    (locked) => {
      // locked is a float — floor(locked) chars are fully revealed
      const lockedInt = Math.floor(locked);
      let result = "";

      for (let i = 0; i < target.length; i++) {
        const ch = target[i];

        if (i < lockedInt) {
          // Fully locked in
          result += ch;
        } else if (i === lockedInt) {
          // Currently cycling
          const iter = iterationRef.current[i] || 0;
          if (iter >= ITERATIONS_PER_CHAR || ch === " ") {
            result += ch;
          } else {
            result += randomChar();
            iterationRef.current[i] = iter + 1;
          }
        } else {
          // Not reached yet — show scrambled chars for visible "pending" effect
          // Only show scrambled for next ~8 chars ahead, rest are blank
          if (i < lockedInt + 8) {
            result += randomChar();
          } else {
            result += " ";
          }
        }
      }

      return result;
    },
    [target]
  );

  const animate = useCallback(() => {
    if (!hasTriggeredRef.current) return;

    const current = revealedCountRef.current;

    if (current >= target.length) {
      setDisplayText(target);
      setIsComplete(true);
      rafRef.current = null;
      return;
    }

    // Advance reveal position
    // Skip spaces instantly
    let next = current + speed;
    while (next < target.length && target[Math.floor(next)] === " ") {
      next = Math.floor(next) + 1;
    }
    revealedCountRef.current = next;

    setDisplayText(buildDisplay(revealedCountRef.current));

    rafRef.current = requestAnimationFrame(animate);
  }, [target, speed, buildDisplay]);

  const trigger = useCallback(() => {
    if (hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;
    revealedCountRef.current = 0;
    iterationRef.current = new Array(target.length).fill(0);
    setIsComplete(false);

    rafRef.current = requestAnimationFrame(animate);
  }, [target, animate]);

  // IntersectionObserver — watch when element enters viewport
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isInViewRef.current = entry.isIntersecting;
          if (entry.isIntersecting && !hasTriggeredRef.current) {
            trigger();
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -80px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [trigger]);

  // Reset when target changes (e.g. component remount)
  useEffect(() => {
    hasTriggeredRef.current = false;
    revealedCountRef.current = 0;
    iterationRef.current = [];
    setDisplayText("");
    setIsComplete(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, [target]);

  return { displayText, ref, isComplete };
}
