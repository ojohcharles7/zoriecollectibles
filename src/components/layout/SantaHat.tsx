/**
 * Decorative Santa cap drawn in the same 277x197 coordinate space as the logo,
 * so it can be layered over the header mark and scale with it at any size.
 * The hat is enlarged with a scale transform and may spill slightly above the
 * logo box, so the SVG opts out of default viewport clipping (overflow-visible).
 */
export function SantaHat({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 277 197"
      aria-hidden="true"
      focusable="false"
      className={`overflow-visible ${className ?? ""}`}
    >
      <defs>
        <linearGradient id="zc-santa-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c9382f" />
          <stop offset="55%" stopColor="#a8251d" />
          <stop offset="100%" stopColor="#7f1813" />
        </linearGradient>
        <linearGradient id="zc-santa-fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffdf8" />
          <stop offset="55%" stopColor="#f4eee1" />
          <stop offset="100%" stopColor="#ddd3c2" />
        </linearGradient>
        <radialGradient id="zc-santa-pom" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="62%" stopColor="#f3ecdd" />
          <stop offset="100%" stopColor="#d3c8b6" />
        </radialGradient>
        <filter id="zc-santa-shadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow
            dx="1"
            dy="3.5"
            stdDeviation="3.2"
            floodColor="#3b2418"
            floodOpacity="0.35"
          />
        </filter>
      </defs>

      <g transform="translate(144 77) scale(1.5) translate(-144 -77)">
        <g transform="translate(0 3) rotate(-14 144 62)" filter="url(#zc-santa-shadow)">
          {/* Cap body */}
          <path
            d="M 94 60
               C 92 28, 112 4, 142 1
               C 164 -1, 182 8, 190 22
               C 178 24, 170 32, 168 44
               C 180 48, 190 54, 196 60
               Z"
            fill="url(#zc-santa-red)"
          />

          {/* Soft highlight down the left of the cap */}
          <path
            d="M 103 56 C 103 31, 118 12, 140 8 C 129 15, 118 31, 114 56 Z"
            fill="#ffffff"
            opacity="0.16"
          />

          {/* Fur trim */}
          <rect
            x="86"
            y="57"
            width="116"
            height="17"
            rx="8.5"
            fill="url(#zc-santa-fur)"
          />
          <path
            d="M 92 61.5 H 196"
            stroke="#ffffff"
            strokeOpacity="0.7"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M 94 70.5 H 194"
            stroke="#c9beaa"
            strokeOpacity="0.55"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Pom-pom at the tip */}
          <circle cx="190" cy="22" r="11.5" fill="url(#zc-santa-pom)" />
          <path
            d="M 184 16.5 C 187 14.5, 192 14.5, 195 17"
            stroke="#ffffff"
            strokeOpacity="0.75"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      </g>
    </svg>
  );
}
