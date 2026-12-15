import { Tooltip } from 'antd';
import { SafetyCertificateFilled } from '@ant-design/icons';
import type { User, VerificationDeclineReason, VerificationStatus } from '@/api/types';

const STATUS: Record<VerificationStatus, { label: string; color: string }> = {
  none: { label: 'Not started', color: 'var(--text-muted)' },
  pending: { label: 'In progress', color: 'var(--warning)' },
  review: { label: 'Veriff review', color: 'var(--warning)' },
  manual_review_requested: { label: 'Needs review', color: 'var(--info)' },
  approved: { label: 'Verified', color: 'var(--success)' },
  declined: { label: 'Declined', color: 'var(--danger)' },
  expired: { label: 'Expired', color: 'var(--text-muted)' },
  abandoned: { label: 'Abandoned', color: 'var(--text-muted)' },
  resubmission_requested: { label: 'Resubmit', color: 'var(--warning)' },
};

export const DECLINE_REASON_LABEL: Record<VerificationDeclineReason, string> = {
  veriff_declined: 'ID or selfie was rejected by Veriff',
  under_age: 'Under 18 (or no date of birth on the ID)',
  gender_not_eligible: 'ID gender is not female (women-only)',
};

export const IDENTITY_FILTER_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'Any identity' },
  { value: 'verified', label: 'Identity verified' },
  { value: 'unverified', label: 'Not verified' },
  { value: 'manual_review_requested', label: 'Needs review' },
  { value: 'pending', label: 'In progress' },
  { value: 'declined', label: 'Declined' },
];

/** Maps the Users page "identity" filter to backend query params. */
export function identityFilterParams(value?: string | null) {
  if (!value || value === 'all') return {};
  if (value === 'verified') return { identity_verified: 'true' as const };
  if (value === 'unverified') return { identity_verified: 'false' as const };
  return { verification_status: value as VerificationStatus };
}

export function identityStatusOf(u?: Partial<User> | null): VerificationStatus {
  if (u?.identity_verified && u?.age_verified) return 'approved';
  return (u?.verification_status as VerificationStatus) || 'none';
}

/** Status pill for the identity (Veriff) verification. */
export function IdentityBadge({ user }: { user?: Partial<User> | null }) {
  const status = identityStatusOf(user);
  const { label, color } = STATUS[status] ?? STATUS.none;
  const reason = user?.verification_decline_reason ? DECLINE_REASON_LABEL[user.verification_decline_reason] : null;
  const pill = (
    <span className="status-pill" style={{ color, background: `color-mix(in srgb, ${color} 15%, transparent)` }}>
      {label}
    </span>
  );
  return reason ? <Tooltip title={reason}>{pill}</Tooltip> : pill;
}

/** Small bronze shield shown next to names of identity-verified members. */
export function IdentityMark({ user }: { user?: Partial<User> | null }) {
  if (identityStatusOf(user) !== 'approved') return null;
  return (
    <Tooltip title="Identity verified (18+, women-only)">
      <SafetyCertificateFilled style={{ color: 'var(--primary)' }} aria-label="Identity verified" />
    </Tooltip>
  );
}
