import type { ReactNode } from 'react';

function MoonIllustration() {
  return (
    <svg width="120" height="96" viewBox="0 0 120 96" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="es-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#C9A27E" stopOpacity=".28" />
          <stop offset="1" stopColor="#C9A27E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="es-moon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E2C4A3" />
          <stop offset="1" stopColor="#9A7456" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="48" r="46" fill="url(#es-glow)" />
      <path d="M68 20a28 28 0 1 0 18 46 23 23 0 0 1-18-46Z" stroke="url(#es-moon)" strokeWidth="2" />
      <circle cx="24" cy="22" r="1.6" fill="#E2C4A3" opacity=".7" />
      <circle cx="98" cy="18" r="1.2" fill="#E2C4A3" opacity=".6" />
      <circle cx="102" cy="70" r="1.8" fill="#C9A27E" opacity=".5" />
      <circle cx="16" cy="64" r="1.2" fill="#C9A27E" opacity=".5" />
      <path d="M92 40l1.2 2.8 2.8 1.2-2.8 1.2L92 48l-1.2-2.8L88 44l2.8-1.2z" fill="#E2C4A3" opacity=".8" />
    </svg>
  );
}

interface Props {
  title?: string;
  description?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
}

export function EmptyState({ title = 'Nothing here yet', description, action, compact }: Props) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${compact ? 'py-6' : 'py-12'}`}
      role="status"
    >
      <MoonIllustration />
      <p className="mt-3 mb-1 text-[15px] font-semibold text-text">{title}</p>
      {description && <p className="m-0 max-w-sm text-[13px] text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
