# ArvestCart — Super Admin API Requirements

**Note on Architecture:** `/Users/deepak/ArvestCart` is currently a frontend-only React + Vite application (`AppContext`). All client-side state transitions and validation rules are implemented in the frontend; the REST API contracts below define the required backend endpoints for production multi-tenant persistence.

| Endpoint | Method | Status | Purpose | Auth / RBAC |
| :--- | :--- | :--- | :--- | :--- |
| `/api/super-admin/revenue` | `GET` | **Required (Backend)** | Compute platform Gross Order Value, Refunds, Net Sales, AOV, and client-wise contribution by date range | `super_admin` |
| `/api/super-admin/clients` | `GET`, `POST` | **Required (Backend)** | List all SaaS clients and onboard new clients | `super_admin` |
| `/api/super-admin/clients/:id` | `GET`, `PATCH` | **Required (Backend)** | Fetch Client Details (assigned admins, entitlements, activity) and update status/package | `super_admin` |
| `/api/super-admin/admins` | `GET`, `POST` | **Required (Backend)** | List and create client-scoped Admin accounts with explicit `PermissionKey[]` | `super_admin` |
| `/api/super-admin/admins/:id` | `PATCH` | **Required (Backend)** | Edit Admin, reassign client, update permissions, activate/deactivate | `super_admin` |
| `/api/super-admin/admins/:id/reset-password` | `POST` | **Required (Backend)** | Trigger secure password recovery flow | `super_admin` |
| `/api/super-admin/features` | `GET` | **Required (Backend)** | List platform feature catalog + per-client entitlements | `super_admin` |
| `/api/super-admin/clients/:id/features/:featureKey` | `PUT` | **Required (Backend)** | Enable/disable feature with dependency validation + audit log write | `super_admin` |
| `/api/super-admin/customers` | `GET` | **Required (Backend)** | Platform-wide customer list with `clientId` filter, pagination, and order/return metrics | `super_admin` |
| `/api/super-admin/warehouses` | `GET`, `POST`, `PATCH` | **Required (Backend)** | Platform warehouse & service radius management across all clients | `super_admin` |
| `/api/super-admin/audit-logs` | `GET` | **Required (Backend)** | Query immutable audit logs by period (`3m`, `6m`, `1y`, `custom`), actor, role, module, client | `super_admin` |
| `/api/super-admin/audit-logs/export` | `GET` | **Required (Backend)** | Export filtered audit report (PDF / CSV) | `super_admin` |
| `/api/client/*` (existing Admin/Supervisor routes) | `*` | **Modify (Backend)** | Enforce `req.user.clientId` tenant isolation, `ClientFeatureEntitlement`, and `PermissionKey` middleware | `admin`, `supervisor` |
