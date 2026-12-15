import { lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { registerNavigator } from '@/app/navigation';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { ProtectedRoute, PublicOnlyRoute, SuperAdminRoute } from './guards';

const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const VerifyOtpPage = lazy(() => import('@/pages/auth/VerifyOtpPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));

const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const UsersPage = lazy(() => import('@/pages/users/UsersPage'));
const UserDetailsPage = lazy(() => import('@/pages/users/UserDetailsPage'));
const TripsPage = lazy(() => import('@/pages/trips/TripsPage'));
const EventsPage = lazy(() => import('@/pages/events/EventsPage'));
const SubscribersPage = lazy(() => import('@/pages/subscriptions/SubscribersPage'));
const PaymentsPage = lazy(() => import('@/pages/subscriptions/PaymentsPage'));
const PlansPage = lazy(() => import('@/pages/plans/PlansPage'));
const DealsPage = lazy(() => import('@/pages/deals/DealsPage'));
const SendNotificationPage = lazy(() => import('@/pages/notifications/SendNotificationPage'));
const NotificationsPage = lazy(() => import('@/pages/notifications/NotificationsPage'));
const AdminsPage = lazy(() => import('@/pages/admins/AdminsPage'));
const LegalPage = lazy(() => import('@/pages/settings/LegalPage'));
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));
const VerificationsPage = lazy(() => import('@/pages/verifications/VerificationsPage'));
const FaqPage = lazy(() => import('@/pages/settings/FaqPage'));

// Public pages (no login) for App Store / Google Play: terms, privacy, support
const PublicTermsPage = lazy(() => import('@/pages/public/TermsPage'));
const PublicPrivacyPage = lazy(() => import('@/pages/public/PrivacyPage'));
const PublicSupportPage = lazy(() => import('@/pages/public/SupportPage'));

function NavigatorBridge() {
  const navigate = useNavigate();
  useEffect(() => {
    registerNavigator(navigate);
    return () => registerNavigator(null);
  }, [navigate]);
  return null;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <NavigatorBridge />
      <Routes>
        {/* Always public, signed in or not */}
        <Route element={<PublicLayout />}>
          <Route path="/terms" element={<PublicTermsPage />} />
          <Route path="/privacy" element={<PublicPrivacyPage />} />
          <Route path="/support" element={<PublicSupportPage />} />
        </Route>

        <Route element={<PublicOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/verify-otp" element={<VerifyOtpPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="users/:id" element={<UserDetailsPage />} />
            <Route path="verifications" element={<VerificationsPage />} />
            <Route path="trips" element={<TripsPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="subscribers" element={<SubscribersPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="plans" element={<PlansPage />} />
            <Route path="deals" element={<DealsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="notifications/send" element={<SendNotificationPage />} />
            <Route
              path="admins"
              element={
                <SuperAdminRoute>
                  <AdminsPage />
                </SuperAdminRoute>
              }
            />
            <Route path="settings" element={<Navigate to="/settings/legal" replace />} />
            <Route path="settings/legal" element={<LegalPage />} />
            <Route path="settings/faq" element={<FaqPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
