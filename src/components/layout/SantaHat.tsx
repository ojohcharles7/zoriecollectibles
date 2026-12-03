/**
 * Decorative Santa cap sized to rest on top of the round white header logo badge.
 */
export function SantaHat({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 90"
      aria-hidden="true"
      focusable="false"
      className={`overflow-visible ${className ?? ""}`}
    >
      <defs>
        <linearGradient id="zc-santa-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e03c31" />
          <stop offset="55%" stopColor="#b8251c" />
          <stop offset="100%" stopColor="#861610" />
        </linearGradient>
        <linearGradient id="zc-santa-fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#f6f1e7" />
          <stop offset="100%" stopColor="#dfd6c7" />
        </linearGradient>
        <radialGradient id="zc-santa-pom" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#f5efe4" />
          <stop offset="100%" stopColor="#d6ccbc" />
        </radialGradient>
        <filter id="zc-santa-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow
            dx="0"
            dy="2.5"
            stdDeviation="2.4"
            floodColor="#2b160c"
            floodOpacity="0.38"
          />
        </filter>
      </defs>

      <g filter="url(#zc-santa-shadow)">
        {/* Cap body */}
        <path
          d="M 28 69
             C 28 36, 48 11, 78 9
             C 100 8, 117 18, 124 34
             C 111 35, 102 42, 99 54
             C 108 58, 114 63, 117 69
             Z"
          fill="url(#zc-santa-red)"
        />

        {/* Soft highlight down the left of the cap */}
        <path
          d="M 38 64 C 39 39, 54 19, 76 16 C 64 23, 53 39, 49 64 Z"
          fill="#ffffff"
          opacity="0.2"
        />

        {/* Curved fur trim that hugs the top rim of the circular logo */}
        <path
          d="M 20 71
             Q 70 61 120 71
             A 8.5 8.5 0 0 1 117 87
             Q 70 77 23 87
             A 8.5 8.5 0 0 1 20 71
             Z"
          fill="url(#zc-santa-fur)"
        />
        <path
          d="M 27 72 Q 70 63 113 72"
          stroke="#ffffff"
          strokeOpacity="0.85"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Pom-pom at the tip */}
        <circle cx="124" cy="35" r="11.5" fill="url(#zc-santa-pom)" />
        <path
          d="M 118 29 C 121 27, 126 27, 129 30"
          stroke="#ffffff"
          strokeOpacity="0.85"
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
}
