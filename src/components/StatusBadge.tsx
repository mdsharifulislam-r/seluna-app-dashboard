const TONES: Record<string, string> = {
  active: 'var(--success)',
  verified: 'var(--success)',
  suspended: 'var(--danger)',
  deleted: 'var(--danger)',
  cancelled: 'var(--danger)',
  canceled: 'var(--danger)',
  pending: 'var(--warning)',
  inactive: 'var(--warning)',
  unverified: 'var(--warning)',
  expired: 'var(--text-muted)',
  completed: 'var(--info)',
};

export function toneFor(status?: string) {
  return TONES[(status ?? '').toLowerCase()] ?? 'var(--text-muted)';
}

interface Props {
  status?: string;
  label?: string;
}

/** Pill badge: tinted background at 15% opacity + solid text. */
export function StatusBadge({ status, label }: Props) {
  const color = toneFor(status);
  return (
    <span className="status-pill" style={{ color, background: `color-mix(in srgb, ${color} 15%, transparent)` }}>
      {label ?? status ?? 'unknown'}
    </span>
  );
}

export function PlanBadge({ name }: { name?: string | null }) {
  if (!name) return <span className="text-[12px] text-muted">Free</span>;
  return (
    <span className="status-pill" style={{ color: 'var(--primary-light)', background: 'rgba(201,162,126,.15)' }}>
      {name}
    </span>
  );
}
