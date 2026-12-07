import { Suspense, useEffect, useState } from 'react';
import { Drawer, Grid, Layout, Spin } from 'antd';
import { Outlet, useLocation } from 'react-router-dom';
import { useGetProfileQuery } from '@/api/authApi';
import { useAdminSocket } from '@/hooks/useAdminSocket';
import { useAppDispatch } from '@/store/hooks';
import { setUser } from '@/store/slices/authSlice';
import { SidebarContent } from './Sidebar';
import { Topbar } from './Topbar';

export function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spin size="large" />
    </div>
  );
}

export function AdminLayout() {
  const screens = Grid.useBreakpoint();
  const measured = Object.keys(screens).length > 0;
  const isMobile = measured && !screens.md; // < 768: drawer
  const isCompact = measured && !!screens.md && !screens.lg; // 768–1023: icons only
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();
  const dispatch = useAppDispatch();

  // Keep the admin profile (needed for the socket channel id) fresh in the auth slice.
  const { data: profile } = useGetProfileQuery();
  useEffect(() => {
    if (profile) dispatch(setUser(profile));
  }, [profile, dispatch]);

  useAdminSocket();

  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0 });
  }, [pathname]);

  const siderWidth = isCompact ? 80 : 260;

  return (
    <Layout className="min-h-screen" style={{ background: 'transparent' }}>
      {!isMobile && (
        <Layout.Sider
          width={260}
          collapsedWidth={80}
          collapsed={isCompact}
          trigger={null}
          className="!fixed inset-y-0 left-0 z-30 border-r border-border"
          style={{ height: '100vh', borderRight: '1px solid var(--border)' }}
        >
          <SidebarContent collapsed={isCompact} />
        </Layout.Sider>
      )}
      {isMobile && (
        <Drawer
          placement="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          width={280}
          closable={false}
          styles={{ body: { padding: 0 }, content: { background: 'var(--surface)' } }}
        >
          <SidebarContent onNavigate={() => setDrawerOpen(false)} />
        </Drawer>
      )}
      <Layout style={{ marginLeft: isMobile ? 0 : siderWidth, background: 'transparent', transition: 'margin .2s' }}>
        <Topbar showMenuButton={isMobile} onOpenMenu={() => setDrawerOpen(true)} />
        <Layout.Content className="mx-auto w-full max-w-[1480px] px-4 py-5 md:px-6 md:py-6">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </Layout.Content>
      </Layout>
    </Layout>
  );
}
