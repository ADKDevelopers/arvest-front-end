import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Leaf,
  Warehouse,
  FolderTree,
  Tractor,
  Users,
  Bike,
  MapPin,
  Tag,
  RotateCcw,
  Bell,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Eye,
  IndianRupee,
  Send,
  Clock,
  Building2,
  ShieldCheck,
  SlidersHorizontal,
  FileText,
  IndianRupee as RupeeIcon,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FeatureKey, UserRole } from '../../types';
import { isFeatureEnabledForClient } from '../../domain/entitlements';
import { ArvestCartLogo } from '../ui/ArvestCartLogo';
import { SidebarSkeleton } from '../ui/Skeleton';
import { useScrollLock } from '../../hooks/useScrollLock';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  featureKey?: FeatureKey;
  badge?: number;
}

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isNavigationLoading?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  isNavigationLoading = false,
}) => {
  const { currentUser, logout, orders, deliveryPartners, returns, notifications, entitlements } =
    useApp();
  const location = useLocation();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useScrollLock(mobileOpen);

  const role: UserRole = currentUser?.role || 'admin';
  const pendingOrdersCount = orders.filter((o) =>
    ['New', 'Confirmed', 'Preparing', 'Ready for Pickup'].includes(o.orderStatus)
  ).length;
  const pendingPartnersCount = deliveryPartners.filter(
    (p) => p.approvalStatus === 'Pending Approval'
  ).length;
  const pendingReturnsCount = returns.filter((r) => r.status === 'Requested').length;
  const unreadNotifsCount = notifications.filter((n) => !n.isRead).length;

  const navGroups: { title: string; items: NavItem[] }[] =
    role === 'super_admin'
      ? [
          {
            title: 'Overview',
            items: [
              { label: 'Platform Dashboard', to: '/', icon: LayoutDashboard, roles: ['super_admin'] },
            ],
          },
          {
            title: 'Client Management',
            items: [
              { label: 'Clients', to: '/super-admin/clients', icon: Building2, roles: ['super_admin'] },
              { label: 'Admin Accounts', to: '/super-admin/admins', icon: ShieldCheck, roles: ['super_admin'] },
              { label: 'Feature Management', to: '/super-admin/features', icon: SlidersHorizontal, roles: ['super_admin'] },
            ],
          },
          {
            title: 'Platform Management',
            items: [
              { label: 'Customer Management', to: '/super-admin/customers', icon: Users, roles: ['super_admin'] },
              { label: 'Warehouse & Radius', to: '/super-admin/warehouses', icon: MapPin, roles: ['super_admin'] },
            ],
          },
          {
            title: 'Security & Reports',
            items: [
              { label: 'Audit Log Reports', to: '/super-admin/audit-reports', icon: FileText, roles: ['super_admin'] },
            ],
          },
        ]
      : [
          {
            title: 'Overview',
            items: [
              { label: 'Dashboard', to: '/', icon: LayoutDashboard, roles: ['admin', 'supervisor'] },
            ],
          },
          {
            title: 'Commerce & Catalog',
            items: [
              { label: 'Orders', to: '/orders', icon: ShoppingBag, roles: ['admin'], badge: pendingOrdersCount },
              { label: 'Products', to: '/products', icon: Leaf, roles: ['admin', 'supervisor'] },
              { label: 'Inventory', to: '/inventory', icon: Warehouse, roles: ['admin', 'supervisor'] },
              { label: 'Categories', to: '/categories', icon: FolderTree, roles: ['admin', 'supervisor'] },
              { label: 'Pricing', to: '/pricing', icon: IndianRupee, roles: ['supervisor', 'admin'] },
              { label: 'App Visibility', to: '/visibility', icon: Eye, roles: ['supervisor'] },
            ],
          },
          {
            title: 'Network',
            items: [
              { label: 'Vendors', to: '/farmers', icon: Tractor, roles: ['admin'] },
              {
                label: 'Dispatch Center',
                to: '/dispatch-center',
                icon: Send,
                roles: ['admin'],
                featureKey: 'dispatch_center',
                badge: 10,
              },
              {
                label: 'Delivery Partners',
                to: '/delivery-partners',
                icon: Bike,
                roles: ['admin'],
                badge: pendingPartnersCount || undefined,
              },
              {
                label: 'Delivery Scheduling',
                to: '/delivery-scheduling',
                icon: Clock,
                roles: ['admin', 'supervisor'],
                featureKey: 'delivery_scheduling',
              },
            ],
          },
          {
            title: 'Growth & Care',
            items: [
              {
                label: 'Offers & Discounts',
                to: '/offers',
                icon: Tag,
                roles: ['admin'],
                featureKey: 'offers_discounts',
              },
              {
                label: 'Returns & Refunds',
                to: '/returns',
                icon: RotateCcw,
                roles: ['admin'],
                badge: pendingReturnsCount || undefined,
              },
              {
                label: 'Notifications',
                to: '/notifications',
                icon: Bell,
                roles: ['admin'],
                featureKey: 'customer_notifications',
                badge: unreadNotifsCount || undefined,
              },
            ],
          },
          {
            title: 'Intelligence',
            items: [
              {
                label: 'Reports & Analytics',
                to: '/reports',
                icon: BarChart3,
                roles: ['admin', 'supervisor'],
                featureKey: 'reports_analytics',
              },
              { label: 'Settings', to: '/settings', icon: Settings, roles: ['admin'] },
            ],
          },
        ];

  const renderContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;

    if (isNavigationLoading) {
      return <SidebarSkeleton collapsed={isCollapsed} />;
    }

    return (
      <div className="flex h-full flex-col bg-[#174D35] text-white dark:border-r dark:border-[#2A302D] dark:bg-[#151917]">
        {/* Brand Top */}
        <div
          className={`relative flex h-16 items-center border-b border-white/10 ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <div
            className={`flex items-center ${isCollapsed ? 'justify-center' : 'min-w-0 gap-3'}`}
          >
            {isCollapsed && !isMobile ? (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="rounded-xl transition-transform hover:scale-105 focus:outline-none"
              >
                <ArvestCartLogo size={40} />
              </button>
            ) : (
              <ArvestCartLogo size={40} />
            )}
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="font-display truncate text-base font-bold tracking-tight text-white">
                  ArvestCart
                </p>
                <p className="truncate text-[11px] font-semibold tracking-wider text-[#C8EF7A] uppercase">
                  {role === 'super_admin'
                    ? 'Super Admin Panel'
                    : role === 'admin'
                      ? 'Admin Panel'
                      : 'Supervisor Panel'}
                </p>
              </div>
            )}
          </div>
          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          ) : !isCollapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden shrink-0 rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white lg:inline-flex"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {/* Navigation Groups */}
        <nav className="no-scrollbar flex-1 space-y-5 overflow-y-auto overflow-x-hidden overscroll-contain px-3 py-4">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter(
              (item) =>
                item.roles.includes(role) &&
                (!item.featureKey ||
                  role === 'super_admin' ||
                  isFeatureEnabledForClient(currentUser?.clientId, item.featureKey, entitlements))
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.title}>
                {!isCollapsed && (
                  <p className="mb-1.5 px-3 text-[10px] font-semibold tracking-widest text-white/45 uppercase">
                    {group.title}
                  </p>
                )}
                <div className="space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      item.to === '/'
                        ? location.pathname === '/'
                        : location.pathname.startsWith(item.to);

                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={isMobile ? onCloseMobile : undefined}
                        title={isCollapsed ? item.label : undefined}
                        className={`group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-[#B7E66B] text-[#174D35] shadow-sm'
                            : 'text-white/80 hover:bg-white/10 hover:text-white'
                        } ${isCollapsed ? 'justify-center px-2' : ''}`}
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <Icon
                            className={`h-[18px] w-[18px] shrink-0 ${
                              isActive ? 'text-[#174D35]' : 'text-white/75 group-hover:text-white'
                            }`}
                          />
                          {!isCollapsed && <span className="truncate">{item.label}</span>}
                        </div>
                        {!isCollapsed && item.badge !== undefined && item.badge > 0 && (
                          <span
                            className={`ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                              isActive
                                ? 'bg-[#174D35] text-[#B7E66B]'
                                : 'bg-white/15 text-[#B7E66B]'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Bottom Profile */}
        <div className="relative border-t border-white/10 p-3">
          <button
            type="button"
            onClick={() => setProfileMenuOpen((p) => !p)}
            className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-white/10 ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <img
              src={currentUser?.avatar}
              alt={currentUser?.name}
              className="h-9 w-9 shrink-0 rounded-full border border-[#B7E66B]/60 object-cover"
            />
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{currentUser?.name}</p>
                <p className="truncate text-xs text-white/65 capitalize">{currentUser?.role}</p>
              </div>
            )}
          </button>

          {profileMenuOpen && (
            <div className="absolute right-3 bottom-16 left-3 z-20 rounded-xl border border-[#E6EBE5] bg-white p-1.5 text-[#17251D] shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  logout();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#D94C4C] hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#17251D]/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[85vw]">{renderContent(true)}</div>
        </div>
      )}
    </>
  );
};
