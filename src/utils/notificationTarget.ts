import type { AppNotification } from '@/api/types';

/** Map a notification's `filePath` + `referenceId` to an in-app route. */
export function notificationTarget(
  n: Pick<Partial<AppNotification>, 'filePath' | 'referenceId' | 'data'>,
): string | null {
  // "Manual identity review requested" -> that member's page
  if (n.data?.kind === 'identity_manual_review') {
    const userId = n.data.userId ?? n.referenceId;
    return userId ? `/users/${encodeURIComponent(String(userId))}` : '/verifications';
  }
  if (!n.referenceId || !n.filePath) return null;
  const kind = n.filePath.toLowerCase();
  const id = encodeURIComponent(n.referenceId);
  if (kind.includes('trip')) return `/trips?view=${id}`;
  if (kind.includes('event')) return `/events?view=${id}`;
  if (kind.includes('payment') || kind.includes('subscription')) return `/payments?view=${id}`;
  if (kind.includes('user')) return `/users/${id}`;
  return null;
}
