import {
  AuthUser,
  ClientFeatureEntitlement,
  FeatureDefinition,
  FeatureKey,
  PermissionKey,
} from '../types';

export const PLATFORM_FEATURES: FeatureDefinition[] = [
  {
    key: 'warehouse_management',
    name: 'Warehouse & Service Areas',
    description: 'Manage warehouse coordinates, service radii, and customer serviceability.',
    category: 'Logistics',
    dependsOn: [],
  },
  {
    key: 'multiple_warehouses',
    name: 'Multiple Warehouses',
    description: 'Enable operating more than one active fulfillment hub per client.',
    category: 'Logistics',
    dependsOn: ['warehouse_management'],
  },
  {
    key: 'delivery_scheduling',
    name: 'Delivery Scheduling',
    description: 'Configurable delivery time slots, weekly schedules, and slot capacity.',
    category: 'Logistics',
    dependsOn: ['warehouse_management'],
  },
  {
    key: 'fast_delivery',
    name: 'Fast Delivery',
    description: 'Express delivery windows with distance and hourly capacity rules.',
    category: 'Logistics',
    dependsOn: ['warehouse_management', 'delivery_scheduling'],
  },
  {
    key: 'dispatch_center',
    name: 'Dispatch Center',
    description: 'Assign confirmed orders to available delivery partners.',
    category: 'Logistics',
    dependsOn: [],
  },
  {
    key: 'batch_assignment',
    name: 'Multi-Order Batch Assignment',
    description: 'Group nearby orders into a single delivery partner batch.',
    category: 'Logistics',
    dependsOn: ['dispatch_center'],
  },
  {
    key: 'realtime_tracking',
    name: 'Real-Time Delivery Tracking',
    description: 'Live fleet telemetry and partner status tracking.',
    category: 'Logistics',
    dependsOn: ['dispatch_center'],
  },
  {
    key: 'payment_gateway',
    name: 'Payment Gateway',
    description: 'Digital payment methods alongside Cash on Delivery.',
    category: 'Commerce',
    dependsOn: [],
  },
  {
    key: 'offers_discounts',
    name: 'Offers & Discounts',
    description: 'Promotional coupon codes and campaign management.',
    category: 'Growth',
    dependsOn: [],
  },
  {
    key: 'wallet',
    name: 'Customer Wallet',
    description: 'Store credit, referral rewards, and instant refund credits.',
    category: 'Commerce',
    dependsOn: [],
  },
  {
    key: 'customer_notifications',
    name: 'Customer Notifications',
    description: 'Push, SMS, and email customer announcement campaigns.',
    category: 'Growth',
    dependsOn: [],
  },
  {
    key: 'reports_analytics',
    name: 'Reports & Analytics',
    description: 'Sales, inventory, vendor, and return analytics exports.',
    category: 'Analytics',
    dependsOn: [],
  },
];

export const ALL_PERMISSIONS: { key: PermissionKey; label: string }[] = [
  { key: 'orders:manage', label: 'Orders Management' },
  { key: 'products:manage', label: 'Products Catalog' },
  { key: 'inventory:manage', label: 'Inventory Control' },
  { key: 'pricing:manage', label: 'Pricing Management' },
  { key: 'vendors:manage', label: 'Vendor Management' },
  { key: 'dispatch:manage', label: 'Dispatch Center' },
  { key: 'scheduling:manage', label: 'Delivery Scheduling' },
  { key: 'offers:manage', label: 'Offers & Discounts' },
  { key: 'returns:manage', label: 'Returns & Refunds' },
  { key: 'reports:view', label: 'Reports & Analytics' },
  { key: 'notifications:send', label: 'Notifications' },
  { key: 'settings:manage', label: 'Client Settings' },
];

export const DEFAULT_ADMIN_PERMISSIONS: PermissionKey[] = ALL_PERMISSIONS.map((p) => p.key);

export const DEFAULT_SUPERVISOR_PERMISSIONS: PermissionKey[] = [
  'products:manage',
  'inventory:manage',
  'pricing:manage',
  'scheduling:manage',
  'reports:view',
];

export function isFeatureEnabledForClient(
  clientId: string | undefined,
  featureKey: FeatureKey,
  entitlements: ClientFeatureEntitlement[]
): boolean {
  if (!clientId) return true;
  const match = entitlements.find(
    (e) => e.clientId === clientId && e.featureKey === featureKey
  );
  return match ? match.enabled : false;
}

export function validateFeatureToggle(
  clientId: string,
  featureKey: FeatureKey,
  nextEnabled: boolean,
  entitlements: ClientFeatureEntitlement[]
): string | null {
  const def = PLATFORM_FEATURES.find((f) => f.key === featureKey);
  if (!def) return 'Unknown feature.';

  if (nextEnabled) {
    for (const dep of def.dependsOn) {
      if (!isFeatureEnabledForClient(clientId, dep, entitlements)) {
        const depDef = PLATFORM_FEATURES.find((f) => f.key === dep);
        return `Enable "${depDef?.name || dep}" before enabling "${def.name}".`;
      }
    }
  } else {
    const activeDependents = PLATFORM_FEATURES.filter(
      (f) =>
        f.dependsOn.includes(featureKey) &&
        isFeatureEnabledForClient(clientId, f.key, entitlements)
    );
    if (activeDependents.length > 0) {
      return `Disable dependent feature(s) first: ${activeDependents
        .map((d) => d.name)
        .join(', ')}.`;
    }
  }
  return null;
}

export function hasUserPermission(
  user: AuthUser | null,
  permission?: PermissionKey
): boolean {
  if (!user) return false;
  if (user.role === 'super_admin') return true;
  if (!permission) return true;
  if (user.permissions && user.permissions.length > 0) {
    return user.permissions.includes(permission);
  }
  return user.role === 'admin'
    ? DEFAULT_ADMIN_PERMISSIONS.includes(permission)
    : DEFAULT_SUPERVISOR_PERMISSIONS.includes(permission);
}
