import { Suspense, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { PageFallback } from './AdminLayout';

const LINKS = [
  { to: '/terms', label: 'Terms' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/support', label: 'Support' },
];

/** Shell for the public pages: no login, works for everyone (App Store / Google Play links). */
export function PublicLayout() {
  const { pathname, hash } = useLocation();

  // new page -> top; #anchor -> that section
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <header
        className="no-print sticky top-0 z-20 border-b border-border"
        style={{ background: 'rgba(14, 10, 8, 0.78)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' }}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/support" aria-label="Seluna home" className="shrink-0">
            <span className="sm:hidden">
              <Logo collapsed />
            </span>
            <span className="hidden sm:block">
              <Logo />
            </span>
          </Link>
          <nav className="flex items-center gap-1" aria-label="Public pages">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => `public-nav-link ${isActive ? 'active' : ''}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>

      <footer className="no-print border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <Logo />
            <p className="m-0 mt-3 max-w-sm text-[13px] leading-relaxed text-muted">
              Travel together, under the same moon. A travel community made for women, by women.
            </p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <nav className="flex flex-wrap gap-1" aria-label="Footer">
              {LINKS.map((l) => (
                <Link key={l.to} to={l.to} className="public-nav-link">
                  {l.label === 'Terms' ? 'Terms & Conditions' : l.label === 'Privacy' ? 'Privacy Policy' : 'Help & Support'}
                </Link>
              ))}
            </nav>
            <p className="m-0 text-[12px] text-subtle">© {new Date().getFullYear()} Seluna. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
