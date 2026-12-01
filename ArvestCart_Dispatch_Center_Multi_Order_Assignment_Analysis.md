# ArvestCart – Dispatch Center Enhancement: Multi-Order Batch Assignment & Dynamic Delivery Partner Capacity
## Full Project Analysis and Technical Feasibility Report (Read-Only)

**Date:** December 1, 2026  
**Target Codebase:** `/Users/deepak/ArvestCart` (Admin & Supervisor Web Application)  
**Scope:** Read-only architectural analysis, feasibility assessment, and implementation blueprint. No source code, database schemas, or configurations were modified.

---

## A. Executive Summary

- **Current Assignment Behavior:** In [`src/pages/dispatch/DispatchCenterPage.tsx`](src/pages/dispatch/DispatchCenterPage.tsx), dispatching operates strictly as a **1-order-to-1-delivery-partner** workflow (`selectedOrderId: string | null` paired with `selectedPartnerId: string | null`) backed by local component state initialized from [`src/data/dispatchMockData.ts`](src/data/dispatchMockData.ts). Similarly, [`src/context/AppContext.tsx`](src/context/AppContext.tsx) exposes `assignDeliveryPartner(orderId: string, partnerId: string)` for single-order assignment.
- **Proposed Enhancement:** Upgrade Dispatch Center to support **multi-order batch assignment** (grouping nearby eligible orders into a `DeliveryBatch`), **configurable dynamic delivery partner capacity** (separating per-batch limits from total active workload limits), and **proximity/compatibility-aware grouping** that respects Warehouse & Service Area Management and Delivery Scheduling rules.
- **Expected Operational Benefit:** Reduces duplicate trips to the same neighborhood (e.g., 3 Indiranagar orders handled by 1 partner instead of 3), increases deliveries per partner-hour, lowers per-order last-mile cost, and prevents overloading partners with unvalidated concurrent workloads.
- **Overall Technical Feasibility:** **High.** The codebase already has strong foundational domain modules ([`src/domain/warehouses.ts`](src/domain/warehouses.ts) for Haversine distance, [`src/domain/scheduling.ts`](src/domain/scheduling.ts) for delivery slots & Fast Delivery, and [`src/types/index.ts`](src/types/index.ts) for `Order`, `Warehouse`, `DeliveryPartner`, and `DeliverySlot`). However, three structural gaps must be addressed first: (1) adding delivery coordinates (`latitude`, `longitude`) to orders/dispatch orders, (2) unifying `DispatchCenterPage` local state with `AppContext` / backend APIs, and (3) introducing a `DeliveryBatch` entity and partner capacity fields.

---

## B. Existing Architecture Analysis

### 1. Frontend Architecture & Key Files
- **Route & Navigation:**
  - [`src/App.tsx`](src/App.tsx): Lazy-loads `DispatchCenterPage` at `/dispatch-center` wrapped in `<ProtectedRoute allowedRoles={['admin']}>`.
  - [`src/components/layout/Sidebar.tsx`](src/components/layout/Sidebar.tsx): Displays **Warehouse & Service Areas** (`/delivery-ops`), **Delivery Scheduling** (`/delivery-scheduling`), and **Dispatch Center** (`/dispatch-center`) under the `Network` group.
