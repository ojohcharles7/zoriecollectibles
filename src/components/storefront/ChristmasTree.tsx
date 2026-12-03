/**
 * Hand-drawn Christmas tree decorated with golden bells, baubles and a
 * starlit crown — rendered as a self-contained SVG so it stays crisp and its
 * subtle animations (star twinkle, bell swing) don't depend on global CSS.
 */

function Bell({
  x,
  y,
  scale = 1,
  delay = "0s",
}: {
  x: number;
  y: number;
  scale?: number;
  delay?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <line x1="0" y1="-17" x2="0" y2="-9" stroke="#e0c06a" strokeWidth="1.6" strokeLinecap="round" />
      <g className="zc-xt-bell" style={{ animationDelay: delay }}>
        <path
          d="M -7 -7 C -7 -16, 7 -16, 7 -7 L 7 0 C 10.5 3, 10.5 9, 6 11 L -6 11 C -10.5 9, -10.5 3, -7 0 Z"
          fill="url(#zc-tree-gold)"
          stroke="#9c7721"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />
        <circle cx="0" cy="13.6" r="2.7" fill="#e0c06a" stroke="#9c7721" strokeOpacity="0.6" strokeWidth="0.7" />
        <circle cx="0" cy="-8.5" r="2.2" fill="#e0c06a" />
        <path d="M -4 -12 C -1 -14.5, 2 -14.5, 4 -12" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.75" />
      </g>
    </g>
  );
}

