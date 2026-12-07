import type { ReactNode } from 'react';

export function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-b border-border py-3 last:border-b-0 sm:flex-row sm:items-start sm:gap-4">
      <dt className="caption w-36 shrink-0 uppercase tracking-wider">{label}</dt>
      <dd className="m-0 min-w-0 flex-1 text-[14px] text-text">{children ?? '—'}</dd>
    </div>
  );
}

export function ChipList({ items, empty = '—' }: { items?: string[]; empty?: string }) {
  if (!items?.length) return <span className="text-muted">{empty}</span>;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((i) => (
        <span key={i} className="chip capitalize">
          {i.replace(/_/g, ' ')}
        </span>
      ))}
    </div>
  );
}
