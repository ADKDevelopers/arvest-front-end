import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import {
  ActivityLog,
  AdjustmentType,
  AppNotification,
  AppSettings,
  AuditLog,
  AuthUser,
  Category,
  Client,
  ClientFeatureEntitlement,
  Customer,
  DeliveryMethod,
  DeliveryPartner,
  DeliverySlot,
  DeliverySlotInput,
  Farmer,
  FastDeliveryConfig,
  FeatureKey,
  InventoryHistoryEntry,
  Offer,
  Order,
  OrderStatus,
  PermissionKey,
  Product,
  ReturnRequest,
  ReturnStatus,
  ServiceabilityResult,
  SlotReservation,
  UserRole,
  Warehouse,
  WarehouseInput,
  Weekday,
} from '../types';
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CATEGORIES,
  INITIAL_CLIENTS,
  INITIAL_CUSTOMERS,
  INITIAL_DELIVERY_PARTNERS,
  INITIAL_DELIVERY_SLOTS,
  INITIAL_ENTITLEMENTS,
  INITIAL_FARMERS,
  INITIAL_FAST_DELIVERY_CONFIG,
  INITIAL_INVENTORY_HISTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_RETURNS,
  INITIAL_SETTINGS,
  INITIAL_SLOT_RESERVATIONS,
  INITIAL_WAREHOUSES,
  MOCK_USERS,
} from '../data/mockData';
import { computeStockAdjustment } from '../domain/inventory';
import { advanceOrderTimeline, advanceReturnTimeline } from '../domain/orders';
import {
  checkAddressServiceability,
  validateCoordinates,
  validateRadiusKm,
} from '../domain/warehouses';
import {
  checkFastDeliveryEligibility,
  formatTime12h,
  getSlotsAvailabilityForDate,
  validateSlotInput,
} from '../domain/scheduling';
import { isFeatureEnabledForClient, validateFeatureToggle } from '../domain/entitlements';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'warning' | 'info';
}

interface AppContextValue {
  currentUser: AuthUser | null;
  users: AuthUser[];
  orders: Order[];
  products: Product[];
  categories: Category[];
  farmers: Farmer[];
  customers: Customer[];
  deliveryPartners: DeliveryPartner[];
  inventoryHistory: InventoryHistoryEntry[];
  offers: Offer[];
  returns: ReturnRequest[];
  notifications: AppNotification[];
  activityLogs: ActivityLog[];
  settings: AppSettings;
  warehouses: Warehouse[];
  deliverySlots: DeliverySlot[];
  slotReservations: SlotReservation[];
  fastDeliveryConfig: FastDeliveryConfig;
  clients: Client[];
  entitlements: ClientFeatureEntitlement[];
  auditLogs: AuditLog[];
  toasts: ToastItem[];

  showToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;

  login: (email: string, password: string) => Promise<{ ok: boolean; user?: AuthUser; error?: string }>;
  loginAsRole: (role: UserRole) => void;
  logout: () => void;

  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  confirmCodPaymentCollected: (orderId: string) => void;
  assignDeliveryPartner: (orderId: string, partnerId: string) => void;

