# ArvestCart — Super Admin Implementation Changelog

## Files Created
- `src/domain/entitlements.ts` — `PLATFORM_FEATURES` catalog, `ALL_PERMISSIONS`, dependency validation (`validateFeatureToggle`), `isFeatureEnabledForClient`, and `hasUserPermission`.
- `src/pages/superadmin/SuperAdminDashboardPage.tsx` — Platform overview, Gross Order Value vs. Refunds vs. Net Sales, order status counts, client-wise revenue bar chart & breakdown, and date range filters.
- `src/pages/superadmin/ClientsPage.tsx` — Client list, onboarding modal, and Client Details view (`/super-admin/clients/:id`).
- `src/pages/superadmin/AdminAccountsPage.tsx` — Client-scoped Admin creation, editing, granular permission assignment, activation/deactivation, and password recovery trigger.
- `src/pages/superadmin/FeatureManagementPage.tsx` — Per-client feature entitlement switches with dependency enforcement and audit trail.
- `src/pages/superadmin/AuditLogsPage.tsx` — Audit log viewer & report generator (`/super-admin/audit-logs`, `/super-admin/audit-reports`) with 3m/6m/1y/custom filters, CSV export, and PDF print export.

## Files Modified
- `src/types/index.ts` — Added `super_admin` role, `PermissionKey`, `FeatureKey`, `Client`, `FeatureDefinition`, `ClientFeatureEntitlement`, `AuditLog`, and `clientId` fields.
- `src/data/mockData.ts` — Added `USR-000` (`superadmin@arvestcart.in`), `INITIAL_CLIENTS`, `INITIAL_ENTITLEMENTS`, and `INITIAL_AUDIT_LOGS`.
- `src/context/AppContext.tsx` — Added `clients`, `entitlements`, `auditLogs`, `recordAuditLog`, `addClient`, `updateClient`, `createAdminAccount`, `updateAdminAccount`, and `toggleClientFeature`.
- `src/components/auth/RouteGuards.tsx` — Enforced `allowedRoles`, `requiredFeature`, and `requiredPermission`.
- `src/components/layout/Sidebar.tsx` & `src/components/layout/Header.tsx` — Dedicated Super Admin navigation, removed global Customers & Warehouse setup from Admin sidebar, and filtered Admin/Supervisor links by client feature entitlements.
- `src/pages/dashboard/DashboardPage.tsx`, `src/pages/settings/SettingsPage.tsx`, `src/pages/auth/AuthPages.tsx`, `src/App.tsx` — Wired Super Admin dashboard/routes, restricted Admin staff creation to `supervisor`, and added Super Admin demo quick-login.
