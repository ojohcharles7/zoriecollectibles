/**
 * Hand-drawn Christmas florals (a layered poinsettia and a holly sprig) used
 * as decorative accents. Rendered as SVG so they stay crisp at any size.
 */

function Poinsettia({ className }: { className?: string }) {
  const bracts = 5;
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" focusable="false" className={className}>
      <defs>
        <linearGradient id="zc-poinsettia-leaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a7a42" />
          <stop offset="100%" stopColor="#234024" />
        </linearGradient>
        <radialGradient id="zc-poinsettia-red" cx="50%" cy="40%" r="72%">
          <stop offset="0%" stopColor="#e63b30" />
          <stop offset="55%" stopColor="#bf2420" />
          <stop offset="100%" stopColor="#8f1b15" />
        </radialGradient>
        <radialGradient id="zc-poinsettia-red-inner" cx="50%" cy="40%" r="72%">
          <stop offset="0%" stopColor="#ef5140" />
          <stop offset="100%" stopColor="#c12c22" />
        </radialGradient>
        <radialGradient id="zc-poinsettia-gold" cx="40%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#f6e3a4" />
          <stop offset="55%" stopColor="#d9b95c" />
          <stop offset="100%" stopColor="#b8912f" />
        </radialGradient>
      </defs>

      {/* green leaves peeking between the petals */}
      {Array.from({ length: bracts }).map((_, i) => (
        <path
          key={`leaf-${i}`}
          d="M 80 74 C 93 58 94 30 80 12 C 66 30 67 58 80 74 Z"
          fill="url(#zc-poinsettia-leaf)"
          transform={`rotate(${i * 72 + 36} 80 80)`}
        />
      ))}

      {/* large outer bracts */}
      {Array.from({ length: bracts }).map((_, i) => (
        <path
          key={`outer-${i}`}
          d="M 80 70 C 90 56 91 36 80 22 C 69 36 70 56 80 70 Z"
          fill="url(#zc-poinsettia-red)"
          stroke="#7f1510"
          strokeOpacity="0.35"
          strokeWidth="1"
          transform={`rotate(${i * 72} 80 80)`}
        />
      ))}

      {/* smaller inner bracts for a layered look */}
      {Array.from({ length: bracts }).map((_, i) => (
        <path
          key={`inner-${i}`}
          d="M 80 62 C 86 52 87 38 80 30 C 73 38 74 52 80 62 Z"
          fill="url(#zc-poinsettia-red-inner)"
          stroke="#8f1b15"
          strokeOpacity="0.25"
          strokeWidth="1"
          transform={`rotate(${i * 72} 80 80)`}
        />
      ))}

      {/* golden bead centre */}
      <circle cx="80" cy="80" r="11" fill="url(#zc-poinsettia-gold)" stroke="#a27c24" strokeOpacity="0.5" strokeWidth="1" />
      {Array.from({ length: 5 }).map((_, i) => {
        const a = (i * 72 * Math.PI) / 180;
        const x = 80 + 6.5 * Math.cos(a);
        const y = 80 + 6.5 * Math.sin(a);
        return <circle key={`bead-${i}`} cx={x} cy={y} r="2.4" fill="#f7e7b0" />;
      })}
      <circle cx="80" cy="80" r="4" fill="#f7e7b0" />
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
