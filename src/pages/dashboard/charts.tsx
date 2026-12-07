import type { ReactNode } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from 'recharts';
import type { Statistics } from '@/api/types';
import { EmptyState } from '@/components/EmptyState';
import { chartPalette, colors } from '@/theme/tokens';
import { formatMoney, formatMoneyCompact, formatNumber } from '@/utils/format';

const axisProps = {
  tick: { fill: colors.textMuted, fontSize: 12 },
  axisLine: false,
  tickLine: false,
} as const;

const grid = <CartesianGrid stroke={colors.border} strokeDasharray="3 6" vertical={false} />;

/** Dark tooltip; values stay in text tokens, a color swatch carries identity. */
function ChartTooltip({
  active,
  payload,
  label,
  format = (v: number) => formatNumber(v),
}: TooltipProps<number, string> & { format?: (v: number, key?: string) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[12px] border border-border-strong bg-surface-2 px-3 py-2 shadow-glow">
      {label && <p className="m-0 mb-1 text-[12px] font-semibold text-text">{label}</p>}
      {payload.map((p) => (
        <p key={String(p.dataKey)} className="m-0 flex items-center gap-2 text-[12px] text-muted">
          <span className="inline-block h-2 w-2 rounded-full" style={{ background: p.color }} aria-hidden />
          {p.name}
          <span className="ml-auto pl-3 font-semibold text-text">
            {format(Number(p.value ?? 0), String(p.dataKey))}
          </span>
        </p>
      ))}
    </div>
  );
}

function legendFormatter(value: string) {
  return <span style={{ color: colors.textMuted, fontSize: 12 }}>{value}</span>;
}

export function ChartCard({
  title,
  subtitle,
  extra,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="seluna-card h-full" aria-label={title}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="section-title !text-[16px]">{title}</h3>
          {subtitle && <p className="caption m-0 mt-1">{subtitle}</p>}
        </div>
        {extra}
      </div>
      {children}
    </section>
  );
}

const isAllZero = <T extends object>(rows: T[], keys: string[]) =>
  rows.every((r) => keys.every((k) => !Number((r as Record<string, unknown>)[k])));

