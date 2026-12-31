import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { AuthLayout } from '../components/layout/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { getHomePathForRole } from '../utils/format';
import { ProtectedRoute } from './ProtectedRoute';

import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ChangePasswordPage } from '../pages/auth/ChangePasswordPage';

import { CustomerDashboardPage } from '../pages/customer/CustomerDashboardPage';
import { ApplyCardPage } from '../pages/customer/ApplyCardPage';
import { MyApplicationsPage } from '../pages/customer/MyApplicationsPage';
import { ApplicationDetailPage } from '../pages/customer/ApplicationDetailPage';
import { MyCardsPage } from '../pages/customer/MyCardsPage';
import { CardDetailPage } from '../pages/customer/CardDetailPage';
import { ChangePinPage } from '../pages/customer/ChangePinPage';

import { StaffApplicationsPage } from '../pages/staff/StaffApplicationsPage';
import { StaffApplicationDetailPage } from '../pages/staff/StaffApplicationDetailPage';
import { UnlockCardPage } from '../pages/staff/UnlockCardPage';

import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage';
import { AdminAuditLogsPage } from '../pages/admin/AdminAuditLogsPage';

function FallbackRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/" replace />;
  return <Navigate to={getHomePathForRole(user.role)} replace />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Crest Water Hero Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Public Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Customer Routes */}
        <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<CustomerDashboardPage />} />
            <Route path="/applications" element={<MyApplicationsPage />} />
            <Route path="/applications/new" element={<ApplyCardPage />} />
            <Route path="/applications/:applicationId" element={<ApplicationDetailPage />} />
            <Route path="/cards" element={<MyCardsPage />} />
            <Route path="/cards/:cardId" element={<CardDetailPage />} />
            <Route path="/pin/change" element={<ChangePinPage />} />
          </Route>
        </Route>

        {/* Staff Routes (CREDIT_OFFICER & ADMIN) */}
        <Route element={<ProtectedRoute allowedRoles={['CREDIT_OFFICER', 'ADMIN']} />}>
          <Route element={<AppLayout />}>
            <Route path="/staff/applications" element={<StaffApplicationsPage />} />
            <Route
              path="/staff/applications/:applicationId"
              element={<StaffApplicationDetailPage />}
            />
            <Route path="/staff/cards/unlock" element={<UnlockCardPage />} />
          </Route>
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route element={<AppLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
          </Route>
        </Route>

        {/* Shared Authenticated Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/settings/password" element={<ChangePasswordPage />} />
          </Route>
        </Route>

        <Route path="*" element={<FallbackRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
