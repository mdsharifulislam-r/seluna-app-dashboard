import { Breadcrumb, Button, Dropdown, type MenuProps } from 'antd';
import { DownOutlined, KeyOutlined, LogoutOutlined, MenuOutlined, UserOutlined } from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { UserAvatar } from '@/components/UserCell';
import { useLogout } from '@/hooks/useLogout';
import { routeMeta } from '@/routes/navConfig';
import { useAppSelector } from '@/store/hooks';
import { NotificationBell } from './NotificationBell';

export function Topbar({ onOpenMenu, showMenuButton }: { onOpenMenu: () => void; showMenuButton: boolean }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const logout = useLogout();
  const user = useAppSelector((s) => s.auth.user);
  const role = useAppSelector((s) => s.auth.role);
  const { title, crumbs } = routeMeta(pathname);

  const menu: MenuProps['items'] = [
    { key: 'profile', icon: <UserOutlined />, label: 'Profile' },
    { key: 'password', icon: <KeyOutlined />, label: 'Change password' },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', danger: true },
  ];

  const onMenu: MenuProps['onClick'] = ({ key }) => {
    if (key === 'profile') navigate('/profile');
    if (key === 'password') navigate('/profile?tab=password');
    if (key === 'logout') logout();
  };

  return (
    <header
      className="sticky top-0 z-20 flex h-[72px] items-center gap-3 border-b border-border px-4 backdrop-blur-md md:px-6"
      style={{ background: 'rgba(14,10,8,.72)' }}
    >
      {showMenuButton && (
        <Button type="text" aria-label="Open navigation" icon={<MenuOutlined />} onClick={onOpenMenu} />
      )}
      <div className="min-w-0 flex-1">
        {crumbs.length > 0 && (
          <Breadcrumb
            className="hidden text-[12px] sm:block"
            items={crumbs.map((c) => ({ title: c.to ? <Link to={c.to}>{c.label}</Link> : c.label }))}
          />
        )}
        <h1 className="page-title truncate !text-[20px] md:!text-[24px]">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        <NotificationBell />
        <Dropdown menu={{ items: menu, onClick: onMenu }} trigger={['click']} placement="bottomRight">
          <button
            type="button"
            className="flex cursor-pointer items-center gap-2 rounded-full border border-solid border-border bg-surface-2 py-1 pl-1 pr-3 text-text hover:border-border-strong"
            aria-label="Account menu"
          >
            <UserAvatar src={user?.image} name={user?.name} size={32} />
            <span className="hidden text-left leading-tight md:block">
              <span className="block max-w-[140px] truncate text-[13px] font-semibold">{user?.name ?? 'Admin'}</span>
              <span className="block text-[11px] text-muted">{role === 'SUPER_ADMIN' ? 'Super admin' : 'Admin'}</span>
            </span>
            <DownOutlined className="text-[10px] text-muted" />
          </button>
        </Dropdown>
      </div>
    </header>
  );
}
