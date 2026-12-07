/* Small Christmas marks, decorative and hidden from screen readers. */

/** A six-armed snowflake. */
export function Snowflake({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M12 5l-2-2M12 5l2-2M12 19l-2 2M12 19l2 2M5.5 8.5L3 8M5.5 8.5L5 6M18.5 15.5l2.5.5M18.5 15.5l.5 2.5M5.5 15.5L3 16M5.5 15.5L5 18M18.5 8.5L21 8M18.5 8.5L19 6" />
    </svg>
  );
}

