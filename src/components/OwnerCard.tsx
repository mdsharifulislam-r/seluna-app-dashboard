import { Button } from 'antd';
import { ArrowRightOutlined, CheckCircleFilled, PhoneOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { UserMini } from '@/api/types';
import { formatLocation } from '@/utils/format';
import { StatusBadge } from './StatusBadge';
import { UserAvatar } from './UserCell';

export function OwnerCard({ user, label = 'Owner' }: { user?: UserMini; label?: string }) {
  const navigate = useNavigate();
  if (!user) {
    return (
      <div className="rounded-[16px] border border-border bg-surface-2 p-4 text-muted">
        The {label.toLowerCase()} account no longer exists.
      </div>
    );
  }
  return (
    <div className="rounded-[16px] border border-border bg-surface-2 p-4">
      <p className="caption m-0 mb-3 uppercase tracking-wider">{label}</p>
      <div className="flex items-center gap-3">
        <UserAvatar src={user.image} name={user.name} size={48} />
        <div className="min-w-0 flex-1">
          <p className="m-0 flex items-center gap-2 truncate font-semibold text-text">
            {user.name}
            {user.verified && <CheckCircleFilled style={{ color: 'var(--success)' }} aria-label="Verified" />}
          </p>
          <p className="m-0 truncate text-[12px] text-muted">{user.email}</p>
          <p className="m-0 mt-1 text-[12px] text-muted">
            {formatLocation(user.city, user.country)}
            {user.contact && (
              <>
                {' · '}
                <PhoneOutlined /> {user.contact}
              </>
            )}
          </p>
        </div>
        {user.status && <StatusBadge status={user.status} />}
      </div>
      <Button className="mt-4" block onClick={() => navigate(`/users/${user._id}`)}>
        View profile <ArrowRightOutlined />
      </Button>
    </div>
  );
}
