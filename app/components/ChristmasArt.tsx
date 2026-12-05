/* Line-drawn Christmas pieces for the home page, in red, white and black.
   All decorative: hidden from screen readers. */

const BAUBLES = [
  { x: 20, len: 38, r: 11, fill: "#b3121f" },
  { x: 78, len: 62, r: 8, fill: "#f6f3f0" },
  { x: 150, len: 26, r: 13, fill: "#0e0c0c" },
  { x: 222, len: 54, r: 9, fill: "#b3121f" },
  { x: 280, len: 32, r: 8, fill: "#f6f3f0" },
];

/** Baubles hanging on silver threads from the top edge, swaying slowly. */
export function HangingBaubles({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 96" aria-hidden="true" focusable="false">
      {BAUBLES.map((b, i) => (
        <g key={i} className="xm-sway" style={{ transformOrigin: `${b.x}px 0px`, animationDelay: `${i * -1.3}s` }}>
          <line x1={b.x} y1="0" x2={b.x} y2={b.len} stroke="#cfcfcf" strokeWidth="0.8" />
          <rect x={b.x - 3.5} y={b.len - 1} width="7" height="5" rx="1" fill="#c8c8c8" />
          <circle cx={b.x} cy={b.len + 4 + b.r} r={b.r} fill={b.fill} stroke="#d9d9d9" strokeWidth="0.8" />
          <path
            d={`M${b.x - b.r} ${b.len + 4 + b.r}h${b.r * 2}`}
            stroke={b.fill === "#f6f3f0" ? "#b3121f" : "#f6f3f0"}
            strokeWidth="1"
            strokeDasharray="1.5 2.5"
            opacity="0.9"
          />
          <ellipse cx={b.x - b.r * 0.35} cy={b.len + 4 + b.r * 0.6} rx={b.r * 0.22} ry={b.r * 0.32} fill="#fff" opacity="0.55" />
        </g>
      ))}
    </svg>
  );
}

const TREE_BALLS: [number, number, string][] = [
  [100, 62, "#b3121f"], [86, 88, "#ffffff"], [118, 96, "#b3121f"], [74, 122, "#b3121f"],
  [104, 128, "#ffffff"], [130, 134, "#b3121f"], [62, 160, "#ffffff"], [92, 164, "#b3121f"],
  [124, 168, "#ffffff"], [146, 176, "#b3121f"], [52, 196, "#b3121f"], [80, 204, "#ffffff"],
  [112, 206, "#b3121f"], [140, 210, "#ffffff"], [160, 214, "#b3121f"],
];

/** A tall, detailed Christmas tree: tiers, a looping pearl garland, baubles and a star. */
export function ChristmasTree({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 260" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="xm-tier" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1d1919" />
          <stop offset="1" stopColor="#0b0909" />
        </linearGradient>
      </defs>
      {/* tiers */}
      <path d="M100 28 L132 82 L114 80 L150 134 L128 132 L170 194 L146 192 L184 228 L16 228 L54 192 L30 194 L72 132 L50 134 L86 80 L68 82 Z" fill="url(#xm-tier)" stroke="#e9e4e0" strokeWidth="1.1" strokeLinejoin="round" />
      {/* inner needle lines */}
      <path d="M100 40 V224 M100 70 l-14 14 M100 70 l14 14 M100 116 l-24 22 M100 116 l24 22 M100 170 l-36 30 M100 170 l36 30" stroke="#e9e4e0" strokeWidth="0.5" opacity="0.35" fill="none" />
      {/* pearl garlands */}
      <path d="M78 92 Q102 108 124 92 M62 144 Q100 166 140 144 M44 202 Q100 230 160 202" stroke="#f4f1ee" strokeWidth="1.6" strokeDasharray="0.1 5" strokeLinecap="round" fill="none" />
      <path d="M70 116 Q104 132 132 114 M54 174 Q100 196 152 172" stroke="#b3121f" strokeWidth="1.2" fill="none" opacity="0.9" />
      {TREE_BALLS.map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={i % 3 === 0 ? 5 : 4} fill={c} stroke="#d9d9d9" strokeWidth="0.6" />
          <circle cx={x - 1.3} cy={y - 1.4} r="1.1" fill="#fff" opacity="0.7" />
        </g>
      ))}
      {/* star */}
      <g className="xm-twinkle" style={{ transformOrigin: "100px 22px" }}>
        <path d="M100 6 L104 18 L117 18 L106.5 25.5 L110.5 38 L100 30.5 L89.5 38 L93.5 25.5 L83 18 L96 18 Z" fill="#f6f3f0" stroke="#b3121f" strokeWidth="1" />
      </g>
      {/* trunk and gift boxes */}
      <rect x="92" y="228" width="16" height="14" fill="#2a2222" />
      <rect x="54" y="232" width="30" height="22" fill="#b3121f" />
      <path d="M69 232 v22 M54 243 h30" stroke="#f6f3f0" strokeWidth="2" />
      <path d="M69 232 q-8 -9 -12 -2 q6 3 12 2 q8 -9 12 -2 q-6 3 -12 2" fill="none" stroke="#f6f3f0" strokeWidth="1.4" />
      <rect x="116" y="236" width="34" height="18" fill="#f6f3f0" />
      <path d="M133 236 v18 M116 245 h34" stroke="#b3121f" strokeWidth="2" />
      <rect x="150" y="240" width="20" height="14" fill="#0e0c0c" stroke="#e9e4e0" strokeWidth="0.8" />
      <path d="M160 240 v14" stroke="#b3121f" strokeWidth="1.6" />
    </svg>
  );
}

/** A six-armed snowflake. */
export function Snowflake({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M12 5l-2-2M12 5l2-2M12 19l-2 2M12 19l2 2M5.5 8.5L3 8M5.5 8.5L5 6M18.5 15.5l2.5.5M18.5 15.5l.5 2.5M5.5 15.5L3 16M5.5 15.5L5 18M18.5 8.5L21 8M18.5 8.5L19 6" />
    </svg>
  );
}

/** A round seal with text running around it ("Christmas sale"), slowly turning. */
export function SaleSeal({ ar, className = "" }: { ar: boolean; className?: string }) {
  const text = ar ? "خصومات الكريسماس · عيد ميلاد مجيد · " : "CHRISTMAS SALE · MERRY CHRISTMAS · ";
  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 120 120" className="xm-seal-ring">
        <defs>
          <path id="xm-seal-path" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" />
        </defs>
        <circle cx="60" cy="60" r="58" fill="#b3121f" />
        <circle cx="60" cy="60" r="54" fill="none" stroke="#f6f3f0" strokeWidth="0.8" />
        <circle cx="60" cy="60" r="34" fill="none" stroke="#f6f3f0" strokeWidth="0.8" />
        <text fill="#f6f3f0" fontSize={ar ? 10.5 : 9.5} letterSpacing={ar ? 0 : 2.2} fontFamily="inherit">
          <textPath href="#xm-seal-path">{text}</textPath>
        </text>
      </svg>
      <Snowflake className="xm-seal-flake" />
    </span>
  );
}
