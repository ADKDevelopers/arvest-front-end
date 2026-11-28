# ArvestCart Admin & Supervisor — Complete API Requirement Specification

**Version:** 1.0  
**Project Path:** `/Users/deepak/ArvestCart`  
**Scope:** Complete Admin & Supervisor Web Application (18 Routes, 16 Functional Modules)

---

## 1. Executive Summary & API Count Breakdown

An audit of the existing ArvestCart Admin & Supervisor React/TypeScript codebase confirms that **all data is currently driven by in-memory mock datasets (`src/data/mockData.ts`, `src/data/dispatchMockData.ts`) and React Context (`src/context/AppContext.tsx`)**, with `localStorage` persistence only for demo auth (`arvestcart_user`) and theme (`arvestcart_theme`). **Zero live backend APIs are currently connected.**

To transition the complete Admin and Supervisor web application to production, **59 unique REST API endpoints** and **4 external third-party service integrations** are required.

| Category | API Count |
|---|---:|
| **Total unique endpoints** | **59** |
| Shared Admin / Supervisor | 26 |
| Admin-only | 33 |
| Supervisor-only | 0 |
| Existing live endpoints | 0 |
| Missing endpoints (to develop) | 59 |
| External third-party integrations | 4 |

> **Why Supervisor-only = 0:** Every module accessible to the Supervisor (`Dashboard`, `Products`, `Inventory`, `Categories`, `Pricing`, `App Visibility`, `Reports`) is also accessible to the Admin. Role-based authorization scopes data (e.g., `GET /api/v1/reports` restricts Supervisors to `product_performance` and `inventory` report types, and `GET /api/v1/dashboard/summary` omits financial/customer KPIs for Supervisors).

---

## 2. Existing Website Architecture & Mock-to-API Gap Analysis

- **Frontend Stack:** React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Framer Motion, Recharts, React Hook Form + Zod.
- **State & Auth:** `AppContext.tsx` simulates login (`login`, `loginAsRole`), order transitions, partner assignment, stock adjustments, vendor creation, offer CRUD, return/refund transitions, notifications, and settings.
- **UI Patterns Requiring Backend Support:**
  - **Custom Searchable Selection Dialogs (`SelectionField`):** Replaces all native `<select>` controls. Powered by existing paginated/searchable resource endpoints (`GET /api/v1/vendors`, `GET /api/v1/products`, `GET /api/v1/categories`, `GET /api/v1/delivery-partners`, `GET /api/v1/orders`).
  - **File Uploads (`FileUploadField`):** Delivery Partner Profile Photo, Driving License, RC, Aadhaar, Vehicle Registration Proof, Product Images, and Category Images currently use `URL.createObjectURL(file)` in memory and require a real multipart upload endpoint + private signed URLs for sensitive KYC docs.
  - **CSV Exports:** Orders and Reports currently export client-side arrays; production requires server-side streaming CSV endpoints for full filtered datasets.

---

## 3. Complete API Endpoint Inventory (59 Unique Endpoints)

### 3.1 Authentication & Security (7 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| AUTH-01 | User Login | POST | `/api/v1/auth/login` | Shared | Critical | Missing |
| AUTH-02 | User Logout | POST | `/api/v1/auth/logout` | Shared | Critical | Missing |
| AUTH-03 | Refresh Token | POST | `/api/v1/auth/refresh` | Shared | Critical | Missing |
| AUTH-04 | Current Session Profile | GET | `/api/v1/auth/me` | Shared | Critical | Missing |
| AUTH-05 | Forgot Password | POST | `/api/v1/auth/forgot-password` | Shared | High | Missing |
| AUTH-06 | Reset Password | POST | `/api/v1/auth/reset-password` | Shared | High | Missing |
| AUTH-07 | Change Password | POST | `/api/v1/auth/change-password` | Shared | Medium | Missing |

### 3.2 Dashboard & Analytics (2 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| DASH-01 | Role-Scoped Dashboard Summary | GET | `/api/v1/dashboard/summary` | Shared | Critical | Missing |
| DASH-02 | Revenue & Order Analytics | GET | `/api/v1/dashboard/revenue-analytics` | Admin | High | Missing |

### 3.3 Customer Management (2 Endpoints)
*(Note: Wallet, Deactivate, and Wishlist were removed from Customer UI.)*

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| CUST-01 | List Customers | GET | `/api/v1/customers` | Admin | High | Missing |
| CUST-02 | Customer Details & Orders | GET | `/api/v1/customers/:id` | Admin | High | Missing |