export function ChristmasTree({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 240"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <style>{`
        .zc-xt-star {
          animation: zc-xt-twinkle 2.6s ease-in-out infinite;
          transform-box: fill-box;
          transform-origin: 50% 50%;
        }
        @keyframes zc-xt-twinkle {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }
        .zc-xt-bell {
          animation: zc-xt-swing 2.8s ease-in-out infinite;
          transform-box: fill-box;
          transform-origin: 50% 0%;
        }
        @keyframes zc-xt-swing {
          0%, 100% { transform: rotate(0deg); }
          20% { transform: rotate(11deg); }
          55% { transform: rotate(-11deg); }
          80% { transform: rotate(6deg); }
        }
      `}</style>
      <defs>
        <linearGradient id="zc-tree-green" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4f9156" />
          <stop offset="55%" stopColor="#2f5e3a" />
          <stop offset="100%" stopColor="#1c4128" />
        </linearGradient>
        <linearGradient id="zc-tree-trunk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8a5a33" />
          <stop offset="100%" stopColor="#533818" />
        </linearGradient>
        <radialGradient id="zc-tree-gold" cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#f7e7b0" />
          <stop offset="52%" stopColor="#d8bc72" />
          <stop offset="100%" stopColor="#b8912f" />
        </radialGradient>
        <radialGradient id="zc-tree-red" cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#f67b6b" />
          <stop offset="52%" stopColor="#c12c22" />
          <stop offset="100%" stopColor="#8f1b15" />
        </radialGradient>
        <radialGradient id="zc-tree-star" cx="40%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#fff6d6" />
          <stop offset="50%" stopColor="#ecd178" />
          <stop offset="100%" stopColor="#c79b34" />
        </radialGradient>
        <filter id="zc-tree-glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* Ambient glow so the tree pops on dark backgrounds */}
      <circle cx="100" cy="130" r="84" fill="#d8bc72" opacity="0.16" filter="url(#zc-tree-glow)" />

      {/* Snow mound */}
      <ellipse cx="100" cy="184" rx="52" ry="11" fill="#f4f1e9" opacity="0.92" />

      {/* Trunk */}
      <path d="M86 148 h28 v30 a6 6 0 0 1 -6 6 h-16 a6 6 0 0 1 -6 -6 z" fill="url(#zc-tree-trunk)" />

      {/* Tiers */}
      <path
        d="M100 66 L24 152 C 36 158, 61 158, 74 152 C 87 160, 113 160, 126 152 C 139 158, 164 158, 176 152 Z"
        fill="url(#zc-tree-green)"
        stroke="#16301e"
        strokeOpacity="0.25"
        strokeWidth="1"
      />
      <path
        d="M100 40 L40 116 C 50 121, 70 121, 82 116 C 93 123, 107 123, 118 116 C 130 121, 150 121, 160 116 Z"
        fill="url(#zc-tree-green)"
        stroke="#16301e"
        strokeOpacity="0.2"
        strokeWidth="1"
      />
      <path
        d="M100 18 L58 82 C 66 88, 134 88, 142 82 Z"
        fill="url(#zc-tree-green)"
        stroke="#16301e"
        strokeOpacity="0.2"
        strokeWidth="1"
      />

      {/* Snow frosting along each bough */}
      <g fill="#ffffff" opacity="0.95">
        {[34, 60, 86, 114, 140, 166].map((x, i) => (
          <circle key={`s1-${i}`} cx={x} cy={152} r={12.5} />
        ))}
        {[52, 74, 100, 126, 148].map((x, i) => (
          <circle key={`s2-${i}`} cx={x} cy={116} r={9.5} />
        ))}
        {[74, 100, 126].map((x, i) => (
          <circle key={`s3-${i}`} cx={x} cy={82} r={7} />
        ))}
        {[0, 1].map((s) =>
          [0, 1, 2].map((i) => (
            <circle
              key={`edge-${s}-${i}`}
              cx={s === 0 ? 40 + i * 18 : 160 - i * 18}
              cy={132 - i * 22}
              r={4}
              fill="#eef3ec"
              opacity="0.85"
            />
          )),
        )}
      </g>

      {/* Star on top */}
      <g className="zc-xt-star">
        <circle cx="100" cy="12" r="17" fill="#ecd178" opacity="0.35" filter="url(#zc-tree-glow)" />
        <polygon
          points="100,1 102.7,8.28 110.46,8.6 104.37,13.42 106.47,20.9 97.3,15.72 89.54,15.4 95.63,10.58 93.53,3.1 100,7.4"
          fill="url(#zc-tree-star)"
          stroke="#9c7721"
          strokeOpacity="0.5"
          strokeWidth="0.8"
        />
      </g>

      {/* Baubles */}
      <g>
        <circle cx="66" cy="128" r="6.5" fill="url(#zc-tree-gold)" stroke="#9c7721" strokeOpacity="0.45" strokeWidth="0.8" />
        <circle cx="134" cy="128" r="6.5" fill="url(#zc-tree-red)" stroke="#7f1510" strokeOpacity="0.4" strokeWidth="0.8" />
        <circle cx="80" cy="102" r="6.5" fill="url(#zc-tree-red)" stroke="#7f1510" strokeOpacity="0.4" strokeWidth="0.8" />
        <circle cx="120" cy="102" r="6.5" fill="url(#zc-tree-gold)" stroke="#9c7721" strokeOpacity="0.45" strokeWidth="0.8" />
        <circle cx="100" cy="58" r="6" fill="url(#zc-tree-gold)" stroke="#9c7721" strokeOpacity="0.45" strokeWidth="0.8" />
        <circle cx="100" cy="132" r="6" fill="url(#zc-tree-red)" stroke="#7f1510" strokeOpacity="0.4" strokeWidth="0.8" />
        {[
          [66, 128],
          [134, 128],
          [80, 102],
          [120, 102],
          [100, 58],
          [100, 132],
        ].map(([x, y], i) => (
          <circle key={`bhl-${i}`} cx={x - 2} cy={y - 2.4} r={1.4} fill="#ffffff" fillOpacity="0.8" />
        ))}
      </g>

      {/* Golden bells */}
      <Bell x={50} y={146} delay="0s" />
      <Bell x={148} y={146} delay="0.9s" />
      <Bell x={100} y={138} scale={0.82} delay="0.45s" />
    </svg>
  );
}