- **Dispatch Center Module:**
  - [`src/pages/dispatch/DispatchCenterPage.tsx`](src/pages/dispatch/DispatchCenterPage.tsx): Manages local `orders` (`DispatchOrder[]`), `partners` (`DispatchPartner[]`), `activities` (`DispatchAssignmentActivity[]`), `selectedOrderId`, and `selectedPartnerId`.
  - [`src/components/dispatch/OrderQueue.tsx`](src/components/dispatch/OrderQueue.tsx) & [`src/components/dispatch/OrderCard.tsx`](src/components/dispatch/OrderCard.tsx): Lists unassigned/ready orders (`All Unassigned`, `Ready for Pickup`, `Confirmed`, `Assigned`) with single-click selection.
  - [`src/components/dispatch/DeliveryPartnerPanel.tsx`](src/components/dispatch/DeliveryPartnerPanel.tsx) & [`src/components/dispatch/DeliveryPartnerCard.tsx`](src/components/dispatch/DeliveryPartnerCard.tsx): Filters partners by status (`All`, `Available`, `Busy`, `Offline`, `Suspended`); **only `Available` partners are selectable**, ignoring `assignedOrders` count vs. a capacity limit.
  - [`src/components/dispatch/AssignmentWorkspace.tsx`](src/components/dispatch/AssignmentWorkspace.tsx): Pairs 1 `selectedOrder` with 1 `selectedPartner` and triggers `AssignmentConfirmationDialog`.
  - [`src/components/dispatch/AssignedOrdersTable.tsx`](src/components/dispatch/AssignedOrdersTable.tsx): Displays assigned orders with single-order `Reassign`.
- **Global State & Domain Layer:**
  - [`src/context/AppContext.tsx`](src/context/AppContext.tsx): Holds global `orders`, `deliveryPartners`, `warehouses`, `deliverySlots`, `slotReservations`, and `fastDeliveryConfig`. Note that `DispatchCenterPage` currently uses its own isolated `useState(INITIAL_DISPATCH_ORDERS)` rather than `AppContext.orders`!
  - [`src/domain/warehouses.ts`](src/domain/warehouses.ts): Provides Haversine `calculateDistanceKm` and `checkAddressServiceability`.
  - [`src/domain/scheduling.ts`](src/domain/scheduling.ts): Provides slot availability, cutoff validation, and Fast Delivery eligibility.
  - [`src/domain/orders.ts`](src/domain/orders.ts): `advanceOrderTimeline` handles order milestone progression (`Order Confirmed` → `Packing Started` → `Ready for Pickup` → `Picked Up` → `Delivered`).

### 2. Backend, API & Delivery Partner App Status in This Workspace
- **Confirmed Codebase Finding:** `/Users/deepak/ArvestCart` is a **frontend-only React 19 + TypeScript + Vite application**. There is no live backend server, database migration directory, or Delivery Partner mobile app repository in this workspace.
- **Current Single-Order Flow (Frontend Implementation):**
  1. Order created (`placeCustomerOrderWithSchedule` in `AppContext.tsx` or seeded `INITIAL_ORDERS`).
  2. Order appears in [`src/pages/orders/OrdersPage.tsx`](src/pages/orders/OrdersPage.tsx) (`assignDeliveryPartner(orderId, partnerId)`) and in [`DispatchCenterPage.tsx`](src/pages/dispatch/DispatchCenterPage.tsx) (`handleConfirmAssignment`).
  3. On assignment, order status updates to `'Assigned'`, `assignedPartnerId`/`assignedPartnerName` are set, and partner `assignedOrders` increments by `1`.

---

## C. Current System Limitations

1. **Strict 1:1 Selection State:** `DispatchCenterPage` stores `selectedOrderId: string | null`, preventing multi-order selection.
2. **Missing Order Coordinates:** Neither `Order` ([`src/types/index.ts`](src/types/index.ts)) nor `DispatchOrder` ([`src/data/dispatchMockData.ts`](src/data/dispatchMockData.ts)) stores `deliveryLat` / `deliveryLng` (only text `deliveryAddress` and `locationArea`/`area`), making geographic proximity clustering impossible without geocoding or persisting coordinates at checkout.
3. **Missing Warehouse & Slot on `DispatchOrder`:** `Order` recently gained optional `warehouseId`, `warehouseName`, `deliveryMethod`, `deliveryDate`, and `deliverySlotId`, but `DispatchOrder` only has optional display strings (`warehouseName`, `deliverySlotLabel`) and `INITIAL_DISPATCH_ORDERS` does not link orders to warehouse IDs or slot IDs.
4. **No Partner Capacity Model:** `DeliveryPartner` (`src/types/index.ts`) tracks `currentAssignedOrders: number`, and `DispatchPartner` tracks `assignedOrders: number`, but **neither** defines `maxBatchCapacity` or `maxActiveWorkload`.
5. **Disconnected Dispatch State:** `DispatchCenterPage` mutates local `useState` initialized from `dispatchMockData.ts` instead of `AppContext.orders` and `AppContext.deliveryPartners`, so assignments made in `DispatchCenterPage` do not automatically synchronize with `OrdersPage` or `DeliveryPartnersPage`.
6. **Binary Availability Gate:** `DeliveryPartnerCard` disables any partner whose `availability !== 'Available'`, meaning a partner with 1 assigned order (still within a 3-order capacity) cannot receive a second order if marked `'Busy'`.

