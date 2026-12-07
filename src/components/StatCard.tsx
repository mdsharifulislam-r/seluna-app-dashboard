import type { ReactNode } from 'react';
import { Skeleton } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';

interface Props {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  growth?: number;
  hint?: ReactNode;
  loading?: boolean;
  size?: 'lg' | 'sm';
}

export function Growth({ value }: { value: number }) {
  const up = value >= 0;
  const color = up ? 'var(--success)' : 'var(--danger)';
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-[1px] text-[12px] font-semibold"
      style={{ color, background: `color-mix(in srgb, ${color} 15%, transparent)` }}
      aria-label={`${up ? 'Up' : 'Down'} ${Math.abs(value)} percent vs last month`}
    >
      {up ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

export function StatCard({ label, value, icon, growth, hint, loading, size = 'lg' }: Props) {
  const lg = size === 'lg';
  return (
    <div className={`seluna-card h-full ${lg ? '' : '!p-4'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="caption m-0 uppercase tracking-wider">{label}</p>
          {loading ? (
            <Skeleton.Input active size="small" style={{ marginTop: 10, width: 110 }} />
          ) : (
            <p className={`m-0 mt-2 font-bold text-text ${lg ? 'text-[28px] leading-9' : 'text-[20px] leading-7'}`}>
              {value}
            </p>
          )}
        </div>
        <div
          className={`flex shrink-0 items-center justify-center rounded-[12px] border border-border text-primary ${
            lg ? 'h-11 w-11 text-[20px]' : 'h-9 w-9 text-[16px]'
          }`}
          style={{ background: 'linear-gradient(160deg, rgba(201,162,126,.18), rgba(201,162,126,.04))' }}
          aria-hidden="true"
        >
          {icon}
        </div>
      </div>
      {!loading && (growth !== undefined || hint) && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-muted">
          {growth !== undefined && <Growth value={growth} />}
          {hint}
        </div>
      )}
    </div>
  );
}
