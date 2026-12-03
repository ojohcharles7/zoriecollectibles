/**
 * Hand-drawn Christmas florals (poinsettia and holly sprig) used as subtle
 * decorative accents. Rendered as SVG so they stay crisp at any size.
 */

function Poinsettia({ className }: { className?: string }) {
  const bracts = 5;
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false" className={className}>
      <defs>
        <radialGradient id="zc-poinsettia-red" cx="50%" cy="42%" r="72%">
          <stop offset="0%" stopColor="#e04635" />
          <stop offset="60%" stopColor="#c12c22" />
          <stop offset="100%" stopColor="#8f1b15" />
        </radialGradient>
        <linearGradient id="zc-poinsettia-leaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a7a42" />
          <stop offset="100%" stopColor="#2c4a2a" />
        </linearGradient>
      </defs>

      {/* green leaves behind */}
      {Array.from({ length: bracts }).map((_, i) => (
        <path
          key={`leaf-${i}`}
          d="M 60 55 C 71 42 72 21 60 9 C 48 21 49 42 60 55 Z"
          fill="url(#zc-poinsettia-leaf)"
          transform={`rotate(${i * 72 + 36} 60 60)`}
        />
      ))}

      {/* red bracts on top */}
      {Array.from({ length: bracts }).map((_, i) => (
        <path
          key={`bract-${i}`}
          d="M 60 53 C 68 40 69 23 60 14 C 51 23 52 40 60 53 Z"
          fill="url(#zc-poinsettia-red)"
          stroke="#7f1510"
          strokeOpacity="0.35"
          strokeWidth="1"
          transform={`rotate(${i * 72} 60 60)`}
        />
      ))}

      {/* gold centre */}
      <circle cx="60" cy="60" r="8" fill="#d9b95c" stroke="#a27c24" strokeOpacity="0.5" strokeWidth="1" />
      <circle cx="60" cy="60" r="3.2" fill="#f1d98a" />
    </svg>
  );
}

function HollySprig({ className }: { className?: string }) {
  const leaves = [
    { x: 40, y: 52, angle: -32 },
    { x: 40, y: 52, angle: -108 },
    { x: 40, y: 52, angle: -190 },
  ];
  const berries = [
    { x: 34, y: 56 },
    { x: 44, y: 56 },
    { x: 39, y: 60 },
  ];
  return (
    <svg viewBox="0 0 140 90" aria-hidden="true" focusable="false" className={className}>
      <defs>
        <linearGradient id="zc-holly-leaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a7a42" />
          <stop offset="100%" stopColor="#2c4a2a" />
        </linearGradient>
        <radialGradient id="zc-holly-berry" cx="34%" cy="30%" r="78%">
          <stop offset="0%" stopColor="#f06a5e" />
          <stop offset="55%" stopColor="#c12c22" />
          <stop offset="100%" stopColor="#8f1b15" />
        </radialGradient>
      </defs>
      {leaves.map((l, i) => (
        <path
          key={`leaf-${i}`}
          d="M 0 12 C 10 0 13 -16 0 -32 C -13 -16 -10 0 0 12 Z"
          fill="url(#zc-holly-leaf)"
          stroke="#1f3520"
          strokeOpacity="0.3"
          strokeWidth="1"
          transform={`translate(${l.x} ${l.y}) rotate(${l.angle})`}
        />
      ))}
      {berries.map((b, i) => (
        <circle key={`berry-${i}`} cx={b.x} cy={b.y} r="6" fill="url(#zc-holly-berry)" />
      ))}
      {berries.map((b, i) => (
        <circle
          key={`berry-h-${i}`}
          cx={b.x - 1.6}
          cy={b.y - 1.6}
          r="1.4"
          fill="#ffffff"
          fillOpacity="0.7"
        />
      ))}
    </svg>
  );
}

export { Poinsettia, HollySprig };
