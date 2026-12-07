import { Suspense, type ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import { LogoBadge } from '@/components/Logo';
import { PageFallback } from './AdminLayout';

export function AuthLayout() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <Suspense fallback={<PageFallback />}>
        <Outlet />
      </Suspense>
    </main>
  );
}

/** Centered auth card matching the mobile Sign In screen. */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <div className="w-full max-w-[420px]">
      <div className="seluna-card !p-7 sm:!p-9">
        <div className="mb-7 flex flex-col items-center text-center">
          <LogoBadge size={60} />
          <p className="wordmark mb-0 mt-4 text-[13px]">SELUNA</p>
          <h1 className="page-title mt-5">{title}</h1>
          <p className="m-0 mt-2 text-[14px] text-muted">{subtitle}</p>
        </div>
        {children}
      </div>
      <p className="mt-6 text-center text-[12px] text-subtle">© {new Date().getFullYear()} Seluna · Admin console</p>
    </div>
  );
}
