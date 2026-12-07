import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { SERVER_URL } from '@/config/env';

dayjs.extend(relativeTime);

/** Resolve a stored file path ("/image/abc.jpg") to a full URL. Absolute URLs are returned as-is. */
export function fileUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${SERVER_URL}/files${clean}`;
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usdCompact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const num = new Intl.NumberFormat('en-US');

export const formatMoney = (v?: number | null) => usd.format(Number(v ?? 0));
export const formatMoneyCompact = (v?: number | null) => usdCompact.format(Number(v ?? 0));
export const formatNumber = (v?: number | null) => num.format(Number(v ?? 0));

export const formatDate = (d?: string | Date | null) => (d ? dayjs(d).format('MMM D, YYYY') : '—');
export const formatDateTime = (d?: string | Date | null) => (d ? dayjs(d).format('MMM D, YYYY · h:mm A') : '—');
export const fromNow = (d?: string | Date | null) => (d ? dayjs(d).fromNow() : '—');

export function formatDateRange(start?: string | null, end?: string | null) {
  if (!start && !end) return '—';
  if (!end) return formatDate(start);
  if (!start) return formatDate(end);
  const s = dayjs(start);
  const e = dayjs(end);
  if (s.year() === e.year()) return `${s.format('MMM D')} – ${e.format('MMM D, YYYY')}`;
  return `${s.format('MMM D, YYYY')} – ${e.format('MMM D, YYYY')}`;
}

export const formatLocation = (city?: string | null, country?: string | null) =>
  [city, country].filter(Boolean).join(', ') || '—';

export const truncateMiddle = (s: string | undefined | null, head = 8, tail = 6) => {
  if (!s) return '—';
  return s.length <= head + tail + 1 ? s : `${s.slice(0, head)}…${s.slice(-tail)}`;
};

export const initials = (name?: string | null) =>
  (name ?? '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('') || '?';

export { dayjs };

export const planPeriod = (p: { duration?: number; category?: string }) =>
  !p.duration || p.duration === 1 ? (p.category ?? '') : `${p.duration} ${p.category}s`;