// ---------- Revenue (area) + subscriptions (bars) on separate y-axes, stacked and x-aligned ----------
export function RevenueChart({ data }: { data: Statistics['revenue'] }) {
  if (!data.length || isAllZero(data, ['revenue', 'subscriptions'])) {
    return <EmptyState compact title="No revenue yet" description="Payments for this year will appear here." />;
  }
  return (
    <div>
      <div className="h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} syncId="revenue" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="rev-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartPalette[0]} stopOpacity={0.45} />
                <stop offset="100%" stopColor={chartPalette[0]} stopOpacity={0} />
              </linearGradient>
            </defs>
            {grid}
            <XAxis dataKey="month" {...axisProps} hide />
            <YAxis {...axisProps} width={56} tickFormatter={(v) => formatMoneyCompact(v)} />
            <Tooltip
              cursor={{ stroke: colors.borderStrong, strokeWidth: 1 }}
              content={<ChartTooltip format={(v) => formatMoney(v)} />}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke={chartPalette[0]}
              strokeWidth={2}
              fill="url(#rev-fill)"
              activeDot={{ r: 5, stroke: colors.surface, strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="caption m-0 mb-1 mt-3">New subscriptions</p>
      <div className="h-[110px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} syncId="revenue" margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barCategoryGap={6}>
            {grid}
            <XAxis dataKey="month" {...axisProps} />
            <YAxis {...axisProps} width={56} allowDecimals={false} />
            <Tooltip cursor={{ fill: 'rgba(201,162,126,.06)' }} content={<ChartTooltip />} />
            <Bar
              dataKey="subscriptions"
              name="Subscriptions"
              fill={chartPalette[2]}
              radius={[4, 4, 0, 0]}
              maxBarSize={22}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ---------- New users per month ----------
export function UserGrowthChart({ data }: { data: Statistics['users'] }) {
  if (!data.length || isAllZero(data, ['count'])) {
    return <EmptyState compact title="No sign-ups yet" description="New members will show up here month by month." />;
  }
  return (
    <div className="h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barCategoryGap={8}>
          {grid}
          <XAxis dataKey="month" {...axisProps} />
          <YAxis {...axisProps} allowDecimals={false} width={44} />
          <Tooltip cursor={{ fill: 'rgba(201,162,126,.06)' }} content={<ChartTooltip />} />
          <Bar dataKey="count" name="New users" fill={chartPalette[0]} radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ---------- Plan distribution donut ----------
const DONUT_ORDER = [
  chartPalette[0],
  chartPalette[4],
  chartPalette[2],
  chartPalette[3],
  chartPalette[1],
  chartPalette[5],
];

export function PlanDonut({ data }: { data: Statistics['plan_distribution'] }) {
  const rows = data.filter((d) => d.count > 0);
  if (!rows.length) {
    return <EmptyState compact title="No subscribers yet" description="Plan mix appears once members subscribe." />;
  }
  const total = rows.reduce((s, r) => s + r.count, 0);
  return (
    <div className="flex h-full flex-col">
      <div className="relative h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              content={({ active, payload }) =>
                active && payload?.[0] ? (
                  <div className="rounded-[12px] border border-border-strong bg-surface-2 px-3 py-2">
                    <p className="m-0 text-[12px] font-semibold text-text">{payload[0].name}</p>
                    <p className="m-0 text-[12px] text-muted">
                      {formatNumber(Number(payload[0].value))} subscribers ·{' '}
                      {formatMoney((payload[0].payload as { revenue: number }).revenue)}
                    </p>
                  </div>
                ) : null
              }
            />
            <Pie
              data={rows}
              dataKey="count"
              nameKey="name"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={rows.length > 1 ? 2 : 0}
              stroke={colors.surface}
              strokeWidth={2}
            >
              {rows.map((r, i) => (
                <Cell key={r.plan} fill={DONUT_ORDER[i % DONUT_ORDER.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[22px] font-bold text-text">{formatNumber(total)}</span>
          <span className="caption">subscribers</span>
        </div>
      </div>
      <ul className="m-0 mt-4 list-none space-y-2 p-0">
        {rows.map((r, i) => (
          <li key={r.plan} className="flex items-center gap-2 text-[13px]">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: DONUT_ORDER[i % DONUT_ORDER.length] }}
              aria-hidden
            />
            <span className="truncate text-text">{r.name}</span>
            <span className="ml-auto text-muted">{Math.round((r.count / total) * 100)}%</span>
            <span className="w-20 text-right font-semibold text-text">{formatMoneyCompact(r.revenue)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------- Trips vs Events ----------
export function TripsEventsChart({ trips, events }: { trips: Statistics['trips']; events: Statistics['events'] }) {
  const merged = trips.map((t, i) => ({ month: t.month, trips: t.count, events: events[i]?.count ?? 0 }));
  if (!merged.length || isAllZero(merged, ['trips', 'events'])) {
    return (
      <EmptyState compact title="No activity yet" description="Trips and events created this year will appear here." />
    );
  }
  return (
    <div className="h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={merged} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
          {grid}
          <XAxis dataKey="month" {...axisProps} />
          <YAxis {...axisProps} allowDecimals={false} width={44} />
          <Tooltip cursor={{ stroke: colors.borderStrong, strokeWidth: 1 }} content={<ChartTooltip />} />
          <Legend verticalAlign="top" align="right" iconType="plainline" height={28} formatter={legendFormatter} />
          <Line
            type="monotone"
            dataKey="trips"
            name="Trips"
            stroke={chartPalette[0]}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 5, stroke: colors.surface, strokeWidth: 2 }}
          />
          <Line
            type="monotone"
            dataKey="events"
            name="Events"
            stroke={chartPalette[4]}
            strokeWidth={2}
            strokeDasharray="6 4"
            dot={false}
            activeDot={{ r: 5, stroke: colors.surface, strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
