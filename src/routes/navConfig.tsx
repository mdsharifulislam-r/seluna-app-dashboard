import type { ReactNode } from 'react';
import {
  AppstoreOutlined,
  BellOutlined,
  CalendarOutlined,
  CompassOutlined,
  CrownOutlined,
  FileTextOutlined,
  GiftOutlined,
  NotificationOutlined,
  QuestionCircleOutlined,
  SafetyOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  TransactionOutlined,
  UserOutlined,
  WalletOutlined,
} from '@ant-design/icons';

export interface NavItem {
  path: string;
  label: string;
  icon: ReactNode;
  superOnly?: boolean;
}

export interface NavGroup {
  key: string;
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  { key: 'overview', label: 'Overview', items: [{ path: '/', label: 'Dashboard', icon: <AppstoreOutlined /> }] },
  {
    key: 'community',
    label: 'Community',
    items: [
      { path: '/users', label: 'Users', icon: <TeamOutlined /> },
      { path: '/verifications', label: 'Verifications', icon: <SafetyOutlined /> },
      { path: '/trips', label: 'Trips', icon: <CompassOutlined /> },
      { path: '/events', label: 'Events', icon: <CalendarOutlined /> },
    ],
  },
  {
    key: 'monetization',
    label: 'Monetization',
    items: [
      { path: '/subscribers', label: 'Subscribers', icon: <CrownOutlined /> },
      { path: '/payments', label: 'Payments', icon: <TransactionOutlined /> },
      { path: '/plans', label: 'Plans', icon: <WalletOutlined /> },
      { path: '/deals', label: 'Deals', icon: <GiftOutlined /> },
    ],
  },
  {
    key: 'engagement',
    label: 'Engagement',
    items: [
      { path: '/notifications/send', label: 'Send Notification', icon: <NotificationOutlined /> },
      { path: '/notifications', label: 'Notifications', icon: <BellOutlined /> },
    ],
  },
  {
    key: 'system',
    label: 'System',
    items: [
      { path: '/admins', label: 'Admins', icon: <SafetyCertificateOutlined />, superOnly: true },
      { path: '/settings/legal', label: 'Legal pages', icon: <FileTextOutlined /> },
      { path: '/settings/faq', label: 'FAQs', icon: <QuestionCircleOutlined /> },
      { path: '/profile', label: 'Profile', icon: <UserOutlined /> },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label })));

/** Find the nav item that best matches the current path (longest prefix wins). */
export function matchNav(pathname: string) {
  let best: (NavItem & { group: string }) | undefined;
  for (const item of ALL_ITEMS) {
    const hit = item.path === '/' ? pathname === '/' : pathname === item.path || pathname.startsWith(`${item.path}/`);
    if (hit && (!best || item.path.length > best.path.length)) best = item;
  }
  return best;
}

export function routeMeta(pathname: string): { title: string; crumbs: { label: string; to?: string }[] } {
  if (/^\/users\/[^/]+$/.test(pathname)) {
    return {
      title: 'User details',
      crumbs: [{ label: 'Community' }, { label: 'Users', to: '/users' }, { label: 'Details' }],
    };
  }
  const item = matchNav(pathname);
  if (!item) return { title: 'Seluna Admin', crumbs: [] };
  return { title: item.label, crumbs: [{ label: item.group }, { label: item.label }] };
}