  addProduct: (product: Omit<Product, 'id' | 'salesCount' | 'revenueGenerated' | 'lastUpdated'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;

  adjustStock: (params: {
    productId: string;
    type: AdjustmentType;
    quantity: number;
    unit?: string;
    reason: string;
    notes?: string;
  }) => void;

  addCategory: (cat: Omit<Category, 'id' | 'productCount'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;

  addFarmer: (farmer: Omit<Farmer, 'id' | 'totalProducts' | 'totalSuppliedKg' | 'totalOrdersCount' | 'pendingPayout' | 'paidAmount' | 'joinedDate'>) => void;
  updateFarmer: (id: string, updates: Partial<Farmer>) => void;

  toggleCustomerStatus: (id: string) => void;

  addDeliveryPartner: (partner: Omit<DeliveryPartner, 'id' | 'registrationDate' | 'totalDeliveries' | 'completedDeliveriesToday' | 'cancelledDeliveries' | 'currentAssignedOrders' | 'monthlyPerformance' | 'earningsTotal' | 'earningsThisMonth' | 'mockCoords'>) => void;
  updatePartnerApproval: (id: string, status: DeliveryPartner['approvalStatus'], reason?: string) => void;
  updatePartnerAvailability: (id: string, availability: DeliveryPartner['availability']) => void;

  addOffer: (offer: Omit<Offer, 'id' | 'usageCount'>) => void;
  updateOffer: (id: string, updates: Partial<Offer>) => void;
  deleteOffer: (id: string) => void;

  updateReturnStatus: (id: string, status: ReturnStatus) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  sendCustomerAnnouncement: (title: string, message: string) => void;

  updateSettings: (updates: Partial<AppSettings>) => void;
  addStaffUser: (user: Omit<AuthUser, 'id' | 'lastLogin'>) => void;
  toggleStaffUserStatus: (id: string) => void;

  addWarehouse: (input: WarehouseInput) => { ok: boolean; error?: string; warehouse?: Warehouse };
  updateWarehouse: (id: string, updates: Partial<WarehouseInput>) => { ok: boolean; error?: string };
  toggleWarehouseStatus: (id: string) => void;
  updateWarehouseRadius: (id: string, radiusKm: number) => { ok: boolean; error?: string };
  deleteWarehouse: (id: string) => void;
  checkServiceability: (lat: number, lng: number) => ServiceabilityResult;

  addDeliverySlot: (input: DeliverySlotInput) => { ok: boolean; error?: string; slot?: DeliverySlot };
  updateDeliverySlot: (id: string, updates: Partial<DeliverySlotInput>) => { ok: boolean; error?: string };
  toggleDeliverySlotStatus: (id: string) => void;
  copyDayScheduleToDays: (warehouseId: string, sourceDay: Weekday, targetDays: Weekday[]) => void;
  updateFastDeliveryConfig: (updates: Partial<FastDeliveryConfig>) => { ok: boolean; error?: string };
  reserveDeliverySlot: (params: {
    warehouseId: string;
    deliverySlotId: string;
    deliveryDate: string;
    orderId: string;
  }) => { ok: boolean; error?: string; reservation?: SlotReservation };
  releaseSlotReservation: (reservationIdOrOrderId: string) => void;
  placeCustomerOrderWithSchedule: (params: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    locationArea: string;
    customerLat: number;
    customerLng: number;
    orderAmount: number;
    deliveryMethod: DeliveryMethod;
    deliveryDate?: string;
    deliverySlotId?: string;
    paymentMethod?: Order['paymentMethod'];
  }) => { ok: boolean; error?: string; order?: Order };

  recordAuditLog: (entry: Omit<AuditLog, 'id' | 'actorId' | 'actorName' | 'actorRole' | 'timestamp'>) => void;
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => Client;
  updateClient: (id: string, updates: Partial<Client>) => void;
  createAdminAccount: (input: {
    name: string;
    email: string;
    phone: string;
    clientId: string;
    permissions: PermissionKey[];
  }) => { ok: boolean; error?: string; user?: AuthUser };
  updateAdminAccount: (
    id: string,
    updates: Partial<Pick<AuthUser, 'name' | 'email' | 'phone' | 'clientId' | 'permissions' | 'status'>>
  ) => { ok: boolean; error?: string };
  toggleClientFeature: (
    clientId: string,
    featureKey: FeatureKey,
    enabled: boolean
  ) => { ok: boolean; error?: string };
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('arvestcart_user');
    if (saved) {
      try {
        return JSON.parse(saved) as AuthUser;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [users, setUsers] = useState<AuthUser[]>(MOCK_USERS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [farmers, setFarmers] = useState<Farmer[]>(INITIAL_FARMERS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [deliveryPartners, setDeliveryPartners] = useState<DeliveryPartner[]>(INITIAL_DELIVERY_PARTNERS);
  const [inventoryHistory, setInventoryHistory] = useState<InventoryHistoryEntry[]>(INITIAL_INVENTORY_HISTORY);
  const [offers, setOffers] = useState<Offer[]>(INITIAL_OFFERS);
  const [returns, setReturns] = useState<ReturnRequest[]>(INITIAL_RETURNS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(INITIAL_ACTIVITY_LOGS);
  const [settingsByClient, setSettingsByClient] = useState<Record<string, AppSettings>>(() => {
    try {
      const saved = localStorage.getItem('arvestcart_client_settings');
      return saved ? (JSON.parse(saved) as Record<string, AppSettings>) : {};
    } catch {
      return {};
    }
  });
  const settings = useMemo(() => {
    const cid = currentUser?.clientId || 'CLI-001';
    return settingsByClient[cid] || INITIAL_SETTINGS;
  }, [currentUser?.clientId, settingsByClient]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>(INITIAL_WAREHOUSES);
  const [deliverySlots, setDeliverySlots] = useState<DeliverySlot[]>(INITIAL_DELIVERY_SLOTS);
  const [slotReservations, setSlotReservations] = useState<SlotReservation[]>(INITIAL_SLOT_RESERVATIONS);
  const [fastDeliveryConfig, setFastDeliveryConfig] = useState<FastDeliveryConfig>(
    INITIAL_FAST_DELIVERY_CONFIG
  );
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [entitlements, setEntitlements] = useState<ClientFeatureEntitlement[]>(INITIAL_ENTITLEMENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const pushActivity = useCallback(
    (log: Omit<ActivityLog, 'id' | 'timestamp'>) => {
      setActivityLogs((prev) => [
        {
          ...log,
          id: `ACT-${Date.now()}`,
          timestamp: 'Just now',
        },
        ...prev,
      ]);
    },
    []
  );

  const login = async (email: string, password: string) => {
    await new Promise((r) => setTimeout(r, 650));
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!found || password.length < 6) {
      return { ok: false, error: 'Invalid email or password. Try admin@arvestcart.in / arvest123' };
    }
    if (found.status !== 'Active') {
      return { ok: false, error: 'This account is currently deactivated. Contact an administrator.' };
    }
    setCurrentUser(found);
    localStorage.setItem('arvestcart_user', JSON.stringify(found));
    showToast({ title: `Welcome back, ${found.name}`, description: `Signed in as ${found.role.toUpperCase()}`, variant: 'success' });
    return { ok: true, user: found };
  };

  const loginAsRole = (role: UserRole) => {
    const user = users.find((u) => u.role === role) || users[0];
    setCurrentUser(user);
    localStorage.setItem('arvestcart_user', JSON.stringify(user));
    showToast({ title: `Demo login: ${user.name}`, description: `Role switched to ${role.toUpperCase()}`, variant: 'info' });
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('arvestcart_user');
    showToast({ title: 'Signed out successfully', variant: 'info' });
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const nowLabel = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          orderStatus: status,
          paymentStatus:
            status === 'Refunded'
              ? 'Refunded'
              : status === 'Delivered'
                ? 'Paid'
                : o.paymentStatus,
          timeline: advanceOrderTimeline(o.timeline, status, nowLabel),
        };
      })
    );
    pushActivity({
      type: 'order',
      title: `Order #${orderId} updated to ${status}`,
      description: `Status changed by ${currentUser?.name || 'Admin'}`,
      actor: currentUser?.name || 'Admin',
    });
    showToast({ title: `Order ${orderId} marked as ${status}`, variant: 'success' });
  };

  const confirmCodPaymentCollected = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    if (target.paymentMethod !== 'Cash on Delivery') {
      showToast({ title: 'Only Cash on Delivery orders require COD confirmation', variant: 'error' });
      return;
    }
    if (target.orderStatus !== 'Delivered') {
      showToast({ title: 'Order must be Delivered before confirming COD payment', variant: 'error' });
      return;
    }
    if (target.paymentStatus === 'Paid') {
      showToast({ title: 'Payment is already marked as Paid', variant: 'info' });
      return;
    }
    const nowLabel = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          paymentStatus: 'Paid',
          timeline: [
            ...o.timeline,
            {
              status: 'Delivered',
              label: 'COD Cash Collected (Confirmed by Admin)',
              timestamp: nowLabel,
              completed: true,
              note: `Confirmed by ${currentUser?.name || 'Admin'}`,
            },
          ],
        };
      })
    );
    pushActivity({
      type: 'order',
      title: `COD payment confirmed for #${orderId}`,
      description: `Marked Paid by ${currentUser?.name || 'Admin'}`,
      actor: currentUser?.name || 'Admin',
    });
    showToast({
      title: 'COD Payment Confirmed',
      description: `Order ${orderId} payment status updated to Paid.`,
      variant: 'success',
    });
  };

  const assignDeliveryPartner = (orderId: string, partnerId: string) => {
    const partner = deliveryPartners.find((p) => p.id === partnerId);
    if (!partner) return;
    const nowLabel = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          orderStatus: o.orderStatus === 'Delivered' ? 'Delivered' : 'Assigned',
          deliveryPartnerId: partner.id,
          deliveryPartnerName: partner.name,
          deliveryPartnerPhone: partner.phone,
          assignedAt: nowLabel,
          estimatedDeliveryTime: '30 mins',
          timeline: o.timeline.map((ev) =>
            ev.status === 'Partner Assigned' ? { ...ev, completed: true, timestamp: nowLabel } : ev
          ),
        };
      })
    );

    setDeliveryPartners((prev) =>
      prev.map((p) =>
        p.id === partnerId
          ? {
              ...p,
              availability: 'Busy',
              currentAssignedOrders: p.currentAssignedOrders + 1,
            }
          : p
      )
    );

    pushActivity({
      type: 'partner',
      title: `${partner.name} assigned to ${orderId}`,
      description: `SMS & push notification dispatched to ${partner.phone}`,
      actor: currentUser?.name || 'Admin',
    });
    showToast({
      title: `Assigned to ${partner.name}`,
      description: `Push notification sent to ${partner.name} (${partner.phone})`,
      variant: 'success',
    });
  };

  const addProduct = (product: Omit<Product, 'id' | 'salesCount' | 'revenueGenerated' | 'lastUpdated'>) => {
    const newProduct: Product = {
      ...product,
      id: `PRD-${String(products.length + 1).padStart(3, '0')}`,
      salesCount: 0,
      revenueGenerated: 0,
      lastUpdated: new Date().toISOString(),
    };
    setProducts((prev) => [newProduct, ...prev]);
    pushActivity({
      type: 'product',
      title: `Added product ${newProduct.name}`,
      description: `Selling price ₹${newProduct.sellingPrice}/${newProduct.unit}`,
      actor: currentUser?.name || 'Admin',
    });
    showToast({ title: `${newProduct.name} created`, variant: 'success' });
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...updates,
              lastUpdated: new Date().toISOString(),
            }
          : p
      )
    );
    showToast({ title: 'Product updated', variant: 'success' });
  };

  const adjustStock = ({
    productId,
    type,
    quantity,
    unit,
    reason,
    notes,
  }: {
    productId: string;
    type: AdjustmentType;
    quantity: number;
    unit?: string;
    reason: string;
    notes?: string;
  }) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;

    const resolvedUnit = unit || target.unit;
    const { delta, previousStock, newStock, nextStatus, isAvailable } = computeStockAdjustment(
      target,
      type,
      quantity
    );

    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              stockQuantity: newStock,
              isAvailable,
              status: nextStatus,
              lastUpdated: new Date().toISOString(),
            }
          : p
      )
    );

    const entry: InventoryHistoryEntry = {
      id: `INV-${Date.now().toString().slice(-4)}`,
      productId,
      productName: target.name,
      type,
      quantityChange: delta,
      unit: resolvedUnit,
      previousStock,
      newStock,
      reason,
      notes,
      performedBy: currentUser?.name || 'Admin',
      timestamp: new Date().toISOString(),
    };

    setInventoryHistory((prev) => [entry, ...prev]);
    pushActivity({
      type: 'stock',
      title: `${type}: ${target.name}`,
      description: `${delta > 0 ? '+' : ''}${delta} ${resolvedUnit} • New stock: ${newStock}`,
      actor: currentUser?.name || 'Admin',
    });
    showToast({
      title: `Stock updated for ${target.name}`,
      description: `${previousStock} → ${newStock} ${resolvedUnit}`,
      variant: 'success',
    });
  };

  const addCategory = (cat: Omit<Category, 'id' | 'productCount'>) => {
    const newCat: Category = {
      ...cat,
      id: `CAT-${String(categories.length + 1).padStart(2, '0')}`,
      productCount: 0,
    };
    setCategories((prev) => [...prev, newCat]);
    showToast({ title: `Category "${newCat.name}" added`, variant: 'success' });
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    showToast({ title: 'Category updated', variant: 'success' });
  };

  const addFarmer = (
    farmer: Omit<
      Farmer,
      'id' | 'totalProducts' | 'totalSuppliedKg' | 'totalOrdersCount' | 'pendingPayout' | 'paidAmount' | 'joinedDate'
    >
  ) => {
    const newFarmer: Farmer = {
      ...farmer,
      id: `FRM-${101 + farmers.length}`,
      totalProducts: 0,
      totalSuppliedKg: 0,
      totalOrdersCount: 0,
      pendingPayout: 0,
      paidAmount: 0,
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    setFarmers((prev) => [newFarmer, ...prev]);
    showToast({ title: `Farmer ${newFarmer.name} onboarded`, variant: 'success' });
  };

  const updateFarmer = (id: string, updates: Partial<Farmer>) => {
    setFarmers((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)));
    showToast({ title: 'Farmer details updated', variant: 'success' });
  };

  const toggleCustomerStatus = (id: string) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: c.status === 'Active' ? 'Inactive' : 'Active' } : c))
    );
    showToast({ title: 'Customer account status updated', variant: 'info' });
  };

  const addDeliveryPartner = (
    partner: Omit<
      DeliveryPartner,
      | 'id'
      | 'registrationDate'
      | 'totalDeliveries'
      | 'completedDeliveriesToday'
      | 'cancelledDeliveries'
      | 'currentAssignedOrders'
      | 'monthlyPerformance'
      | 'earningsTotal'
      | 'earningsThisMonth'
      | 'mockCoords'
    >
  ) => {
    const newPartner: DeliveryPartner = {
      ...partner,
      id: `DLV-${201 + deliveryPartners.length}`,
      registrationDate: new Date().toISOString().slice(0, 10),
      totalDeliveries: 0,
      completedDeliveriesToday: 0,
      cancelledDeliveries: 0,
      currentAssignedOrders: 0,
      monthlyPerformance: 100,
      earningsTotal: 0,
      earningsThisMonth: 0,
      mockCoords: { x: 48, y: 50, zone: 'Central Hub' },
    };
    setDeliveryPartners((prev) => [newPartner, ...prev]);
    pushActivity({
      type: 'partner',
      title: `Delivery partner ${newPartner.name} added`,
      description: `Status: ${newPartner.approvalStatus}`,
      actor: currentUser?.name || 'Admin',
    });
    showToast({ title: `Delivery partner ${newPartner.name} saved`, variant: 'success' });
  };

  const updatePartnerApproval = (id: string, status: DeliveryPartner['approvalStatus'], reason?: string) => {
    const partner = deliveryPartners.find((p) => p.id === id);
    setDeliveryPartners((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              approvalStatus: status,
              rejectionReason: reason,
              availability: status === 'Approved' ? 'Available' : 'Offline',
              documents: status === 'Approved' ? p.documents.map((d) => ({ ...d, verified: true })) : p.documents,
            }
          : p
      )
    );
    if (partner) {
      pushActivity({
        type: 'partner',
        title: `${partner.name} ${status.toLowerCase()}`,
        description: status === 'Approved' ? 'Welcome SMS & email sent' : reason || 'Status updated',
        actor: currentUser?.name || 'Admin',
      });
      showToast({
        title: `Partner ${status}`,
        description: status === 'Approved' ? `Notification SMS/Email sent to ${partner.name}` : reason,
        variant: status === 'Approved' ? 'success' : 'warning',
      });
    }
  };

  const updatePartnerAvailability = (id: string, availability: DeliveryPartner['availability']) => {
    setDeliveryPartners((prev) => prev.map((p) => (p.id === id ? { ...p, availability } : p)));
    showToast({ title: `Partner availability set to ${availability}`, variant: 'info' });
  };

  const addOffer = (offer: Omit<Offer, 'id' | 'usageCount'>) => {
    const newOffer: Offer = {
      ...offer,
      id: `OFR-${String(offers.length + 1).padStart(2, '0')}`,
      usageCount: 0,
    };
    setOffers((prev) => [newOffer, ...prev]);
    showToast({ title: `Offer ${newOffer.code} created`, variant: 'success' });
  };

  const updateOffer = (id: string, updates: Partial<Offer>) => {
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, ...updates } : o)));
    showToast({ title: 'Offer updated', variant: 'success' });
  };

  const deleteOffer = (id: string) => {
    setOffers((prev) => prev.filter((o) => o.id !== id));
    showToast({ title: 'Offer deleted', variant: 'info' });
  };

  const updateReturnStatus = (id: string, status: ReturnStatus) => {
    const nowLabel = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setReturns((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status, timeline: advanceReturnTimeline(r.timeline, status, nowLabel) } : r
      )
    );
    pushActivity({
      type: 'refund',
      title: `Return ${id} marked as ${status}`,
      description: `Updated by ${currentUser?.name || 'Admin'}`,
      actor: currentUser?.name || 'Admin',
    });
    showToast({ title: `Return ${id} → ${status}`, variant: status === 'Rejected' ? 'warning' : 'success' });
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    showToast({ title: 'All notifications marked as read', variant: 'info' });
  };

  const sendCustomerAnnouncement = (title: string, message: string) => {
    const newNotif: AppNotification = {
      id: `NTF-${Date.now()}`,
      title: `Broadcast Sent: ${title}`,
      message,
      category: 'System',
      timestamp: 'Just now',
      isRead: true,
    };
    setNotifications((prev) => [newNotif, ...prev]);
    showToast({ title: 'Announcement dispatched to all customers', description: title, variant: 'success' });
  };

  const updateSettings = (updates: Partial<AppSettings>) => {
    const cid = currentUser?.clientId || 'CLI-001';
    const onlineEnabled = isFeatureEnabledForClient(cid, 'payment_gateway', entitlements);
    const sanitized: Partial<AppSettings> = { ...updates };

    if (!onlineEnabled) {
      if (sanitized.upiEnabled) sanitized.upiEnabled = false;
      if (sanitized.cardsEnabled) sanitized.cardsEnabled = false;
      if (
        sanitized.defaultPaymentMethod &&
        sanitized.defaultPaymentMethod !== 'Cash on Delivery'
      ) {
        sanitized.defaultPaymentMethod = 'Cash on Delivery';
      }
    }

    const nextSettings: AppSettings = { ...settings, ...sanitized };
    setSettingsByClient((prev) => {
      const nextMap = { ...prev, [cid]: nextSettings };
      localStorage.setItem('arvestcart_client_settings', JSON.stringify(nextMap));
      return nextMap;
    });

    if (
      updates.codEnabled !== undefined ||
      updates.upiEnabled !== undefined ||
      updates.cardsEnabled !== undefined ||
      updates.defaultPaymentMethod !== undefined
    ) {
      recordAuditLog({
        action: 'PAYMENT_SETTINGS_UPDATED',
        module: 'System Settings',
        entityType: 'AppSettings',
        entityId: cid,
        clientId: cid,
        previousValue: `COD=${settings.codEnabled}, Default=${settings.defaultPaymentMethod}`,
        newValue: `COD=${nextSettings.codEnabled}, Default=${nextSettings.defaultPaymentMethod}`,
      });
    }
    showToast({ title: 'Settings saved', variant: 'success' });
  };

  const addStaffUser = (user: Omit<AuthUser, 'id' | 'lastLogin'>) => {
    if (currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin') return;
    const safeRole: UserRole = currentUser.role === 'super_admin' ? user.role : 'supervisor';
    const created: AuthUser = {
      ...user,
      role: safeRole,
      clientId: currentUser.role === 'super_admin' ? user.clientId : currentUser.clientId,
      id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      lastLogin: 'Never',
    };
    setUsers((prev) => [...prev, created]);
    showToast({ title: `Account created for ${created.name}`, variant: 'success' });
  };

  const toggleStaffUserStatus = (id: string) => {
    const target = users.find((u) => u.id === id);
    if (!target || target.role === 'super_admin') {
      showToast({ title: 'Operation not permitted', variant: 'error' });
      return;
    }
    if (
      currentUser?.role !== 'super_admin' &&
      target.clientId !== currentUser?.clientId
    ) {
      showToast({ title: 'Cross-client access denied', variant: 'error' });
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u))
    );
    showToast({ title: 'Staff account status updated', variant: 'info' });
  };

  const addWarehouse = (
    input: WarehouseInput
  ): { ok: boolean; error?: string; warehouse?: Warehouse } => {
    if (currentUser?.role !== 'super_admin') {
      return { ok: false, error: 'Only Super Admin can create warehouses.' };
    }
    const normalizedCode = input.warehouseCode.trim().toUpperCase();
    if (warehouses.some((w) => w.warehouseCode.toUpperCase() === normalizedCode)) {
      return { ok: false, error: `Warehouse code "${normalizedCode}" already exists.` };
    }
    const coordErr = validateCoordinates(input.latitude, input.longitude);
    if (coordErr) return { ok: false, error: coordErr };
    const radErr = validateRadiusKm(input.deliveryRadiusKm);
    if (radErr) return { ok: false, error: radErr };

    const now = new Date().toISOString();
    const created: Warehouse = {
      ...input,
      clientId: input.clientId || clients[0]?.id || 'CLI-001',
      warehouseCode: normalizedCode,
      id: `WH-${String(warehouses.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-3)}`,
      createdAt: now,
      updatedAt: now,
    };
    setWarehouses((prev) => [created, ...prev]);
    recordAuditLog({
      action: 'WAREHOUSE_CREATED',
      module: 'Warehouse Management',
      entityType: 'Warehouse',
      entityId: created.id,
      clientId: created.clientId,
      newValue: `${created.warehouseName} (${created.deliveryRadiusKm} km)`,
    });
    showToast({
      title: `Warehouse "${created.warehouseName}" created`,
      description: `${created.deliveryRadiusKm} km service radius configured`,
      variant: 'success',
    });
    return { ok: true, warehouse: created };
  };

  const updateWarehouse = (
    id: string,
    updates: Partial<WarehouseInput>
  ): { ok: boolean; error?: string } => {
    if (currentUser?.role !== 'super_admin') {
      return { ok: false, error: 'Only Super Admin can modify warehouses.' };
    }
    const existing = warehouses.find((w) => w.id === id);
    if (!existing) return { ok: false, error: 'Warehouse not found.' };

    const nextCode = (updates.warehouseCode ?? existing.warehouseCode).trim().toUpperCase();
    if (
      warehouses.some((w) => w.id !== id && w.warehouseCode.toUpperCase() === nextCode)
    ) {
      return { ok: false, error: `Warehouse code "${nextCode}" already exists.` };
    }

    const nextLat = updates.latitude ?? existing.latitude;
    const nextLng = updates.longitude ?? existing.longitude;
    const coordErr = validateCoordinates(nextLat, nextLng);
    if (coordErr) return { ok: false, error: coordErr };

    const nextRadius = updates.deliveryRadiusKm ?? existing.deliveryRadiusKm;
    const radErr = validateRadiusKm(nextRadius);
    if (radErr) return { ok: false, error: radErr };

    const now = new Date().toISOString();
    setWarehouses((prev) =>
      prev.map((w) =>
        w.id === id
          ? {
              ...w,
              ...updates,
              warehouseCode: nextCode,
              updatedAt: now,
            }
          : w
      )
    );
    recordAuditLog({
      action:
        updates.clientId && updates.clientId !== existing.clientId
          ? 'WAREHOUSE_REASSIGNED'
          : 'WAREHOUSE_UPDATED',
      module: 'Warehouse Management',
      entityType: 'Warehouse',
      entityId: id,
      clientId: updates.clientId ?? existing.clientId,
      previousValue: `${existing.warehouseName} (${existing.clientId || 'Unassigned'}, ${existing.deliveryRadiusKm} km)`,
      newValue: `${updates.warehouseName ?? existing.warehouseName} (${updates.clientId ?? existing.clientId}, ${nextRadius} km)`,
    });
    showToast({
      title: 'Warehouse updated',
      description: `${updates.warehouseName ?? existing.warehouseName} saved`,
      variant: 'success',
    });
    return { ok: true };
  };

  const toggleWarehouseStatus = (id: string) => {
    if (currentUser?.role !== 'super_admin') return;
    const target = warehouses.find((w) => w.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
    setWarehouses((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, status: nextStatus, updatedAt: new Date().toISOString() } : w
      )
    );
    recordAuditLog({
      action: nextStatus === 'Active' ? 'WAREHOUSE_ACTIVATED' : 'WAREHOUSE_DEACTIVATED',
      module: 'Warehouse Management',
      entityType: 'Warehouse',
      entityId: id,
      clientId: target.clientId,
      previousValue: target.status,
      newValue: nextStatus,
    });
    showToast({
      title: `${target.warehouseName} marked ${nextStatus}`,
      description:
        nextStatus === 'Inactive'
          ? 'Excluded from customer serviceability checks'
          : 'Now eligible for customer orders within radius',
      variant: nextStatus === 'Active' ? 'success' : 'warning',
    });
  };

  const updateWarehouseRadius = (
    id: string,
    radiusKm: number
  ): { ok: boolean; error?: string } => {
    if (currentUser?.role !== 'super_admin') {
      return { ok: false, error: 'Only Super Admin can change warehouse radius.' };
    }
    const target = warehouses.find((w) => w.id === id);
    if (!target) return { ok: false, error: 'Warehouse not found.' };
    const radErr = validateRadiusKm(radiusKm);
    if (radErr) return { ok: false, error: radErr };

    setWarehouses((prev) =>
      prev.map((w) =>
        w.id === id
          ? { ...w, deliveryRadiusKm: radiusKm, updatedAt: new Date().toISOString() }
          : w
      )
    );
    recordAuditLog({
      action: 'WAREHOUSE_RADIUS_UPDATED',
      module: 'Warehouse Management',
      entityType: 'Warehouse',
      entityId: id,
      clientId: target.clientId,
      previousValue: `${target.deliveryRadiusKm} km`,
      newValue: `${radiusKm} km`,
    });
    showToast({
      title: 'Delivery radius updated',
      description: `Service coverage updated to ${radiusKm} km`,
      variant: 'success',
    });
    return { ok: true };
  };

  const deleteWarehouse = (id: string) => {
    const target = warehouses.find((w) => w.id === id);
    if (!target) return;
    setWarehouses((prev) => prev.filter((w) => w.id !== id));
    showToast({
      title: `Removed warehouse "${target.warehouseName}"`,
      variant: 'info',
    });
  };

  const checkServiceability = useCallback(
    (lat: number, lng: number) => checkAddressServiceability(lat, lng, warehouses),
    [warehouses]
  );

  const addDeliverySlot = (
    input: DeliverySlotInput
  ): { ok: boolean; error?: string; slot?: DeliverySlot } => {
    const err = validateSlotInput(input, deliverySlots);
    if (err) return { ok: false, error: err };

    const now = new Date().toISOString();
    const created: DeliverySlot = {
      ...input,
      id: `SLOT-${String(deliverySlots.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-3)}`,
      createdAt: now,
      updatedAt: now,
    };
    setDeliverySlots((prev) => [...prev, created]);
    showToast({
      title: `Delivery slot "${created.name}" created`,
      description: `${formatTime12h(created.startTime)} – ${formatTime12h(created.endTime)}`,
      variant: 'success',
    });
    return { ok: true, slot: created };
  };

  const updateDeliverySlot = (
    id: string,
    updates: Partial<DeliverySlotInput>
  ): { ok: boolean; error?: string } => {
    const existing = deliverySlots.find((s) => s.id === id);
    if (!existing) return { ok: false, error: 'Delivery slot not found.' };

    const merged: DeliverySlotInput = {
      name: updates.name ?? existing.name,
      startTime: updates.startTime ?? existing.startTime,
      endTime: updates.endTime ?? existing.endTime,
      slotType: updates.slotType ?? existing.slotType,
      warehouseId: updates.warehouseId ?? existing.warehouseId,
      applicableDays: updates.applicableDays ?? existing.applicableDays,
      capacity: updates.capacity ?? existing.capacity,
      cutoffMinutesBefore: updates.cutoffMinutesBefore ?? existing.cutoffMinutesBefore,
      deliveryFee: updates.deliveryFee ?? existing.deliveryFee,
      minOrderValue: updates.minOrderValue ?? existing.minOrderValue,
      status: updates.status ?? existing.status,
    };

    const err = validateSlotInput(merged, deliverySlots, id);
    if (err) return { ok: false, error: err };

    setDeliverySlots((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, ...merged, updatedAt: new Date().toISOString() } : s
      )
    );
    showToast({ title: `Updated slot "${merged.name}"`, variant: 'success' });
    return { ok: true };
  };

  const toggleDeliverySlotStatus = (id: string) => {
    const target = deliverySlots.find((s) => s.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'Disabled' : 'Active';
    setDeliverySlots((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: nextStatus, updatedAt: new Date().toISOString() } : s
      )
    );
    showToast({
      title: `${target.name} ${nextStatus === 'Active' ? 'enabled' : 'disabled'}`,
      description:
        nextStatus === 'Disabled'
          ? 'Hidden from new customer checkouts; existing bookings remain intact.'
          : 'Now visible to eligible customers.',
      variant: nextStatus === 'Active' ? 'success' : 'warning',
    });
  };

  const copyDayScheduleToDays = (
    warehouseId: string,
    sourceDay: Weekday,
    targetDays: Weekday[]
  ) => {
    if (targetDays.length === 0) return;
    setDeliverySlots((prev) =>
      prev.map((slot) => {
        if (slot.warehouseId !== warehouseId) return slot;
        const sourceHas = slot.applicableDays.includes(sourceDay);
        const nextDays = new Set(slot.applicableDays);
        for (const td of targetDays) {
          if (sourceHas) nextDays.add(td);
          else nextDays.delete(td);
        }
        return {
          ...slot,
          applicableDays: Array.from(nextDays),
          updatedAt: new Date().toISOString(),
        };
      })
    );
    showToast({
      title: `Copied ${sourceDay} schedule`,
      description: `Applied to ${targetDays.join(', ')}`,
      variant: 'success',
    });
  };

  const updateFastDeliveryConfig = (
    updates: Partial<FastDeliveryConfig>
  ): { ok: boolean; error?: string } => {
    const merged = { ...fastDeliveryConfig, ...updates };
    if (merged.estimatedMinMins <= 0 || merged.estimatedMaxMins < merged.estimatedMinMins) {
      return { ok: false, error: 'Estimated delivery window must have valid min <= max minutes.' };
    }
    if (merged.capacityPerHour <= 0) {
      return { ok: false, error: 'Fast delivery hourly capacity must be greater than 0.' };
    }
    if (merged.deliveryFee < 0 || merged.minOrderValue < 0 || merged.maxDistanceKm <= 0) {
      return { ok: false, error: 'Fee, minimum order, and max distance must be non-negative.' };
    }
    setFastDeliveryConfig(merged);
    showToast({ title: 'Fast Delivery settings saved', variant: 'success' });
    return { ok: true };
  };

  const reserveDeliverySlot = (params: {
    warehouseId: string;
    deliverySlotId: string;
    deliveryDate: string;
    orderId: string;
  }): { ok: boolean; error?: string; reservation?: SlotReservation } => {
    const avail = getSlotsAvailabilityForDate({
      warehouseId: params.warehouseId,
      deliveryDate: params.deliveryDate,
      slots: deliverySlots,
      reservations: slotReservations,
    }).find((a) => a.slot.id === params.deliverySlotId);

    if (!avail) {
      return { ok: false, error: 'Selected delivery slot is not available for this warehouse/date.' };
    }
    if (avail.status === 'Expired') {
      return { ok: false, error: 'Order cutoff time for this slot has passed.' };
    }
    if (avail.remainingCapacity <= 0 || avail.status === 'Fully Booked') {
      return { ok: false, error: 'This delivery slot just filled up. Please choose another slot.' };
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();
    const reservation: SlotReservation = {
      id: `RES-${Date.now().toString().slice(-6)}`,
      warehouseId: params.warehouseId,
      deliverySlotId: params.deliverySlotId,
      deliveryDate: params.deliveryDate,
      orderId: params.orderId,
      status: 'Booked',
      expiresAt,
      createdAt: now.toISOString(),
    };
    setSlotReservations((prev) => [...prev, reservation]);
    return { ok: true, reservation };
  };

  const releaseSlotReservation = (reservationIdOrOrderId: string) => {
    setSlotReservations((prev) =>
      prev.map((r) =>
        r.id === reservationIdOrOrderId || r.orderId === reservationIdOrOrderId
          ? { ...r, status: 'Released' }
          : r
      )
    );
  };

  const placeCustomerOrderWithSchedule = (params: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    locationArea: string;
    customerLat: number;
    customerLng: number;
    orderAmount: number;
    deliveryMethod: DeliveryMethod;
    deliveryDate?: string;
    deliverySlotId?: string;
    paymentMethod?: Order['paymentMethod'];
  }): { ok: boolean; error?: string; order?: Order } => {
    const activeClientWarehouses =
      currentUser?.role === 'super_admin'
        ? warehouses
        : warehouses.filter((w) => (w.clientId || 'CLI-001') === currentUser?.clientId);
    const serviceability = checkAddressServiceability(
      params.customerLat,
      params.customerLng,
      activeClientWarehouses
    );
    if (!serviceability.serviceable || !serviceability.selectedWarehouse) {
      return { ok: false, error: serviceability.message };
    }

    const wh = serviceability.selectedWarehouse;
    const whClientId = wh.clientId || currentUser?.clientId || 'CLI-001';
    const onlineAllowed = isFeatureEnabledForClient(whClientId, 'payment_gateway', entitlements);
    const chosenPayment = params.paymentMethod || settings.defaultPaymentMethod || 'Cash on Delivery';

    if (chosenPayment !== 'Cash on Delivery' && !onlineAllowed) {
      return {
        ok: false,
        error: 'Online Payment is disabled for this client. Please choose Cash on Delivery.',
      };
    }

    const orderId = `ORD-${1050 + orders.length}`;
    let deliveryFee = 0;
    let slotLabel = '';
    const todayStr = new Date().toISOString().slice(0, 10);
    let deliveryDate = params.deliveryDate || todayStr;

    if (params.deliveryMethod === 'Fast') {
      const fastCheck = checkFastDeliveryEligibility({
        customerLat: params.customerLat,
        customerLng: params.customerLng,
        warehouses,
        fastConfig: fastDeliveryConfig,
        orderAmount: params.orderAmount,
      });
      if (!fastCheck.eligible) {
        return { ok: false, error: fastCheck.reason || 'Fast Delivery is currently unavailable.' };
      }
      deliveryFee = fastCheck.deliveryFee;
      slotLabel = `Fast Delivery (${fastCheck.estimatedWindowLabel})`;
      deliveryDate = todayStr;
      setFastDeliveryConfig((prev) => ({
        ...prev,
        bookedThisHour: prev.bookedThisHour + 1,
      }));
    } else {
      if (!params.deliverySlotId) {
        return { ok: false, error: 'Please select a delivery slot.' };
      }
      const res = reserveDeliverySlot({
        warehouseId: wh.id,
        deliverySlotId: params.deliverySlotId,
        deliveryDate,
        orderId,
      });
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      const slot = deliverySlots.find((s) => s.id === params.deliverySlotId)!;
      if (params.orderAmount < slot.minOrderValue) {
        releaseSlotReservation(orderId);
        return {
          ok: false,
          error: `Minimum order value for "${slot.name}" is ₹${slot.minOrderValue}.`,
        };
      }
      deliveryFee =
        slot.deliveryFee > 0
          ? slot.deliveryFee
          : settings.deliveryCharge +
            Math.round((serviceability.distanceKm ?? 0) * (settings.deliveryChargePerKm || 0));
      slotLabel = `${slot.name} (${formatTime12h(slot.startTime)} – ${formatTime12h(slot.endTime)})`;
    }

    const newOrder: Order = {
      id: orderId,
      customerId: `CUST-${Date.now().toString().slice(-4)}`,
      customerName: params.customerName,
      customerPhone: params.customerPhone,
      deliveryAddress: params.deliveryAddress,
      locationArea: params.locationArea,
      orderDate: new Date().toISOString(),
      items: [],
      itemSubtotal: params.orderAmount,
      deliveryFee,
      discount: 0,
      finalAmount: params.orderAmount + deliveryFee,
      paymentMethod: chosenPayment,
      paymentStatus: 'Pending',
      transactionRef: `TXN-${Date.now().toString().slice(-6)}`,
      orderStatus: 'Confirmed',
      warehouseId: wh.id,
      warehouseName: wh.warehouseName,
      deliveryMethod: params.deliveryMethod,
      deliveryDate,
      deliverySlotId: params.deliverySlotId,
      deliverySlotLabel: slotLabel,
      estimatedDeliveryTime:
        params.deliveryMethod === 'Fast'
          ? `${fastDeliveryConfig.estimatedMinMins}–${fastDeliveryConfig.estimatedMaxMins} mins`
          : slotLabel,
      timeline: [
        {
          status: 'Confirmed',
          timestamp: new Date().toISOString(),
          note: `Scheduled via ${wh.warehouseName} • ${slotLabel}`,
          completed: true,
        },
      ],
    };

    setOrders((prev) => [newOrder, ...prev]);
    showToast({
      title: `Order ${orderId} placed`,
      description: `${wh.warehouseName} • ${slotLabel}`,
      variant: 'success',
    });
    return { ok: true, order: newOrder };
  };

  const recordAuditLog = useCallback(
    (entry: Omit<AuditLog, 'id' | 'actorId' | 'actorName' | 'actorRole' | 'timestamp'>) => {
      const log: AuditLog = {
        ...entry,
        id: `AUD-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
        actorId: currentUser?.id || 'SYSTEM',
        actorName: currentUser?.name || 'System',
        actorRole: currentUser?.role || 'super_admin',
        timestamp: new Date().toISOString(),
      };
      setAuditLogs((prev) => [log, ...prev]);
    },
    [currentUser]
  );

  const addClient = (client: Omit<Client, 'id' | 'createdAt'>): Client => {
    const created: Client = {
      ...client,
      id: `CLI-${String(clients.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString(),
    };
    setClients((prev) => [created, ...prev]);
    recordAuditLog({
      action: 'CLIENT_CREATED',
      module: 'Client Management',
      entityType: 'Client',
      entityId: created.id,
      clientId: created.id,
      newValue: `${created.name} (${created.packageName})`,
    });
    showToast({ title: `Client "${created.name}" onboarded`, variant: 'success' });
    return created;
  };

  const updateClient = (id: string, updates: Partial<Client>) => {
    const existing = clients.find((c) => c.id === id);
    if (!existing) return;
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    recordAuditLog({
      action: 'CLIENT_UPDATED',
      module: 'Client Management',
      entityType: 'Client',
      entityId: id,
      clientId: id,
      previousValue: `${existing.name} (${existing.status})`,
      newValue: `${updates.name ?? existing.name} (${updates.status ?? existing.status})`,
    });
    showToast({ title: 'Client details updated', variant: 'success' });
  };

  const createAdminAccount = (input: {
    name: string;
    email: string;
    phone: string;
    clientId: string;
    permissions: PermissionKey[];
  }): { ok: boolean; error?: string; user?: AuthUser } => {
    if (currentUser?.role !== 'super_admin') {
      return { ok: false, error: 'Only Super Admin can create Admin accounts.' };
    }
    const emailNorm = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === emailNorm)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const now = new Date().toISOString();
    const created: AuthUser = {
      id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      name: input.name.trim(),
      email: emailNorm,
      phone: input.phone.trim(),
      role: 'admin',
      clientId: input.clientId,
      permissions: input.permissions,
      avatar:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
      status: 'Active',
      lastLogin: 'Never',
      createdAt: now,
      updatedAt: now,
    };
    setUsers((prev) => [...prev, created]);
    recordAuditLog({
      action: 'ADMIN_CREATED',
      module: 'Admin Accounts',
      entityType: 'AuthUser',
      entityId: created.id,
      clientId: created.clientId,
      newValue: `${created.name} (${created.email}) • ${created.permissions?.length || 0} perms`,
    });
    showToast({ title: `Admin account created for ${created.name}`, variant: 'success' });
    return { ok: true, user: created };
  };

  const updateAdminAccount = (
    id: string,
    updates: Partial<
      Pick<AuthUser, 'name' | 'email' | 'phone' | 'clientId' | 'permissions' | 'status'>
    >
  ): { ok: boolean; error?: string } => {
    if (currentUser?.role !== 'super_admin') {
      return { ok: false, error: 'Only Super Admin can modify Admin accounts.' };
    }
    const existing = users.find((u) => u.id === id);
    if (!existing || existing.role === 'super_admin') {
      return { ok: false, error: 'Target Admin account not found.' };
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, ...updates, updatedAt: new Date().toISOString() } : u
      )
    );
    recordAuditLog({
      action:
        updates.status && updates.status !== existing.status
          ? updates.status === 'Active'
            ? 'ADMIN_ACTIVATED'
            : 'ADMIN_DEACTIVATED'
          : 'ADMIN_UPDATED',
      module: 'Admin Accounts',
      entityType: 'AuthUser',
      entityId: id,
      clientId: updates.clientId ?? existing.clientId,
      previousValue: `${existing.status} • ${existing.permissions?.length ?? 'default'} perms`,
      newValue: `${updates.status ?? existing.status} • ${(updates.permissions ?? existing.permissions)?.length ?? 'default'} perms`,
    });
    showToast({ title: `Updated Admin "${updates.name ?? existing.name}"`, variant: 'success' });
    return { ok: true };
  };

  const toggleClientFeature = (
    clientId: string,
    featureKey: FeatureKey,
    enabled: boolean
  ): { ok: boolean; error?: string } => {
    if (currentUser?.role !== 'super_admin') {
      return { ok: false, error: 'Only Super Admin can toggle platform features.' };
    }
    const err = validateFeatureToggle(clientId, featureKey, enabled, entitlements);
    if (err) return { ok: false, error: err };

    const now = new Date().toISOString();
    setEntitlements((prev) => {
      const exists = prev.some((e) => e.clientId === clientId && e.featureKey === featureKey);
      if (exists) {
        return prev.map((e) =>
          e.clientId === clientId && e.featureKey === featureKey
            ? { ...e, enabled, lastModifiedAt: now, modifiedBy: currentUser.name }
            : e
        );
      }
      return [
        ...prev,
        { clientId, featureKey, enabled, lastModifiedAt: now, modifiedBy: currentUser.name },
      ];
    });

    recordAuditLog({
      action: enabled ? 'FEATURE_ENABLED' : 'FEATURE_DISABLED',
      module: 'Feature Management',
      entityType: 'ClientFeatureEntitlement',
      entityId: `${clientId}:${featureKey}`,
      clientId,
      previousValue: `enabled=${!enabled}`,
      newValue: `enabled=${enabled}`,
    });
    showToast({
      title: `Feature ${enabled ? 'enabled' : 'disabled'}`,
      description: `${featureKey} for ${clientId}`,
      variant: enabled ? 'success' : 'warning',
    });
    return { ok: true };
  };

  const scopedUsers = useMemo(() => {
    if (currentUser?.role === 'super_admin') return users;
    return users.filter(
      (u) => u.role !== 'super_admin' && u.clientId === currentUser?.clientId
    );
  }, [currentUser, users]);

  const scopedWarehouses = useMemo(() => {
    if (currentUser?.role === 'super_admin') return warehouses;
    return warehouses.filter((w) => (w.clientId || 'CLI-001') === currentUser?.clientId);
  }, [currentUser, warehouses]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users: scopedUsers,
        orders,
        products,
        categories,
        farmers,
        customers,
        deliveryPartners,
        inventoryHistory,
        offers,
        returns,
        notifications,
        activityLogs,
        settings,
        warehouses: scopedWarehouses,
        deliverySlots,
        slotReservations,
        fastDeliveryConfig,
        clients,
        entitlements,
        auditLogs,
        toasts,
        showToast,
        dismissToast,
        login,
        loginAsRole,
        logout,
        updateOrderStatus,
        confirmCodPaymentCollected,
        assignDeliveryPartner,
        addProduct,
        updateProduct,
        adjustStock,
        addCategory,
        updateCategory,
        addFarmer,
        updateFarmer,
        toggleCustomerStatus,
        addDeliveryPartner,
        updatePartnerApproval,
        updatePartnerAvailability,
        addOffer,
        updateOffer,
        deleteOffer,
        updateReturnStatus,
        markNotificationRead,
        markAllNotificationsRead,
        sendCustomerAnnouncement,
        updateSettings,
        addStaffUser,
        toggleStaffUserStatus,
        addWarehouse,
        updateWarehouse,
        toggleWarehouseStatus,
        updateWarehouseRadius,
        deleteWarehouse,
        checkServiceability,
        addDeliverySlot,
        updateDeliverySlot,
        toggleDeliverySlotStatus,
        copyDayScheduleToDays,
        updateFastDeliveryConfig,
        reserveDeliverySlot,
        releaseSlotReservation,
        placeCustomerOrderWithSchedule,
        recordAuditLog,
        addClient,
        updateClient,
        createAdminAccount,
        updateAdminAccount,
        toggleClientFeature,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