---

## D. Proposed Feature Architecture

```mermaid
flowchart LR
  OQ["Eligible Orders Pool<br/>(Same Warehouse + Compatible Slot + Coordinates)"] --> GRP["Grouping & Suggestion Engine<br/>(Haversine Proximity + Priority Filter)"]
  GRP --> WS["Batch Assignment Workspace<br/>(Selected Orders N <= Partner Remaining Capacity)"]
  DP["Delivery Partner Pool<br/>(Available / Partially Loaded)"] --> WS
  WS --> TX["Transactional Batch Assignment<br/>(Create DeliveryBatch + Lock Orders + Update Workload)"]
  TX --> APP["Delivery Partner App<br/>(Batch Stops + Sequence + Per-Order Status)"]
```

- **Order Grouping:** Filter eligible unassigned orders (`Ready for Pickup` / `Confirmed`) by `warehouseId`, `deliveryDate`, and `deliverySlotId` (keeping `Fast` delivery isolated unless strictly co-located), then cluster by Haversine distance (`<= maxPairDistanceKm`, e.g., `2.5 km`).
- **Batch Creation & Assignment:** Persist a first-class `DeliveryBatch` entity referencing `warehouseId`, `partnerId`, `orderIds[]`, ordered `stops[]`, `batchStatus`, and `createdAt`.
- **Partner Capacity:** Evaluate `remainingBatchCapacity = min(partner.maxBatchCapacity, partner.maxActiveWorkload - partner.activeOrdersCount)`.

---

## E. Recommended Business Rules

| Rule Area | Recommended Rule |
| :--- | :--- |
| **Warehouse Compatibility** | **Same warehouse only (MVP).** Grouping across multiple warehouses adds pickup detours and spoils cold-chain SLAs; defer multi-warehouse pickups to post-MVP. |
| **Delivery Slot Compatibility** | **Same `deliveryDate` and same `deliverySlotId` only (MVP).** Never mix different time windows if doing so risks missing the earlier slot's `endTime`. |
| **Fast Delivery Rules** | Assign `Fast` orders **individually by default**. Only allow batching 2 Fast orders if both are from the same warehouse, within `<= 1.0 km` of each other, and created within `<= 5 mins` of each other. Never mix `Fast` and `Scheduled` orders in one batch. |
| **Geographic Grouping** | Group only when pairwise Haversine distance between delivery coordinates `<= 2.5 km` (configurable), never by `area` string matching alone. |
| **Partner Capacity** | Enforce **both** `maxBatchCapacity` (max orders per single batch, e.g., default `3`) and `maxActiveWorkload` (max concurrent active orders across all batches, e.g., default `5`). |
| **Batch Lifecycle** | Derive overall `batchStatus` (`Assigned` → `Accepted` → `In Progress` → `Partially Completed` → `Completed` / `Cancelled`) from child `BatchStop` / `Order` statuses rather than mutating them independently. |

---

## F. Admin / Supervisor UI Changes (Dispatch Center)