### 3.4 Vendor Management (4 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| VEND-01 | List / Search Vendors | GET | `/api/v1/vendors` | Shared | Critical | Missing |
| VEND-02 | Vendor Details & Supplies | GET | `/api/v1/vendors/:id` | Admin | High | Missing |
| VEND-03 | Create Vendor & Supplies | POST | `/api/v1/vendors` | Admin | High | Missing |
| VEND-04 | Update Vendor / Status | PATCH | `/api/v1/vendors/:id` | Admin | High | Missing |

### 3.5 Delivery Partner Management (5 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| DLV-01 | List Delivery Partners | GET | `/api/v1/delivery-partners` | Admin | Critical | Missing |
| DLV-02 | Partner Profile & KYC | GET | `/api/v1/delivery-partners/:id` | Admin | High | Missing |
| DLV-03 | Create Delivery Partner | POST | `/api/v1/delivery-partners` | Admin | High | Missing |
| DLV-04 | Approve / Reject / Suspend | PATCH | `/api/v1/delivery-partners/:id/approval` | Admin | Critical | Missing |
| DLV-05 | Update Partner Availability | PATCH | `/api/v1/delivery-partners/:id/availability` | Admin | High | Missing |

### 3.6 Order Management (5 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| ORD-01 | List Orders | GET | `/api/v1/orders` | Admin | Critical | Missing |
| ORD-02 | Order Details & Timeline | GET | `/api/v1/orders/:id` | Admin | Critical | Missing |
| ORD-03 | Update Order Status | PATCH | `/api/v1/orders/:id/status` | Admin | Critical | Missing |
| ORD-04 | Assign / Reassign Partner | POST | `/api/v1/orders/:id/assign-partner` | Admin | Critical | Missing |
| ORD-05 | Export Orders CSV | GET | `/api/v1/orders/export` | Admin | Medium | Missing |

### 3.7 Dispatch Center (2 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| DISP-01 | Dispatch Queue & KPIs | GET | `/api/v1/dispatch/queue` | Admin | Critical | Missing |
| DISP-02 | Assignment Activity Log | GET | `/api/v1/dispatch/activities` | Admin | High | Missing |

### 3.8 Products & App Visibility (4 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| PRD-01 | List / Search Products | GET | `/api/v1/products` | Shared | Critical | Missing |
| PRD-02 | Product Details | GET | `/api/v1/products/:id` | Shared | High | Missing |
| PRD-03 | Create Product | POST | `/api/v1/products` | Shared | Critical | Missing |
| PRD-04 | Update Product / Visibility | PATCH | `/api/v1/products/:id` | Shared | Critical | Missing |

### 3.9 Categories (3 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| CAT-01 | List Categories | GET | `/api/v1/categories` | Shared | High | Missing |
| CAT-02 | Create Category | POST | `/api/v1/categories` | Shared | Medium | Missing |
| CAT-03 | Update / Reorder Category | PATCH | `/api/v1/categories/:id` | Shared | Medium | Missing |

### 3.10 Inventory & Movement History (3 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| INV-01 | Inventory Overview & Stock | GET | `/api/v1/inventory` | Shared | Critical | Missing |
| INV-02 | Adjust Stock (Transactional) | POST | `/api/v1/inventory/adjustments` | Shared | Critical | Missing |
| INV-03 | Inventory Movement History | GET | `/api/v1/inventory/movements` | Shared | High | Missing |

### 3.11 Pricing Management (1 Endpoint)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| PRC-01 | Update Product Pricing | PATCH | `/api/v1/products/:id/pricing` | Shared | High | Missing |

### 3.12 Offers & Discounts (4 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| OFR-01 | List Offers | GET | `/api/v1/offers` | Admin | Medium | Missing |
| OFR-02 | Create Offer | POST | `/api/v1/offers` | Admin | Medium | Missing |
| OFR-03 | Update / Toggle Offer | PATCH | `/api/v1/offers/:id` | Admin | Medium | Missing |
| OFR-04 | Delete Offer | DELETE | `/api/v1/offers/:id` | Admin | Low | Missing |

### 3.13 Returns & Refunds (3 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| RET-01 | List Return Requests | GET | `/api/v1/returns` | Admin | High | Missing |
| RET-02 | Return Details & Photos | GET | `/api/v1/returns/:id` | Admin | High | Missing |
| RET-03 | Process Return / Refund | PATCH | `/api/v1/returns/:id/status` | Admin | High | Missing |

