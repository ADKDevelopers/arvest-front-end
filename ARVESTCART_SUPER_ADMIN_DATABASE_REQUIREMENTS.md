# ArvestCart — Super Admin Database Requirements

**Status:** Frontend TypeScript models and seed datasets are implemented in `src/types/index.ts` and `src/data/mockData.ts`. Production SQL/NoSQL persistence requires the schema below.

## 1. New Tables Required
- **`clients`**: `id` (PK), `name`, `business_name`, `contact_person`, `phone`, `email`, `address`, `city`, `status` (`Active | Suspended | Onboarding`), `package_name`, `created_at`, `updated_at`.
- **`features`**: `key` (PK), `name`, `description`, `category`, `depends_on` (JSONB/array).
- **`client_feature_entitlements`**: `client_id` (FK → `clients.id`), `feature_key` (FK → `features.key`), `enabled` (boolean), `last_modified_at`, `modified_by`, PK `(client_id, feature_key)`.
- **`user_permissions`**: `user_id` (FK → `users.id`), `permission_key`, PK `(user_id, permission_key)`.
- **`audit_logs`** (append-only, no `UPDATE`/`DELETE` grants for application roles): `id` (PK), `actor_id`, `actor_name`, `actor_role`, `action`, `module`, `entity_type`, `entity_id`, `client_id` (nullable), `previous_value` (JSONB/text, sanitized — no passwords/tokens), `new_value` (JSONB/text), `ip_address`, `correlation_id`, `timestamp` (server-generated `DEFAULT NOW()`).

## 2. Existing Tables to Extend with Tenant Isolation (`client_id`)
- `users` (`role` enum adds `super_admin`; nullable `client_id` FK → `clients.id` required for `admin` & `supervisor`).
- `customers`, `warehouses`, `orders`, `products`, `farmers`, `delivery_partners`, `offers`, `returns` — add indexed `client_id` FK → `clients.id` and enforce `WHERE client_id = :authClientId` (or PostgreSQL RLS) on all non-Super-Admin queries.