1. **Mode Toggle in `DispatchCenterPage`:** Add a clean segmented toggle (`Single Assignment` | `Batch Assignment`) in the Dispatch Center header so existing 1:1 workflows remain untouched.
2. **`OrderQueue` Enhancement:** Add multi-select checkboxes on eligible order cards + a **"Suggest Nearby Orders"** filter/chip when a seed order is clicked (highlighting compatible orders from the same warehouse, slot, and within `2.5 km`).
3. **`BatchAssignmentWorkspace`:** Replaces the single-order card in Batch Mode with:
   - Selected orders list (`N` selected, total items/weight, warehouse & slot summary, quick remove button).
   - **Batch Compatibility Banner** (warns immediately if selected orders span multiple warehouses, slots, or exceed `maxPairDistanceKm`).
   - **Estimated Sequence & Total Route Distance** (nearest-neighbor order starting from the warehouse).
4. **`DeliveryPartnerCard` & `DeliveryPartnersPage`:** Display `Active: X / maxActiveWorkload` and `Max Batch: Y` badges; allow selecting partners who have `remainingCapacity >= selectedOrders.length`.

---

## G. Delivery Partner App Changes

Although the mobile Delivery Partner app lives outside this repository, supporting batch assignments requires:
- **Batch Notification:** Push notification summarizing `"New Batch #BCH-104 • 3 Orders • Koramangala Hub"` instead of 3 separate single-order alerts.
- **Batch Details & Stop Sequence Screen:** Displays Warehouse pickup header (all orders in the batch share 1 warehouse) followed by numbered delivery stops (`Stop 1 → Stop 2 → Stop 3`).
- **Independent Per-Order Execution:** Each stop has its own `Picked Up`, `Out for Delivery`, `Delivered` (with POD/OTP), `Customer Unavailable`, or `Failed` action.
- **Partial Completion & Cancellation Handling:** Completing 2 of 3 orders marks the batch `Partially Completed`; if 1 order is cancelled mid-route, the partner completes the remaining stops without blocking the batch.

---

## H. Database Impact

### Existing Entities to Reuse
- `warehouses` (already defined in `Warehouse` type)
- `delivery_slots` (already defined in `DeliverySlot` type)
- `orders` (extend with `delivery_lat`, `delivery_lng`, `batch_id` nullable FK, `batch_sequence` nullable int)
- `delivery_partners` (extend with `max_batch_capacity` nullable int override, `max_active_workload` nullable int override)
- `app_settings` (extend with `default_partner_batch_capacity`, `default_partner_active_workload`, `batch_max_distance_km`)

### Proposed New Entities
1. **`delivery_batches`**:
   - `id` (PK), `batch_code` (UNIQUE), `warehouse_id` (FK → `warehouses.id`), `delivery_partner_id` (FK → `delivery_partners.id`), `delivery_method` (`'Scheduled' | 'Fast'`), `delivery_date`, `delivery_slot_id` (nullable FK → `delivery_slots.id`), `status` (`'Created' | 'Assigned' | 'Accepted' | 'In Progress' | 'Partially Completed' | 'Completed' | 'Cancelled'`), `estimated_distance_km`, `assigned_by`, `assigned_at`, `created_at`, `updated_at`.
2. **`delivery_batch_orders`** (join table):
   - `id` (PK), `batch_id` (FK → `delivery_batches.id`), `order_id` (UNIQUE FK → `orders.id` for active assignment), `stop_sequence` (`1..N`), `stop_status` (`'Pending' | 'Picked Up' | 'Delivered' | 'Failed' | 'Removed'`), `completed_at`.

### Migration Risks
- Retaining `orders.delivery_partner_id` alongside `orders.batch_id` avoids breaking existing single-order queries during rollout; backfill single-order assignments only if unified batch reporting is required.
- Enforcing a partial unique index on `delivery_batch_orders(order_id) WHERE stop_status NOT IN ('Removed', 'Failed')` prevents an order from ever belonging to two active batches simultaneously.

