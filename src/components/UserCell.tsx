import { Avatar } from 'antd';
import { Link } from 'react-router-dom';
import { fileUrl, initials } from '@/utils/format';

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: number;
}

export function UserAvatar({ src, name, size = 36 }: AvatarProps) {
  const url = fileUrl(src);
  return (
    <Avatar
      src={url}
      size={size}
      alt={name ?? 'User avatar'}
      style={{ background: 'var(--surface-3)', color: 'var(--primary-light)', flexShrink: 0, fontWeight: 600 }}
    >
      {initials(name)}
    </Avatar>
  );
}

interface Props {
  user?: { _id?: string; name?: string; email?: string; image?: string } | null;
  /** When set, the name links to the user details page. */
  linkToDetails?: boolean;
  size?: number;
}

/** Avatar + name + email stacked. */
export function UserCell({ user, linkToDetails = false, size = 36 }: Props) {
  if (!user) return <span className="text-subtle">Deleted user</span>;
  const name = <span className="block truncate font-semibold text-text">{user.name || 'Unnamed'}</span>;
  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar src={user.image} name={user.name} size={size} />
      <div className="min-w-0 leading-tight">
        {linkToDetails && user._id ? (
          <Link to={`/users/${user._id}`} className="hover:!text-primary" onClick={(e) => e.stopPropagation()}>
            {name}
          </Link>
        ) : (
          name
        )}
        <span className="block truncate text-[12px] text-muted">{user.email}</span>
      </div>
    </div>
  );
}
