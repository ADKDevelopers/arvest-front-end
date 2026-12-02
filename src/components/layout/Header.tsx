import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Calendar,
  ChevronRight,
  LogOut,
  Menu,
  Monitor,
  Moon,
  PanelLeftOpen,
  Plus,
  Search,
  ShieldCheck,
  Sun,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ThemeMode, useTheme } from '../../context/ThemeContext';
import { HeaderSkeleton } from '../ui/Skeleton';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/orders': 'Order Management',
  '/products': 'Product Catalog',
  '/products/new': 'Add New Product',
  '/inventory': 'Inventory Control',
  '/categories': 'Categories',
  '/pricing': 'Pricing Management',
  '/visibility': 'App Visibility & Preview',
  '/farmers': 'Vendor Management',
  '/customers': 'Customers',
  '/delivery-partners': 'Delivery Partners',
  '/delivery-ops': 'Delivery Operations',
  '/delivery-scheduling': 'Delivery Scheduling',
  '/dispatch-center': 'Dispatch Center',
  '/offers': 'Offers & Discounts',
  '/returns': 'Returns & Refunds',
  '/notifications': 'Notification Center',
  '/reports': 'Reports & Analytics',
  '/settings': 'System Settings',
  '/super-admin/clients': 'Client Management',
  '/super-admin/admins': 'Admin Accounts',
  '/super-admin/features': 'Feature Management',
  '/super-admin/customers': 'Platform Customers',
  '/super-admin/warehouses': 'Warehouse & Service Areas',
  '/super-admin/audit-reports': 'Audit Log Reports',
};

