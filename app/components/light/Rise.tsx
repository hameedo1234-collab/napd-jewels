"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/** Plays its entrance once, when it scrolls into view. Styles: light.css. */
export default function Rise({ children, className = "", delay = 0, as = "rise" }: {
  children: ReactNode;
  className?: string;
  /** milliseconds */
  delay?: number;
  as?: "rise" | "unveil" | "words";
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.classList.add("is-in");
      io.disconnect();
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`lx-${as} ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties}>{children}</div>;
}

/** Splits a line into words (never letters, so Arabic stays joined). */
export function Words({ text }: { text: string }) {
  return <>{text.split(" ").map((word, i) => (
    <span key={i}>{i > 0 && " "}<span className="lx-word"><span style={{ "--i": i } as CSSProperties}>{word}</span></span></span>
  ))}</>;
}