### 3.14 Notifications & Activity Logs (5 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| NTF-01 | List Notifications | GET | `/api/v1/notifications` | Shared | Medium | Missing |
| NTF-02 | Mark Notification Read | PATCH | `/api/v1/notifications/:id/read` | Shared | Medium | Missing |
| NTF-03 | Mark All Read | PATCH | `/api/v1/notifications/read-all` | Shared | Medium | Missing |
| NTF-04 | Broadcast Announcement | POST | `/api/v1/notifications/broadcast` | Admin | Medium | Missing |
| ACT-01 | List Activity Audit Logs | GET | `/api/v1/activity-logs` | Admin | Low | Missing |

### 3.15 Reports & Analytics (2 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| RPT-01 | Generate Report Data | GET | `/api/v1/reports` | Shared (Scoped) | Medium | Missing |
| RPT-02 | Export Report CSV | GET | `/api/v1/reports/export` | Shared (Scoped) | Medium | Missing |

### 3.16 Settings & Staff Management (5 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| SET-01 | Get System Settings | GET | `/api/v1/settings` | Admin | Medium | Missing |
| SET-02 | Update System Settings | PATCH | `/api/v1/settings` | Admin | Medium | Missing |
| USR-01 | List Staff Accounts | GET | `/api/v1/staff-users` | Admin | Medium | Missing |
| USR-02 | Create Staff Account | POST | `/api/v1/staff-users` | Admin | Medium | Missing |
| USR-03 | Toggle Staff Status | PATCH | `/api/v1/staff-users/:id/status` | Admin | Medium | Missing |

### 3.17 File Uploads & Protected Documents (2 Endpoints)

| API ID | API Name | Method | Endpoint | Access | Priority | Status |
|---|---|---|---|---|---|---|
| FILE-01 | Upload Media / Document | POST | `/api/v1/uploads` | Shared | Critical | Missing |
| FILE-02 | Get Signed Document URL | GET | `/api/v1/documents/:id/signed-url` | Admin | Critical | Missing |

---

## 4. Key Request & Response Specifications

### `POST /api/v1/auth/login`
- **Request:** `{ "email": "admin@arvestcart.in", "password": "string", "rememberMe": true }`
- **Response:** `{ "success": true, "data": { "accessToken": "jwt", "refreshToken": "jwt", "user": { "id": "USR-001", "name": "Arjun Deshmukh", "role": "admin", "avatar": "..." } } }`

### `GET /api/v1/vendors`
- **Query Params:** `page`, `limit`, `search`, `status`, `datePreset` (`all|today|7d|30d|month|custom`), `startDate`, `endDate`
- **Response:** `{ "success": true, "data": { "items": [...], "pagination": { "page": 1, "limit": 20, "totalItems": 4, "totalPages": 1 } } }`

### `POST /api/v1/orders/:id/assign-partner`
- **Request:** `{ "partnerId": "DP-101", "action": "Assigned" }` (`Assigned` or `Reassigned`)
- **Backend Logic (Transactional):** Verify order is assignable, lock & verify partner `approvalStatus === 'Approved'` and `availability === 'Available'`, update `orders` (`status = 'Assigned'`, `assignedPartnerId`, `assignedAt`), increment new partner's `assignedOrders` (and decrement previous partner on reassign), insert `assignment_activities` + `activity_logs`, trigger push/SMS notification to partner.

### `POST /api/v1/inventory/adjustments`
- **Request:** `{ "productId": "PRD-001", "type": "Stock received", "quantity": 25, "unit": "Kg", "reason": "Morning harvest", "notes": "Grade A" }`
- **Backend Logic (Transactional):** Convert/validate unit (`Kg`, `Grams`, `Packet`), lock product row, compute `previousStock` and `newStock >= 0`, update `products.stockQuantity` & `status` (`Out of Stock` if 0), insert `inventory_movements`, insert `activity_logs`.

### `POST /api/v1/uploads` & `GET /api/v1/documents/:id/signed-url`
- **Accepted Types:** Images (`jpg`, `png`, `webp`) for profile/product/category; `pdf`, `doc`, `docx`, `jpg`, `png` for DL, RC, Aadhaar, Vehicle Proof. Max `5 MB`.
- **Security:** Sensitive KYC documents (Aadhaar, DL, RC) are stored in a **private** S3/GCS bucket with server-side encryption; `FILE-02` issues short-lived (e.g. 5-minute) signed URLs to `admin` users only and logs access in `activity_logs`.

---

## 5. Database Entities & Relationships

