import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../features/authentication/AuthContext.tsx';
import { ToastProvider } from '../components/common/Toast.tsx';
import { ProtectedRoute, PublicOnlyRoute } from '../routes/ProtectedRoute.tsx';
import { LandingPage } from '../features/authentication/LandingPage.tsx';
import { LoginPage } from '../features/authentication/LoginPage.tsx';
import { RegisterPage } from '../features/authentication/RegisterPage.tsx';

const ChangePasswordPage = lazy(() =>
  import('../features/authentication/ChangePasswordPage.tsx').then((m) => ({
    default: m.ChangePasswordPage,
  })),
);
const AdminDashboardPage = lazy(() =>
  import('../features/admin/AdminDashboardPage.tsx').then((m) => ({
    default: m.AdminDashboardPage,
  })),
);
const AdminStoresPage = lazy(() =>
  import('../features/admin/AdminStoresPage.tsx').then((m) => ({
    default: m.AdminStoresPage,
  })),
);
const AdminNewStorePage = lazy(() =>
  import('../features/admin/AdminNewStorePage.tsx').then((m) => ({
    default: m.AdminNewStorePage,
  })),
);
const AdminStoreDetailPage = lazy(() =>
  import('../features/admin/AdminStoreDetailPage.tsx').then((m) => ({
    default: m.AdminStoreDetailPage,
  })),
);
const AdminUsersPage = lazy(() =>
  import('../features/admin/AdminUsersPage.tsx').then((m) => ({
    default: m.AdminUsersPage,
  })),
);
const AdminNewUserPage = lazy(() =>
  import('../features/admin/AdminNewUserPage.tsx').then((m) => ({
    default: m.AdminNewUserPage,
  })),
);
const AdminUserDetailPage = lazy(() =>
  import('../features/admin/AdminUserDetailPage.tsx').then((m) => ({
    default: m.AdminUserDetailPage,
  })),
);
const StoresDirectoryPage = lazy(() =>
  import('../features/stores/StoresDirectoryPage.tsx').then((m) => ({
    default: m.StoresDirectoryPage,
  })),
);
const OwnerDashboardPage = lazy(() =>
  import('../features/owner/OwnerDashboardPage.tsx').then((m) => ({
    default: m.OwnerDashboardPage,
  })),
);
const OwnerRatingsPage = lazy(() =>
  import('../features/owner/OwnerRatingsPage.tsx').then((m) => ({
    default: m.OwnerRatingsPage,
  })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const RouteFallback: React.FC = () => (
  <div className="py-12 flex items-center justify-center">
    <div className="h-7 w-7 animate-spin rounded-full border-3 border-[#E5E7EB] border-t-[#0F766E]" />
  </div>
);

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route
                  path="/login"
                  element={
                    <PublicOnlyRoute>
                      <LoginPage />
                    </PublicOnlyRoute>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <PublicOnlyRoute>
                      <RegisterPage />
                    </PublicOnlyRoute>
                  }
                />

                {/* Shared Authenticated Account Route */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/account/password" element={<ChangePasswordPage />} />
                </Route>

                {/* System Administrator Routes */}
                <Route element={<ProtectedRoute allowedRoles={['SYSTEM_ADMIN']} />}>
                  <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                  <Route path="/admin/stores" element={<AdminStoresPage />} />
                  <Route path="/admin/stores/new" element={<AdminNewStorePage />} />
                  <Route path="/admin/stores/:storeId" element={<AdminStoreDetailPage />} />
                  <Route path="/admin/users" element={<AdminUsersPage />} />
                  <Route path="/admin/users/new" element={<AdminNewUserPage />} />
                  <Route path="/admin/users/:userId" element={<AdminUserDetailPage />} />
                </Route>

                {/* Normal User Routes */}
                <Route element={<ProtectedRoute allowedRoles={['NORMAL_USER']} />}>
                  <Route path="/stores" element={<StoresDirectoryPage />} />
                </Route>

                {/* Store Owner Routes */}
                <Route element={<ProtectedRoute allowedRoles={['STORE_OWNER']} />}>
                  <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
                  <Route path="/owner/ratings" element={<OwnerRatingsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
};
