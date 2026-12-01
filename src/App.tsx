import React, { lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { NetworkProvider } from './context/NetworkContext';
import { ToastContainer } from './components/ui/ToastContainer';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ProtectedRoute } from './components/auth/RouteGuards';
import { AppLayout } from './components/layout/AppLayout';
import {
  ForgotPasswordPage,
  LoginPage,
  ResetPasswordPage,
} from './pages/auth/AuthPages';

const DashboardPage = lazy(() =>
  import('./pages/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const OrdersPage = lazy(() =>
  import('./pages/orders/OrdersPage').then((m) => ({ default: m.OrdersPage }))
);
const ProductsPage = lazy(() =>
  import('./pages/products/ProductsPage').then((m) => ({ default: m.ProductsPage }))
);
const ProductFormPage = lazy(() =>
  import('./pages/products/ProductFormPage').then((m) => ({ default: m.ProductFormPage }))
);
const InventoryPage = lazy(() =>
  import('./pages/inventory/InventoryPage').then((m) => ({ default: m.InventoryPage }))
);
const CategoriesPage = lazy(() =>
  import('./pages/categories/CategoriesPage').then((m) => ({ default: m.CategoriesPage }))
);
const PricingPage = lazy(() =>
  import('./pages/pricing/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const AppVisibilityPage = lazy(() =>
  import('./pages/visibility/AppVisibilityPage').then((m) => ({ default: m.AppVisibilityPage }))
);
const FarmersPage = lazy(() =>
  import('./pages/farmers/FarmersPage').then((m) => ({ default: m.FarmersPage }))
);
const CustomersPage = lazy(() =>
  import('./pages/customers/CustomersPage').then((m) => ({ default: m.CustomersPage }))
);
const DeliveryPartnersPage = lazy(() =>
  import('./pages/delivery/DeliveryPartnersPage').then((m) => ({
    default: m.DeliveryPartnersPage,
  }))
);
const DeliveryOperationsPage = lazy(() =>
  import('./pages/delivery/DeliveryOperationsPage').then((m) => ({
    default: m.DeliveryOperationsPage,
  }))
);
const DeliverySchedulingPage = lazy(() =>
  import('./pages/delivery/DeliverySchedulingPage').then((m) => ({
    default: m.DeliverySchedulingPage,
  }))
);
const DispatchCenterPage = lazy(() =>
  import('./pages/dispatch/DispatchCenterPage').then((m) => ({ default: m.DispatchCenterPage }))
);
const OffersPage = lazy(() =>
  import('./pages/offers/OffersPage').then((m) => ({ default: m.OffersPage }))
);
const ReturnsPage = lazy(() =>
  import('./pages/returns/ReturnsPage').then((m) => ({ default: m.ReturnsPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/notifications/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  }))
);
const ReportsPage = lazy(() =>
  import('./pages/reports/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/settings/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <NetworkProvider>
          <AppProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DashboardPage />} />

                  {/* Admin Only Routes */}
                  <Route
                    path="orders"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <OrdersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="farmers"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <FarmersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="customers"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <CustomersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="delivery-partners"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <DeliveryPartnersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="delivery-ops"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <DeliveryOperationsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="delivery-scheduling"
                    element={
                      <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
                        <DeliverySchedulingPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="dispatch-center"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <DispatchCenterPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="offers"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <OffersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="returns"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <ReturnsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="notifications"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <NotificationsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="settings"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <SettingsPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Shared Admin + Supervisor Routes */}
                  <Route path="products" element={<ProductsPage />} />
                  <Route path="products/new" element={<ProductFormPage />} />
                  <Route path="products/:id/edit" element={<ProductFormPage />} />
                  <Route path="inventory" element={<InventoryPage />} />
                  <Route path="categories" element={<CategoriesPage />} />
                  <Route path="pricing" element={<PricingPage />} />
                  <Route path="visibility" element={<AppVisibilityPage />} />
                  <Route path="reports" element={<ReportsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <ToastContainer />
            </BrowserRouter>
        </AppProvider>
        </NetworkProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
