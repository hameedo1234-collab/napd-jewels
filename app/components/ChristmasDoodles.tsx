/**
 * Faint hand-drawn Christmas line art (trees, gifts, snowflakes, stockings,
 * sprigs, stars) as a repeating pattern, drawn in currentColor.
 */
export default function ChristmasDoodles({ className = "", id = "xv-doodles" }: { className?: string; id?: string }) {
  return (
    <svg className={className} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id={id} width="168" height="150" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
            {/* tree */}
            <path d="M22 10 L13 24 h5 L10 36 h7 L8 48 h28 L27 36 h7 L26 24 h5 Z M22 48 v5" />
            <path d="M18 30 l2 1 M26 40 l2 -1 M16 42 l2 1" />
            {/* gift */}
            <path d="M74 30 h26 v20 h-26 Z M72 24 h30 v6 h-30 Z M87 24 v26" />
            <path d="M87 24 c-4 -7 -12 -6 -9 -1 c2 3 9 1 9 1 c0 0 7 2 9 -1 c3 -5 -5 -6 -9 1" />
            {/* snowflake */}
            <g transform="translate(140 30)">
              <path d="M0 -12 v24 M-10.4 -6 l20.8 12 M-10.4 6 l20.8 -12" />
              <path d="M-3 -9 l3 3 l3 -3 M-3 9 l3 -3 l3 3 M-10 -1 l4 -2 l-1 -4 M10 1 l-4 2 l1 4 M10 -1 l-4 -2 l1 -4 M-10 1 l4 2 l-1 4" />
            </g>
            {/* stocking */}
            <path d="M46 86 h12 v18 c0 5 2 7 -2 11 l-6 5 c-4 3 -10 1 -10 -4 c0 -3 2 -5 6 -7 V86 Z M45 86 h14 v5 h-14 Z" />
            {/* sprig */}
            <path d="M104 120 C106 106 112 96 122 88 M108 108 c-6 -2 -9 -6 -9 -10 M111 101 c5 0 9 -3 10 -7 M114 96 c-5 -3 -6 -7 -5 -10 M116 113 c5 -1 9 -4 10 -8" />
            <circle cx="122" cy="88" r="1.6" />
            {/* small tree */}
            <path d="M150 92 L143 104 h4 L141 114 h18 L153 104 h4 Z M150 114 v4" />
            {/* star + dots */}
            <path d="M14 104 l2 5 l5 0 l-4 3 l2 5 l-5 -3 l-5 3 l2 -5 l-4 -3 l5 0 Z" />
            <path d="M120 60 v6 M117 63 h6" />
            <circle cx="60" cy="10" r="1.2" />
            <circle cx="160" cy="138" r="1.2" />
            <circle cx="78" cy="140" r="1.2" />
            <path d="M84 104 v5 M81.5 106.5 h5" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
