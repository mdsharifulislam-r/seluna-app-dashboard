import { useEffect, useMemo, useState } from 'react';
import { Select, Spin } from 'antd';
import { useLazyGetUsersQuery } from '@/api/usersApi';
import type { User } from '@/api/types';
import { UserAvatar } from '@/components/UserCell';
import { useDebounce } from '@/hooks/useDebounce';

interface Props {
  value?: string[];
  onChange?: (ids: string[]) => void;
  id?: string;
}

/** Async multi-select that searches /admin/users?searchTerm=. Keeps labels for selected users across searches. */
export function UserMultiSelect({ value = [], onChange, id }: Props) {
  const [term, setTerm] = useState('');
  const debounced = useDebounce(term, 350);
  const [fetchUsers, { data, isFetching }] = useLazyGetUsersQuery();
  const [known, setKnown] = useState<Record<string, User>>({});

  useEffect(() => {
    fetchUsers({ searchTerm: debounced.trim() || undefined, limit: 20, page: 1 }, true);
  }, [debounced, fetchUsers]);

  useEffect(() => {
    if (data?.data.length) {
      setKnown((k) => {
        const next = { ...k };
        data.data.forEach((u) => (next[u._id] = u));
        return next;
      });
    }
  }, [data]);

  const options = useMemo(() => {
    const results = data?.data ?? [];
    const selectedMissing = value
      .filter((v) => !results.some((u) => u._id === v))
      .map((v) => known[v])
      .filter(Boolean);
    return [...selectedMissing, ...results].map((u) => ({
      value: u._id,
      label: u.name,
      user: u,
    }));
  }, [data, value, known]);

  return (
    <Select
      id={id}
      mode="multiple"
      value={value}
      onChange={onChange}
      showSearch
      filterOption={false}
      onSearch={setTerm}
      searchValue={term}
      onBlur={() => setTerm('')}
      placeholder="Search users by name or email"
      notFoundContent={isFetching ? <Spin size="small" /> : 'No users found'}
      options={options}
      optionRender={(opt) => {
        const u = (opt.data as { user: User }).user;
        return (
          <div className="flex items-center gap-2 py-0.5">
            <UserAvatar src={u.image} name={u.name} size={24} />
            <span className="min-w-0">
              <span className="block truncate text-[13px]">{u.name}</span>
              <span className="block truncate text-[11px] text-muted">{u.email}</span>
            </span>
          </div>
        );
      }}
      maxTagCount="responsive"
      style={{ width: '100%' }}
      aria-label="Recipients"
    />
  );
}
