import { useMemo } from 'react';
import { Menu, type MenuProps } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { NAV_GROUPS, matchNav } from '@/routes/navConfig';
import { useAppSelector } from '@/store/hooks';

interface Props {
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarContent({ collapsed = false, onNavigate }: Props) {
  const role = useAppSelector((s) => s.auth.role);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const selected = matchNav(pathname)?.path;

  const items: MenuProps['items'] = useMemo(
    () =>
      NAV_GROUPS.map((g) => {
        const children = g.items
          .filter((i) => !i.superOnly || role === 'SUPER_ADMIN')
          .map((i) => ({ key: i.path, icon: i.icon, label: i.label }));
        return collapsed
          ? { type: 'group' as const, key: g.key, label: null, children }
          : { type: 'group' as const, key: g.key, label: g.label, children };
      }).filter((g) => g.children.length > 0),
    [role, collapsed],
  );

  return (
    <div className="flex h-full flex-col">
      <div
        className={`flex h-[72px] shrink-0 items-center border-b border-border ${collapsed ? 'justify-center' : 'px-6'}`}
      >
        <Logo collapsed={collapsed} />
      </div>
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto py-2">
        <Menu
          className="seluna-menu"
          mode="inline"
          inlineCollapsed={collapsed}
          selectedKeys={selected ? [selected] : []}
          items={items}
          onClick={({ key }) => {
            navigate(key);
            onNavigate?.();
          }}
          style={{ background: 'transparent' }}
        />
      </nav>
      {!collapsed && (
        <div className="m-4 rounded-[16px] border border-border bg-surface-2 p-4">
          <p className="m-0 text-[12px] font-semibold text-primary-light">Seluna Admin</p>
          <p className="m-0 mt-1 text-[12px] text-muted">Keep the community safe, warm and inspiring.</p>
        </div>
      )}
    </div>
  );
}
