# ArvestCart — Super Admin Architecture Analysis

**Date:** December 2, 2026  
**Codebase:** `/Users/deepak/ArvestCart` (React 19 + TypeScript + Vite 6 + Tailwind CSS v4)

---

## 1. Current Architecture & Persistence Model
- **Application Type:** Frontend-only SPA (`src/App.tsx`, `src/context/AppContext.tsx`, `src/data/mockData.ts`). There is no live backend API server or SQL/NoSQL database in this workspace; state is held in React `useState` inside `AppProvider` with `localStorage` persistence for the authenticated session (`arvestcart_user`).
- **Authentication & Guards:**
  - `src/pages/auth/AuthPages.tsx`: Email/password login + Demo Admin / Demo Supervisor quick access.
  - `src/components/auth/RouteGuards.tsx`: `ProtectedRoute` checks `currentUser` and `allowedRoles?: UserRole[]`.
- **Current Roles (`src/types/index.ts`):** `UserRole = 'admin' | 'supervisor'`. No `super_admin` role, no `clientId` tenant isolation, and no granular `PermissionKey` model exist yet.

## 2. Existing Module Ownership (Before Refactor)
| Module / Route | Current Owner | Notes |
| :--- | :--- | :--- |
| `/` (`DashboardPage.tsx`) | Admin (`AdminDashboard`), Supervisor (`SupervisorDashboard`) | No Super Admin platform overview or multi-client revenue view |
| `/customers` (`CustomersPage.tsx`) | Admin only | Global customer list with no `clientId` scoping |
| `/delivery-ops` (`DeliveryOperationsPage.tsx`) | Admin only | Warehouse & Service Area Management (4 hubs, Haversine radius) |
| `/delivery-scheduling` (`DeliverySchedulingPage.tsx`) | Admin (write), Supervisor (view) | Delivery slots, weekly schedules, Fast Delivery |
| `/dispatch-center` (`DispatchCenterPage.tsx`) | Admin only | Order-to-partner dispatch |
| `/orders`, `/farmers`, `/delivery-partners`, `/offers`, `/returns`, `/notifications`, `/settings` | Admin only | Note: `SettingsPage.tsx` currently allows Admin to create `admin` accounts |
| `/products`, `/inventory`, `/categories`, `/pricing`, `/reports` | Admin + Supervisor | Supervisor has restricted tabs on `ReportsPage.tsx` |
| `/visibility` | Supervisor only | App Visibility & Preview |

## 3. Target Role Hierarchy & Module Separation
- **Super Admin (`super_admin`) — Platform Owner:**
  - Dedicated navigation: Platform Dashboard, Revenue Analytics, Clients & Client Details, Admin Accounts & Permissions, Platform Customer Management, Warehouse & Service Area Management, Feature Management (Client Entitlements), Audit Logs, and Audit Log Reports.
- **Admin (`admin`) — Client Business Operator:**
  - Operates within their assigned `clientId`, restricted to features enabled for their client **and** permissions granted to their account.
  - Cannot create `admin` or `super_admin` accounts, cannot toggle platform features, cannot access global customer directory or platform audit logs, and cannot access another client's data.
- **Supervisor (`supervisor`) — Restricted Operations:**
  - Preserves existing operational scope (`Dashboard`, `Products`, `Inventory`, `Categories`, `Pricing`, `App Visibility`, `Delivery Scheduling` read-only, `Reports` operational tabs), subject to client feature entitlements.

## 4. Features Migrating from Admin to Super Admin
1. **Customer Management (`/super-admin/customers` & `/super-admin/customers/:id`):** Platform-level customer directory with `clientId` association, order/return metrics, and privacy-respecting access control.
2. **Warehouse & Service Area Management (`/super-admin/warehouses` & `/super-admin/service-areas`):** Reuses `WarehouseMapPicker` and `src/domain/warehouses.ts` with `clientId` association; removed from Admin sidebar navigation.
3. **Admin Account Creation & Permissions (`/super-admin/admins`):** Moved out of Admin `SettingsPage.tsx` into Super Admin; Admin `SettingsPage` retains only Supervisor account creation within the Admin's own client.

## 5. New Super Admin Modules & Security Requirements
- **Client Management:** `Client` entity (`id`, `name`, `businessName`, `contactPerson`, `phone`, `email`, `address`, `status`, `packageName`, `createdAt`) + Client Details page showing assigned Admins/Supervisors, enabled/disabled features, and live client activity summary.
- **Feature Entitlement Model:** Distinct layers: (1) Platform Feature Catalog with dependency graph, (2) Client Feature Entitlements (`clientId` ↔ `featureKey`), (3) User Permissions (`PermissionKey[]` per Admin/Supervisor).
- **Tamper-Resistant Audit Logs & Reports:** Structured `AuditLog` (`auditId`, `actorId`, `actorName`, `actorRole`, `action`, `module`, `entityType`, `entityId`, `clientId`, `previousValue`, `newValue`, `timestamp`) — append-only, no edit/delete UI for Admin/Supervisor, no passwords/tokens logged, supporting 3-month, 6-month, yearly, and custom date range exports (CSV & PDF).
- **Backend & Security Risks:** Because this workspace is frontend-only, tenant isolation, RBAC, feature checks, and audit timestamps are enforced in the React domain/context layer here, and **must** be mirrored by server-side middleware, PostgreSQL Row-Level Security / `WHERE client_id = ?` scoping, and backend-generated audit records in production.
