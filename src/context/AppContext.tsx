import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  ActivityLog,
  AdjustmentType,
  AppNotification,
  AppSettings,
  AuthUser,
  Category,
  Customer,
  DeliveryPartner,
  Farmer,
  InventoryHistoryEntry,
  Offer,
  Order,
  OrderStatus,
  Product,
  ReturnRequest,
  ReturnStatus,
  UserRole,
} from '../types';
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_DELIVERY_PARTNERS,
  INITIAL_FARMERS,
  INITIAL_INVENTORY_HISTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_RETURNS,
  INITIAL_SETTINGS,
  MOCK_USERS,
} from '../data/mockData';
import { computeStockAdjustment } from '../domain/inventory';
import { advanceOrderTimeline, advanceReturnTimeline } from '../domain/orders';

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
  toasts: ToastItem[];

  showToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;

  login: (email: string, password: string) => Promise<{ ok: boolean; user?: AuthUser; error?: string }>;
  loginAsRole: (role: UserRole) => void;
  logout: () => void;

  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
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
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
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
          paymentStatus: status === 'Refunded' ? 'Refunded' : status === 'Delivered' ? 'Paid' : o.paymentStatus,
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
    setSettings((prev) => ({ ...prev, ...updates }));
    showToast({ title: 'Settings saved', variant: 'success' });
  };

  const addStaffUser = (user: Omit<AuthUser, 'id' | 'lastLogin'>) => {
    const created: AuthUser = {
      ...user,
      id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      lastLogin: 'Never',
    };
    setUsers((prev) => [...prev, created]);
    showToast({ title: `Account created for ${created.name}`, variant: 'success' });
  };

  const toggleStaffUserStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u))
    );
    showToast({ title: 'Staff account status updated', variant: 'info' });
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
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
        toasts,
        showToast,
        dismissToast,
        login,
        loginAsRole,
        logout,
        updateOrderStatus,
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
