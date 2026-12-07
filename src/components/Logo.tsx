interface MoonProps {
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/** Thin crescent moon, the Seluna mark. */
export function MoonIcon({ size = 24, strokeWidth = 1.6, className }: MoonProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="seluna-moon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E2C4A3" />
          <stop offset="1" stopColor="#B08866" />
        </linearGradient>
      </defs>
      <path
        d="M14.5 3.2A8.8 8.8 0 1 0 20.8 15 7.4 7.4 0 0 1 14.5 3.2Z"
        stroke="url(#seluna-moon)"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className="flex items-center gap-3 select-none" aria-label="Seluna">
      <MoonIcon size={28} />
      {!collapsed && <span className="wordmark text-[18px]">SELUNA</span>}
    </div>
  );
}

/** Rounded-square bronze badge used on the auth screens. */
export function LogoBadge({ size = 64 }: { size?: number }) {
  return (
    <div
      className="flex items-center justify-center rounded-[18px] border border-border-strong shadow-glow"
      style={{
        width: size,
        height: size,
        background: 'linear-gradient(160deg, #2A2019 0%, #17110D 100%)',
      }}
    >
      <MoonIcon size={size * 0.5} strokeWidth={1.4} />
    </div>
  );
}
