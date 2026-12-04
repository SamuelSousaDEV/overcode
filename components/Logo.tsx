type MarkProps = { size?: number; className?: string; draw?: boolean };

// Símbolo da Overcode: os dois chevrons < > formando um losango.
export function Mark({ size = 28, className, draw }: MarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={(size * 240) / 340}
      viewBox="0 0 340 240"
      aria-hidden="true"
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="52"
        strokeLinejoin="round"
        className={draw ? "mark-draw" : undefined}
      >
        <path d="M158 34 L44 120 L158 230" pathLength={1} />
        <path d="M182 206 L296 120 L182 10" pathLength={1} />
      </g>
    </svg>
  );
}

export function Logo({ size = 26 }: { size?: number }) {
  return (
    <span className="logo">
      <Mark size={size} className="logo-mark" />
      <span className="logo-word">overcode</span>
    </span>
  );
}
