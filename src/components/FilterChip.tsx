import { CloseOutlined } from '@ant-design/icons';
import { useGetUserDetailsQuery } from '@/api/usersApi';

/** Shows an active "user" filter (e.g. /trips?user=<id>) with the user's name and a clear button. */
export function UserFilterChip({ userId, label, onClear }: { userId: string; label: string; onClear: () => void }) {
  const { data } = useGetUserDetailsQuery(userId);
  return (
    <span className="chip !py-1.5">
      <span className="text-muted">{label}:</span>
      <span className="font-semibold">{data?.user.name ?? 'Loading…'}</span>
      <button
        type="button"
        onClick={onClear}
        aria-label={`Clear ${label.toLowerCase()} filter`}
        className="ml-1 flex cursor-pointer items-center border-0 bg-transparent p-0 text-muted hover:text-text"
      >
        <CloseOutlined className="text-[10px]" />
      </button>
    </span>
  );
}
