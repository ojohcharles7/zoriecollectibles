type Props = {
  className?: string;
};

/**
 * Small seasonal ornament: Christmas stars around a hand-picked poinsettia,
 * kept inside the copper / espresso / white palette. Purely decorative.
 */
export function ChristmasOrnament({ className }: Props) {
  return (
    <svg
      viewBox="0 0 52 34"
      role="presentation"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill="none"
    >
      {/* Left star */}
      <path
        d="M9 3.2l1.55 3.75L14.4 8 10.7 10.4l.9 4.2L9 12.2l-2.6 2.4.9-4.2L5.5 8l3.75-1.05L9 3.2z"
        fill="#FBF3EA"
        stroke="#EC9C59"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      {/* Poinsettia */}
      <g transform="translate(26 17)">
        <ellipse cx="0" cy="-8.5" rx="4.6" ry="8.4" fill="#8F3E01" transform="rotate(0)" />
        <ellipse cx="0" cy="-8.5" rx="4.6" ry="8.4" fill="#EC9C59" transform="rotate(60)" opacity="0.92" />
        <ellipse cx="0" cy="-8.5" rx="4.6" ry="8.4" fill="#8F3E01" transform="rotate(120)" />
        <ellipse cx="0" cy="-8.5" rx="4.6" ry="8.4" fill="#EC9C59" transform="rotate(180)" opacity="0.92" />
        <ellipse cx="0" cy="-8.5" rx="4.6" ry="8.4" fill="#8F3E01" transform="rotate(240)" />
        <ellipse cx="0" cy="-8.5" rx="4.6" ry="8.4" fill="#EC9C59" transform="rotate(300)" opacity="0.92" />
        <circle cx="0" cy="0" r="4.2" fill="#361608" />
        <circle cx="0" cy="0" r="2.1" fill="#FBF3EA" />
        <circle cx="-1" cy="-0.9" r="0.75" fill="#EC9C59" />
      </g>
      {/* Right star */}
      <path
        d="M43 4.2l1.4 3.4 3.7 1-2.75 2.25.65 3.85-3.3-1.9-3.3 1.9.65-3.85-2.75-2.25 3.7-1 1.4-3.4z"
        fill="#FBF3EA"
        stroke="#EC9C59"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      {/* Tiny stars around */}
      <path d="M20 5.5l.75 1.8 1.95.55-1.45 1.25.35 1.95-1.6-.95-1.6.95.35-1.95-1.45-1.25 1.95-.55.75-1.8z" fill="#EC9C59" />
      <path d="M32 7.4l.65 1.55 1.7.48-1.25 1.1.3 1.7-1.4-.82-1.4.82.3-1.7-1.25-1.1 1.7-.48.65-1.55z" fill="#FBF3EA" opacity="0.9" />
      <path d="M26 25.5l.6 1.45 1.55.45-1.15 1 .28 1.55-1.28-.75-1.28.75.28-1.55-1.15-1 1.55-.45.6-1.45z" fill="#EC9C59" opacity="0.85" />
    </svg>
  );
}
