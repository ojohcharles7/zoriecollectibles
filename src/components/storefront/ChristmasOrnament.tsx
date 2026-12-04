type Props = {
  className?: string;
};

/**
 * Seasonal Christmas ornament: red/white/green stars around a
 * hand-picked poinsettia with green leaves. Purely decorative.
 */
export function ChristmasOrnament({ className }: Props) {
  return (
    <svg
      viewBox="0 0 60 40"
      role="presentation"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill="none"
    >
      {/* Soft shadow under the flower */}
      <ellipse cx="30" cy="35" rx="12" ry="2.4" fill="#0A0604" opacity="0.18" />

      {/* Left red star */}
      <path
        d="M9 4.2l1.75 4.25L15.4 9.6l-4.2 3.15.95 4.55L9 13.85 5.85 17.3l.95-4.55-4.2-3.15 4.65-1.15L9 4.2z"
        fill="#DC2626"
        stroke="#FFFFFF"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* Top white star */}
      <path
        d="M29.5 2.6l1.35 3.25 3.55.85-2.65 2.35.62 3.55-3.07-1.8-3.07 1.8.62-3.55-2.65-2.35 3.55-.85 1.35-3.25z"
        fill="#FFFFFF"
        stroke="#16A34A"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {/* Right green star */}
      <path
        d="M51 5.4l1.45 3.5 3.85.95-2.85 2.5.65 3.8-3.4-1.95-3.4 1.95.65-3.8-2.85-2.5 3.85-.95 1.45-3.5z"
        fill="#16A34A"
        stroke="#FFFFFF"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />

      {/* Poinsettia */}
      <g transform="translate(30 21)">
        {/* Green leaves */}
        <path d="M-15 4.5c-3.5 3.2-4.8 6.4-3.4 8.6 1.6 2.4 5.4 2.4 9.6.4-4.2-.7-7-2.5-6.2-9z" fill="#15803D" />
        <path d="M15 4.5c3.5 3.2 4.8 6.4 3.4 8.6-1.6 2.4-5.4 2.4-9.6.4 4.2-.7 7-2.5 6.2-9z" fill="#16A34A" />
        <path d="M-4 11.5c-.6 3.2.5 5.4 2.4 5.8 2.1.4 4-1.1 4.6-4.4-2.5.6-4.8.1-7-1.4z" fill="#15803D" opacity="0.9" />
        <path d="M4 11.5c.6 3.2-.5 5.4-2.4 5.8-2.1.4-4-1.1-4.6-4.4 2.5.6 4.8.1 7-1.4z" fill="#16A34A" opacity="0.9" />

        {/* Red petals with subtle edge shading */}
        <ellipse cx="0" cy="-10" rx="5.4" ry="9.8" fill="#C51F30" transform="rotate(0)" />
        <ellipse cx="0" cy="-10" rx="5.4" ry="9.8" fill="#DC2626" transform="rotate(60)" />
        <ellipse cx="0" cy="-10" rx="5.4" ry="9.8" fill="#B91C1C" transform="rotate(120)" />
        <ellipse cx="0" cy="-10" rx="5.4" ry="9.8" fill="#DC2626" transform="rotate(180)" />
        <ellipse cx="0" cy="-10" rx="5.4" ry="9.8" fill="#C51F30" transform="rotate(240)" />
        <ellipse cx="0" cy="-10" rx="5.4" ry="9.8" fill="#DC2626" transform="rotate(300)" />
        <path d="M0-13.5c1.4.2 2.4 1.3 2.5 2.8.1 1.4-.8 2.6-2.2 3-.5-1.4-.6-2.8-.3-5.8z" fill="#FCA5A5" opacity="0.55" transform="rotate(30)" />

        {/* Center */}
        <circle cx="0" cy="0" r="5" fill="#15803D" />
        <circle cx="0" cy="0" r="4.2" fill="#FFFFFF" />
        <circle cx="0" cy="0" r="2.1" fill="#DC2626" />
        <circle cx="-1.1" cy="-1" r="0.8" fill="#FFFFFF" opacity="0.85" />

        {/* Tiny berries */}
        <circle cx="-7" cy="8" r="1.3" fill="#DC2626" />
        <circle cx="8" cy="7.5" r="1.2" fill="#16A34A" />
      </g>

      {/* Scattered tiny stars */}
      <path d="M20 10l.75 1.8 1.95.55-1.45 1.25.35 1.95-1.6-.95-1.6.95.35-1.95-1.45-1.25 1.95-.55.75-1.8z" fill="#DC2626" />
      <path d="M39 11.4l.65 1.55 1.7.48-1.25 1.1.3 1.7-1.4-.82-1.4.82.3-1.7-1.25-1.1 1.7-.48.65-1.55z" fill="#FFFFFF" stroke="#16A34A" strokeWidth="0.5" />
      <path d="M26 29l.6 1.45 1.55.45-1.15 1 .28 1.55-1.28-.75-1.28.75.28-1.55-1.15-1 1.55-.45.6-1.45z" fill="#16A34A" />
      <path d="M47 25.5l.55 1.3 1.4.4-1.03.9.25 1.4-1.17-.68-1.17.68.25-1.4-1.03-.9 1.4-.4.55-1.3z" fill="#DC2626" />
    </svg>
  );
}
