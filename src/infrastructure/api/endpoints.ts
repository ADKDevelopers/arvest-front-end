export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    me: '/auth/me',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    changePassword: '/auth/change-password',
  },
  dashboard: {
    summary: '/dashboard/summary',
    revenueAnalytics: '/dashboard/revenue-analytics',
  },
  customers: {
    list: '/customers',
    detail: (id: string) => `/customers/${id}`,
  },
  vendors: {
    list: '/vendors',
    detail: (id: string) => `/vendors/${id}`,
  },
  deliveryPartners: {
    list: '/delivery-partners',
    detail: (id: string) => `/delivery-partners/${id}`,
    approval: (id: string) => `/delivery-partners/${id}/approval`,
    availability: (id: string) => `/delivery-partners/${id}/availability`,
  },
  orders: {
    list: '/orders',
    detail: (id: string) => `/orders/${id}`,
    status: (id: string) => `/orders/${id}/status`,
    assignPartner: (id: string) => `/orders/${id}/assign-partner`,
    exportCsv: '/orders/export',
  },
  dispatch: {
    queue: '/dispatch/queue',
    activities: '/dispatch/activities',
  },
  products: {
    list: '/products',
    detail: (id: string) => `/products/${id}`,
    pricing: (id: string) => `/products/${id}/pricing`,
  },
  categories: {
    list: '/categories',
    detail: (id: string) => `/categories/${id}`,
  },
  inventory: {
    overview: '/inventory',
    adjustments: '/inventory/adjustments',
    movements: '/inventory/movements',
  },
  offers: {
    list: '/offers',
    detail: (id: string) => `/offers/${id}`,
  },
  returns: {
    list: '/returns',
    detail: (id: string) => `/returns/${id}`,
    status: (id: string) => `/returns/${id}/status`,
  },
  notifications: {
    list: '/notifications',
    read: (id: string) => `/notifications/${id}/read`,
    readAll: '/notifications/read-all',
    broadcast: '/notifications/broadcast',
  },
  activityLogs: '/activity-logs',
  reports: {
    data: '/reports',
    exportCsv: '/reports/export',
  },
  settings: '/settings',
  staffUsers: {
    list: '/staff-users',
    status: (id: string) => `/staff-users/${id}/status`,
  },
  uploads: {
    upload: '/uploads',
    signedUrl: (id: string) => `/documents/${id}/signed-url`,
  },
} as const;