1. **`staff_users`** (`id` PK, `name`, `email` UNIQUE, `password_hash`, `role` ENUM `admin|supervisor`, `phone`, `avatar_url`, `status`)
2. **`customers`** (`id` PK, `name`, `phone` UNIQUE, `email`, `referral_code` UNIQUE, `referrals_count`, `status`, `created_at`) + **`customer_addresses`** (`id` PK, `customer_id` FK)
3. **`vendors`** (`id` PK, `name`, `phone` UNIQUE, `email`, `address`, `village`, `district`, `state`, `pincode`, `bank_account_encrypted`, `ifsc_code`, `vendor_code` UNIQUE, `status`, `joined_date`) + **`vendor_product_supplies`** (`id` PK, `vendor_id` FK, `product_name`, `category`, `purchase_price`, `unit`, `supply_quantity`, `supply_frequency`, `quality_grade` ENUM `Grade A|Grade B|Grade C`)
4. **`categories`** (`id` PK, `name`, `slug` UNIQUE, `description`, `image_url`, `is_visible`, `sort_order`)
5. **`products`** (`id` PK, `sku` UNIQUE, `name`, `description`, `category_id` FK, `vendor_id` FK, `purchase_price`, `selling_price`, `mrp`, `unit`, `unit_weight_label`, `stock_quantity`, `reserved_stock`, `min_stock_alert`, `is_available`, `is_featured`, `show_on_customer_app`, `status`, `expiry_days_left`) + **`price_history`** (`id` PK, `product_id` FK, `old_price`, `new_price`, `updated_by` FK)
6. **`inventory_movements`** (`id` PK, `product_id` FK, `type`, `quantity_change`, `unit`, `previous_stock`, `new_stock`, `reason`, `notes`, `performed_by` FK, `created_at`)
7. **`delivery_partners`** (`id` PK, `name`, `phone` UNIQUE, `email`, `avatar_url`, `zone`, `vehicle_number` UNIQUE, `driving_license`, `rc_number`, `aadhaar_masked`, `approval_status`, `availability`, `assigned_orders`, `completed_today`, `rating`) + **`uploaded_documents`** (`id` PK, `entity_type`, `entity_id`, `doc_type`, `storage_key`, `file_name`, `mime_type`, `size_bytes`, `verified`)
8. **`orders`** (`id` PK, `customer_id` FK, `delivery_partner_id` FK nullable, `delivery_address`, `location_area`, `item_subtotal`, `delivery_fee`, `discount`, `final_amount`, `payment_method`, `payment_status`, `transaction_ref`, `order_status`, `priority`, `assigned_at`, `created_at`, `ready_at`) + **`order_items`** (`id` PK, `order_id` FK, `product_id` FK, `quantity`, `unit_price`, `subtotal`) + **`assignment_activities`** (`id` PK, `order_id` FK, `partner_id` FK, `action`, `assigned_by` FK, `assigned_at`)
9. **`offers`** (`id` PK, `name`, `code` UNIQUE, `discount_type`, `discount_value`, `min_order_amount`, `max_discount`, `start_date`, `end_date`, `usage_count`, `usage_limit`, `is_active`)
10. **`return_requests`** (`id` PK, `order_id` FK, `customer_id` FK, `product_id` FK, `quantity`, `reason`, `description`, `refund_amount`, `status`, `created_at`)
11. **`notifications`**, **`activity_logs`**, **`app_settings`**

---

## 6. Recommended Implementation Roadmap

- **Phase 1 — Foundation & Core Catalog (21 APIs):** Auth (`AUTH-01` to `AUTH-07`), Uploads (`FILE-01`, `FILE-02`), Categories (`CAT-01` to `CAT-03`), Vendors (`VEND-01` to `VEND-04`), Products (`PRD-01` to `PRD-04`), Dashboard Summary (`DASH-01`).
- **Phase 2 — Orders, Dispatch & Inventory Workflows (21 APIs):** Orders (`ORD-01` to `ORD-05`), Dispatch (`DISP-01`, `DISP-02`), Delivery Partners (`DLV-01` to `DLV-05`), Inventory & Movements (`INV-01` to `INV-03`), Pricing (`PRC-01`), Customers (`CUST-01`, `CUST-02`), Returns (`RET-01` to `RET-03`).
- **Phase 3 — Growth, Intelligence & Admin Config (17 APIs):** Offers (`OFR-01` to `OFR-04`), Notifications & Audit (`NTF-01` to `NTF-04`, `ACT-01`), Reports & Analytics (`DASH-02`, `RPT-01`, `RPT-02`), Settings & Staff (`SET-01`, `SET-02`, `USR-01` to `USR-03`).