export const Header: React.FC<{
  onOpenMobileSidebar: () => void;
  sidebarCollapsed?: boolean;
  onExpandSidebar?: () => void;
  isHeaderLoading?: boolean;
}> = ({
  onOpenMobileSidebar,
  sidebarCollapsed = false,
  onExpandSidebar,
  isHeaderLoading = false,
}) => {
  const {
    currentUser,
    logout,
    loginAsRole,
    orders,
    products,
    customers,
    deliveryPartners,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const pageTitle = ROUTE_TITLES[location.pathname] || 'ArvestCart Operations';

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { type: string; label: string; sub: string; to: string }[] = [];

    orders
      .filter((o) => o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((o) =>
        results.push({
          type: 'Order',
          label: `${o.id} — ${o.customerName}`,
          sub: `${o.orderStatus} • ₹${o.finalAmount}`,
          to: '/orders',
        })
      );

    products
      .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((p) =>
        results.push({
          type: 'Product',
          label: p.name,
          sub: `₹${p.sellingPrice}/${p.unit} • Stock: ${p.stockQuantity}`,
          to: '/products',
        })
      );

    if (currentUser?.role === 'admin') {
      customers
        .filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q))
        .slice(0, 2)
        .forEach((c) =>
          results.push({
            type: 'Customer',
            label: c.name,
            sub: `${c.phone} • ${c.totalOrders} orders`,
            to: '/customers',
          })
        );

      deliveryPartners
        .filter((d) => d.name.toLowerCase().includes(q) || d.phone.includes(q))
        .slice(0, 2)
        .forEach((d) =>
          results.push({
            type: 'Partner',
            label: d.name,
            sub: `${d.availability} • ${d.vehicleNumber}`,
            to: '/delivery-partners',
          })
        );
    }

    return results;
  }, [searchQuery, orders, products, customers, deliveryPartners, currentUser?.role]);

  const pathSegments = location.pathname.split('/').filter(Boolean);

  if (isHeaderLoading) {
    return (
      <header
        className="sticky top-0 z-30 border-b border-[#E6EBE5] bg-white/90 backdrop-blur-md"
        aria-busy="true"
      >
        <HeaderSkeleton />
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6EBE5] bg-white/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Left: Mobile toggle + Breadcrumb */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="rounded-xl border border-[#E6EBE5] p-2 text-[#17251D] hover:bg-[#F7F8F3] lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {sidebarCollapsed && onExpandSidebar && (
            <button
              type="button"
              onClick={onExpandSidebar}
              className="neu-btn-secondary hidden h-9 w-9 items-center justify-center rounded-xl lg:inline-flex"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4 text-[#174D35]" />
            </button>
          )}

          <div className="min-w-0">
            <nav className="hidden items-center gap-1.5 text-xs text-[#718078] sm:flex">
              <Link to="/" className="hover:text-[#174D35]">
                ArvestCart
              </Link>
              {pathSegments.map((seg, i) => (
                <React.Fragment key={seg + i}>
                  <ChevronRight className="h-3.5 w-3.5" />
                  <span className="capitalize text-[#17251D] font-medium">
                    {seg.replace(/-/g, ' ')}
                  </span>
                </React.Fragment>
              ))}
              {pathSegments.length === 0 && (
                <>
                  <ChevronRight className="h-3.5 w-3.5" />
                  <span className="font-medium text-[#17251D]">Dashboard</span>
                </>
              )}
            </nav>
            <p className="font-display truncate text-sm font-bold text-[#17251D] sm:hidden">
              {pageTitle}
            </p>
          </div>
        </div>

        {/* Center: Global Search */}
        <div className="relative hidden max-w-md flex-1 md:block">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#718078]" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search orders, vegetables, customers, partners..."
            className="neu-inset h-10 w-full rounded-xl pr-4 pl-10 text-sm text-[#17251D] placeholder:text-[#718078] focus:border-[#174D35] focus:bg-white focus:ring-2 focus:ring-[#174D35]/10 focus:outline-none"
          />

          {searchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute right-0 left-0 z-40 mt-2 overflow-hidden rounded-2xl border border-[#E6EBE5] bg-white shadow-xl">
              {searchResults.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#718078]">
                  No matching records found for "{searchQuery}"
                </div>
              ) : (
                <div className="divide-y divide-[#E6EBE5]">
                  {searchResults.map((res, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onMouseDown={() => {
                        navigate(res.to);
                        setSearchQuery('');
                      }}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left hover:bg-[#F7F8F3]"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#17251D]">{res.label}</p>
                        <p className="text-xs text-[#718078]">{res.sub}</p>
                      </div>
                      <span className="rounded-full bg-[#F7F8F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#174D35]">
                        {res.type}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {/* Theme Switcher */}
          <div
            className="neu-surface-soft inline-flex items-center rounded-xl p-0.5"
            role="group"
            aria-label="Theme mode"
          >
            {(
              [
                { mode: 'light' as ThemeMode, icon: Sun, label: 'Light' },
                { mode: 'dark' as ThemeMode, icon: Moon, label: 'Dark' },
                { mode: 'system' as ThemeMode, icon: Monitor, label: 'System' },
              ] as const
            ).map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTheme(mode)}
                title={`${label} theme`}
                aria-label={`${label} theme`}
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all ${
                  theme === mode
                    ? 'bg-[#174D35] text-[#B7E66B] shadow-sm'
                    : 'text-[#718078] hover:text-[#17251D]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>

          <div className="hidden items-center gap-1.5 rounded-xl border border-[#E6EBE5] bg-[#F7F8F3] px-3 py-1.5 text-xs font-medium text-[#718078] xl:flex">
            <Calendar className="h-3.5 w-3.5 text-[#174D35]" />
            <span>{todayFormatted}</span>
          </div>

          {/* Quick Action (Admin & Supervisor only) */}
          {currentUser?.role !== 'super_admin' && (
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setQuickOpen((p) => !p);
                setNotifOpen(false);
                setUserMenuOpen(false);
              }}
              className="neu-btn-primary inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
            >
              <Plus className="h-4 w-4 text-[#B7E66B]" />
              <span className="hidden sm:inline">Quick Action</span>
            </button>
            {quickOpen && (
              <div className="absolute right-0 z-40 mt-2 w-52 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-[#E6EBE5] bg-white p-1.5 shadow-xl">
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen(false);
                    navigate('/products/new');
                  }}
                  className="flex w-full items-center rounded-xl px-3 py-2 text-left text-xs font-medium text-[#17251D] hover:bg-[#F7F8F3]"
                >
                  + Add New Vegetable
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen(false);
                    navigate('/inventory');
                  }}
                  className="flex w-full items-center rounded-xl px-3 py-2 text-left text-xs font-medium text-[#17251D] hover:bg-[#F7F8F3]"
                >
                  + Record Stock Arrival
                </button>
                {currentUser?.role === 'admin' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickOpen(false);
                        navigate('/offers');
                      }}
                      className="flex w-full items-center rounded-xl px-3 py-2 text-left text-xs font-medium text-[#17251D] hover:bg-[#F7F8F3]"
                    >
                      + Create Promo Offer
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickOpen(false);
                        navigate('/orders');
                      }}
                      className="flex w-full items-center rounded-xl px-3 py-2 text-left text-xs font-medium text-[#17251D] hover:bg-[#F7F8F3]"
                    >
                      View Pending Orders
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
          )}

          {/* Notifications Bell (Admin & Supervisor only) */}
          {currentUser?.role !== 'super_admin' && (
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((p) => !p);
                setQuickOpen(false);
                setUserMenuOpen(false);
              }}
              className="neu-btn-secondary relative flex h-9 w-9 items-center justify-center rounded-xl"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D94C4C] px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 z-40 mt-2 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-[#E6EBE5] bg-white shadow-xl sm:w-96">
                <div className="flex items-center justify-between border-b border-[#E6EBE5] px-4 py-3">
                  <span className="font-display text-sm font-bold text-[#17251D]">
                    Notifications ({unreadCount} unread)
                  </span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-semibold text-[#2E8B57] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-80 divide-y divide-[#E6EBE5] overflow-y-auto">
                  {notifications.slice(0, 5).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setNotifOpen(false);
                        if (n.linkTo && currentUser?.role === 'admin') navigate(n.linkTo);
                      }}
                      className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-[#F7F8F3] ${
                        !n.isRead ? 'bg-[#B7E66B]/10' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#17251D]">{n.title}</span>
                        <span className="text-[11px] text-[#718078]">{n.timestamp}</span>
                      </div>
                      <p className="text-xs text-[#718078]">{n.message}</p>
                    </button>
                  ))}
                </div>
                {currentUser?.role === 'admin' && (
                  <Link
                    to="/notifications"
                    onClick={() => setNotifOpen(false)}
                    className="block border-t border-[#E6EBE5] bg-[#F7F8F3] py-2.5 text-center text-xs font-semibold text-[#174D35] hover:bg-[#E6EBE5]/50"
                  >
                    Open Notification Center
                  </Link>
                )}
              </div>
            )}
          </div>
          )}

          {/* User Profile & Role Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen((p) => !p);
                setNotifOpen(false);
                setQuickOpen(false);
              }}
              className="neu-btn-secondary flex items-center gap-2.5 rounded-xl py-1 pr-2.5 pl-1"
            >
              <img
                src={currentUser?.avatar}
                alt={currentUser?.name}
                className="h-7 w-7 rounded-lg object-cover"
              />
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold leading-none text-[#17251D]">
                  {currentUser?.name}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-[#718078] capitalize">
                  {currentUser?.role}
                </p>
              </div>
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 z-40 mt-2 w-56 rounded-2xl border border-[#E6EBE5] bg-white p-1.5 shadow-xl">
                <div className="border-b border-[#E6EBE5] px-3 py-2">
                  <p className="text-xs font-bold text-[#17251D]">{currentUser?.name}</p>
                  <p className="text-[11px] text-[#718078]">{currentUser?.email}</p>
                </div>
                <div className="py-1">
                  <p className="px-3 py-1 text-[10px] font-semibold tracking-wider text-[#718078] uppercase">
                    Switch Demo Role
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      loginAsRole('admin');
                      setUserMenuOpen(false);
                      navigate('/');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#17251D] hover:bg-[#F7F8F3]"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#174D35]" />
                    Admin View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      loginAsRole('supervisor');
                      setUserMenuOpen(false);
                      navigate('/');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#17251D] hover:bg-[#F7F8F3]"
                  >
                    <UserCheck className="h-4 w-4 text-[#2E8B57]" />
                    Supervisor View
                  </button>
                </div>
                <div className="border-t border-[#E6EBE5] pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#D94C4C] hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