---

## I. API Impact

| Endpoint | Status | Purpose | Auth |
| :--- | :--- | :--- | :--- |
| `GET /api/dispatch/orders` | **Modify** | Include `warehouseId`, `deliveryLat`, `deliveryLng`, `deliverySlotId`, `deliveryDate`, `deliveryMethod` | Admin / Supervisor |
| `GET /api/dispatch/partners` | **Modify** | Include `maxBatchCapacity`, `maxActiveWorkload`, `currentAssignedOrders`, `remainingCapacity` | Admin / Supervisor |
| `POST /api/dispatch/batches/suggest` | **New** | Given `seedOrderId` (or `warehouseId` + `deliverySlotId`), return nearby compatible unassigned orders ranked by distance | Admin / Supervisor |
| `POST /api/dispatch/batches` | **New** | Atomically validate compatibility, check partner capacity, create `delivery_batches` + `delivery_batch_orders`, mark orders `Assigned` | Admin / Supervisor |
| `PATCH /api/dispatch/batches/:id/reassign` | **New** | Reassign entire batch to another partner with sufficient `remainingCapacity` | Admin / Supervisor |
| `DELETE /api/dispatch/batches/:id/orders/:orderId` | **New** | Remove an unassigned/cancelled order from a batch and decrement partner workload | Admin / Supervisor |
| `PATCH /api/partner/batches/:id/status` | **New** | Partner app accepts/rejects batch or updates individual stop status | Delivery Partner |
| `PATCH /api/admin/delivery-partners/:id/capacity` | **New** | Update individual partner `maxBatchCapacity` & `maxActiveWorkload` (Admin only; global defaults in Settings) | Admin |

---

## J. Capacity and Assignment Logic

- **Definitions:**
  - **Batch Capacity (`maxBatchCapacity`):** Maximum orders allowed in **one** batch creation request (e.g., `3`).
  - **Active Workload Capacity (`maxActiveWorkload`):** Maximum concurrent active orders (`Assigned`, `Picked Up`, `Out for Delivery`) a partner can hold across **all** batches (e.g., `5`).
  - **Effective Remaining Capacity:** `min(maxBatchCapacity, maxActiveWorkload - activeOrdersCount)`.
- **Order Count vs. Physical Package Capacity:** Start with **order count** in MVP (matches current `itemsCount` / basket model), with an optional future `packageUnits` weight/volume sum if heavy bulk orders are introduced.
- **Concurrency Safety:**
  - Execute batch creation inside a single ACID database transaction (`SERIALIZABLE` or `SELECT ... FOR UPDATE` on both the target `delivery_partner` row and all `orders` rows sorted by `id` to avoid deadlocks).
  - Verify inside the transaction that every order is still unassigned and `activeOrdersCount + batchSize <= maxActiveWorkload`.
  - Require an `Idempotency-Key` header on `POST /api/dispatch/batches` to prevent duplicate batches on network retries.

---

## K. Route and Delivery Sequence

- **Current Capability:** The project uses Haversine great-circle distance (`calculateDistanceKm` in [`src/domain/warehouses.ts`](src/domain/warehouses.ts)), and has optional Google Maps JS SDK loading in [`src/components/delivery/WarehouseMapPicker.tsx`](src/components/delivery/WarehouseMapPicker.tsx) when `VITE_GOOGLE_MAPS_API_KEY` is set. No turn-by-turn routing or live GPS partner tracking exists yet.
- **Recommended MVP Sequence:** Use a **Nearest-Neighbor TSP heuristic** starting from the Warehouse `(lat, lng)`:
  1. Start at `current = warehouse`.
  2. Pick the unvisited order in the batch with minimum Haversine distance to `current`.
  3. Repeat until all stops are ordered (`Warehouse → Stop 1 → Stop 2 → Stop 3`), summing leg distances as `estimatedDistanceKm`.
