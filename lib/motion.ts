"use client";

import { useEffect, type RefObject } from "react";

/**
 * Scroll-linked motion without a library. One shared frame loop eases every
 * registered element toward its scroll position and writes the result to the
 * `--p` custom property (0 to 1); CSS turns it into transforms. The loop stops
 * by itself when everything has settled.
 */
type Kind = "through" | "pin" | "leave";
type Item = { el: HTMLElement; kind: Kind; now: number; written: number };

const items = new Set<Item>();
let frame = 0;
let last = 0;

function target({ el, kind }: Item) {
  const vh = window.innerHeight;
  if (kind === "leave") return clamp(window.scrollY / vh);
  const box = el.getBoundingClientRect();
  if (kind === "pin") return clamp(-box.top / Math.max(1, box.height - vh));
  return clamp((vh - box.top) / (vh + box.height));
}

function clamp(n: number) {
  return Math.min(1, Math.max(0, n));
}

function tick(time: number) {
  const dt = Math.min(64, time - last || 16);
  last = time;
  const ease = 1 - Math.exp(-dt / 90);
  // read every position first, then write, so the browser lays out once
  const goals = [...items].map((item) => [item, target(item)] as const);
  let moving = false;
  for (const [item, goal] of goals) {
    const gap = goal - item.now;
    item.now = Math.abs(gap) < 0.0004 ? goal : item.now + gap * ease;
    if (item.now !== goal) moving = true;
    if (item.now !== item.written) {
      item.el.style.setProperty("--p", item.now.toFixed(4));
      item.written = item.now;
    }
  }
  frame = moving ? requestAnimationFrame(tick) : 0;
}

function wake() {
  if (frame || !items.size) return;
  last = performance.now();
  frame = requestAnimationFrame(tick);
}

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Writes the element's eased scroll progress to `--p`. */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, kind: Kind) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const item: Item = { el, kind, now: 0, written: -1 };
    item.now = target(item);
    items.add(item);
    if (items.size === 1) {
      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("resize", wake);
    }
    wake();
    return () => {
      items.delete(item);
      if (!items.size) {
        window.removeEventListener("scroll", wake);
        window.removeEventListener("resize", wake);
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
  }, [ref, kind]);
}
