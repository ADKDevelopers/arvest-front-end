# ArvestCart — Super Admin Migration Plan

## Phase 1 — Role, Client & Permission Foundation
- Extend `UserRole` in `src/types/index.ts` to `'super_admin' | 'admin' | 'supervisor'`.
- Define `PermissionKey`, `Client`, `FeatureKey`, `FeatureDefinition`, `ClientFeatureEntitlement`, and `AuditLog` types.
- Add `clientId` to `AuthUser`, `Customer`, `Warehouse`, and `Order` (preserving backward compatibility with existing seed data).
- Upgrade `ProtectedRoute` in `src/components/auth/RouteGuards.tsx` to enforce `allowedRoles`, `requiredFeature`, and `requiredPermission`.
- Separate `Sidebar.tsx` navigation cleanly for `super_admin`, `admin`, and `supervisor`.

## Phase 2 — Super Admin Dashboard & Revenue Analytics
- Implement `SuperAdminDashboardPage.tsx` and `RevenueAnalyticsPage.tsx` computing Gross Order Value, Refunds, Net Sales, Completed/Cancelled/Returned counts, AOV, and Client-wise contribution directly from `orders`, `returns`, and `clients` with Today / 7d / 30d / Monthly / Yearly / Custom range filters.

## Phase 3 — Client & Admin Management
- Implement `ClientsPage.tsx` and `ClientDetailsPage.tsx`.
- Implement `AdminAccountsPage.tsx` for creating/editing Admins, assigning them to a client, assigning granular permissions, activating/deactivating, and initiating password recovery.
- Restrict `SettingsPage.tsx` so Admins can only create `supervisor` accounts for their own client.

## Phase 4 — Move Existing Platform Modules to Super Admin
- Expose `CustomersPage` (extended with `clientId` filter, return count, and Customer Details route) under `/super-admin/customers` and `/super-admin/customers/:id`.
- Expose Warehouse & Service Area Management under `/super-admin/warehouses` and `/super-admin/service-areas` reusing `WarehouseMapPicker` and `src/domain/warehouses.ts`.
- Remove global Customers and Warehouse setup from ordinary Admin sidebar navigation; preserve `DeliveryOperationsPage` / `DispatchCenterPage` / `OrdersPage` workflows without breaking existing order references.

## Phase 5 — Feature Management & Entitlements
- Implement `src/domain/entitlements.ts` with feature catalog, dependency validation (e.g., `fast_delivery` requires `delivery_scheduling` and `warehouse_management`; `batch_assignment` requires `dispatch_center`), and `FeatureManagementPage.tsx` (`/super-admin/features`).
- Enforce entitlements in `Sidebar.tsx` and `ProtectedRoute`.

## Phase 6 & 7 — Audit Logs & Report Generation
- Record structured `AuditLog` entries on all Super Admin & sensitive actions in `AppContext.tsx` (without storing passwords/tokens).
- Implement `AuditLogsPage.tsx` (`/super-admin/audit-logs`) and `AuditReportsPage.tsx` (`/super-admin/audit-reports`) with 3-month, 6-month, yearly, and custom date range filters, CSV export, and printable PDF report generation.

## Phase 8 — Final Validation & Deliverables
- Run `npm run build` (`tsc -b && vite build`) after implementation.
- Deliver `ARVESTCART_SUPER_ADMIN_API_REQUIREMENTS.md`, `ARVESTCART_SUPER_ADMIN_DATABASE_REQUIREMENTS.md`, `ARVESTCART_SUPER_ADMIN_PERMISSION_MATRIX.md`, `ARVESTCART_SUPER_ADMIN_IMPLEMENTATION_CHANGELOG.md`, and `ARVESTCART_SUPER_ADMIN_FINAL_VALIDATION_REPORT.md`.