- **Future Upgrade:** Replace Haversine leg estimates with Google Maps Directions / Routes API (`optimizeWaypoints: true`) when live traffic ETAs are required.

---

## L. Edge Cases and Risks

1. **Two Admins Assign Same Order Simultaneously:** `SELECT ... FOR UPDATE` + unique active `order_id` constraint rejects the second request with HTTP `409 Conflict`.
2. **Partner Rejects Batch:** Transition batch to `Cancelled` (or `Rejected`), release all child orders back to `Ready for Pickup`, and decrement partner `activeOrdersCount`.
3. **Order Cancelled After Batch Assignment:** Mark that `delivery_batch_orders` row as `'Removed'`, decrement partner workload by `1`, and recalculate remaining stop sequence; do not cancel sibling orders in the batch.
4. **Partial Batch Completion / Failed Delivery:** Allow independent stop completion (`Delivered` vs. `Failed`); batch transitions to `Partially Completed` until the final stop is resolved.
5. **Partner Becomes Offline/Suspended Mid-Assignment:** Transaction checks `availability` and `approvalStatus === 'Approved'` before committing; mid-route unavailability triggers Admin `Reassign Batch` for remaining undelivered stops.
6. **Orders Missing Coordinates:** Exclude orders without valid `deliveryLat`/`deliveryLng` from automatic proximity suggestions (allow manual batch inclusion only with an explicit Admin warning).

---

## M. MVP Implementation Roadmap

1. **Phase 1 – Data Model & Backend Foundation:** Add `deliveryLat`/`deliveryLng` to orders, `maxBatchCapacity`/`maxActiveWorkload` to partners + global defaults in settings, and `delivery_batches` + `delivery_batch_orders` schema/APIs.
2. **Phase 2 – Unify State & Capacity Config:** Connect `DispatchCenterPage` to `AppContext` (or API layer) and add Admin capacity configuration in `DeliveryPartnersPage` & `SettingsPage`.
3. **Phase 3 – Admin Batch Assignment UI:** Add `Batch Assignment` mode, multi-select `OrderQueue`, Haversine proximity suggestions, and `BatchAssignmentWorkspace` with nearest-neighbor stop preview.
4. **Phase 4 – Delivery Partner App Integration:** Ship batch notifications, multi-stop list, and per-stop status updates.
5. **Phase 5 – Route & Live Telemetry (Post-MVP):** Integrate Google Maps Routes API waypoint optimization and live partner GPS tracking.

---

## N. Testing Strategy

- **Functional & UI:** Multi-select orders, compatibility warnings (different warehouses/slots), manual vs. suggested nearby grouping, Light/Dark theme parity.
- **Capacity & Boundary:** Partner with `maxBatchCapacity = 3`, `maxActiveWorkload = 5`, and `2` existing active orders can accept a batch of `3` but is blocked from a batch of `4`.
- **Concurrency:** Parallel `POST /api/dispatch/batches` requests targeting overlapping orders or the same partner's final capacity slot — verify exactly one succeeds (`201`) and one fails (`409`).
- **Lifecycle & Regression:** Partial delivery, single-order cancellation inside a 3-order batch, batch reassignment, and regression verification that existing single-order assignment (`Single Assignment` mode) remains unaffected.

---

## O. Final Recommendations

1. **Ship a disciplined MVP:** Restrict initial batches to **same warehouse + same delivery slot + Scheduled orders within `2.5 km`**, paired with **Nearest-Neighbor Haversine stop ordering** and **dual capacity limits** (`maxBatchCapacity` + `maxActiveWorkload`).
2. **Unify Dispatch Center with `AppContext` / Backend:** Eliminate the split between `DispatchCenterPage` local mock state and `AppContext.orders` before introducing batch persistence.
3. **Capture Customer Coordinates at Checkout:** Persist `deliveryLat`/`deliveryLng` on every new order (already available during warehouse serviceability checks) so proximity grouping works reliably without runtime geocoding failures.
