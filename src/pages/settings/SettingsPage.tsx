import React, { useState } from 'react';
import { Bell, CreditCard, Lock, Plus, Shield, Store, Truck, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PaymentMethod, UserRole } from '../../types';
import { isFeatureEnabledForClient } from '../../domain/entitlements';
import { PageHeader } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { NumericInput } from '../../components/ui/NumericInput';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';

type SettingsSection =
  | 'General'
  | 'Users'
  | 'Permissions'
  | 'Delivery'
  | 'Payments'
  | 'Notifications'
  | 'Security';

export const SettingsPage: React.FC = () => {
  const {
    currentUser,
    entitlements,
    settings,
    updateSettings,
    users,
    addStaffUser,
    toggleStaffUserStatus,
    logout,
    showToast,
  } = useApp();

  const onlinePaymentAllowed = isFeatureEnabledForClient(
    currentUser?.clientId,
    'payment_gateway',
    entitlements
  );

  const [section, setSection] = useState<SettingsSection>('General');
  const [userModal, setUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'supervisor' as UserRole,
  });

  const navItems: { id: SettingsSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'General', label: 'General', icon: Store },
    { id: 'Users', label: 'User Management', icon: Users },
    { id: 'Permissions', label: 'Roles & Permissions', icon: Shield },
    { id: 'Delivery', label: 'Delivery Settings', icon: Truck },
    { id: 'Payments', label: 'Payment Methods', icon: CreditCard },
    { id: 'Security', label: 'Security', icon: Lock },
  ];

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name || !newUser.email) return;
    addStaffUser({
      ...newUser,
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80',
      status: 'Active',
    });
    setUserModal(false);
    setNewUser({ name: '', email: '', phone: '', role: 'supervisor' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Settings"
        description="Configure ArvestCart business profile, staff access, delivery charges, and security."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="neu-surface space-y-1 rounded-2xl p-3 lg:h-fit">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                  section === item.id
                    ? 'bg-[#174D35] text-white'
                    : 'text-[#718078] hover:bg-[#F7F8F3] hover:text-[#17251D]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="neu-surface rounded-2xl p-6 lg:col-span-3">
          {section === 'General' && (
            <div className="space-y-4">
              <h2 className="font-display text-base font-bold text-[#17251D]">General Business Info</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Business Name</label>
                  <input
                    value={settings.businessName}
                    onChange={(e) => updateSettings({ businessName: e.target.value })}
                    className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Support Email</label>
                  <input
                    value={settings.supportEmail}
                    onChange={(e) => updateSettings({ supportEmail: e.target.value })}
                    className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Support Phone</label>
                  <input
                    value={settings.supportPhone}
                    onChange={(e) => updateSettings({ supportPhone: e.target.value })}
                    className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Hub Address</label>
                  <input
                    value={settings.businessAddress}
                    onChange={(e) => updateSettings({ businessAddress: e.target.value })}
                    className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {section === 'Users' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#17251D]">
                  Admin & Supervisor Accounts
                </h2>
                <button
                  type="button"
                  onClick={() => setUserModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Staff User
                </button>
              </div>
              <div className="divide-y divide-[#E6EBE5] rounded-xl border border-[#E6EBE5]">
                {users.map((u) => (
                  <div key={u.id} className="flex items-center justify-between p-3.5 text-xs">
                    <div className="flex items-center gap-3">
                      <img src={u.avatar} alt={u.name} className="h-9 w-9 rounded-full object-cover" />
                      <div>
                        <p className="font-bold text-[#17251D]">{u.name}</p>
                        <p className="text-[#718078]">
                          {u.email} • <span className="capitalize">{u.role}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={u.status} />
                      {u.role === 'supervisor' && (
                        <button
                          type="button"
                          onClick={() => toggleStaffUserStatus(u.id)}
                          className="rounded-lg border border-[#E6EBE5] px-2.5 py-1 font-semibold text-[#174D35]"
                        >
                          Toggle
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'Permissions' && (
            <div className="space-y-4 text-xs">
              <h2 className="font-display text-base font-bold text-[#17251D]">Role Permissions Matrix</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E6EBE5] p-4">
                  <p className="font-bold text-[#174D35]">Admin Role</p>
                  <p className="mt-1 text-[#718078]">
                    Full access to Orders, Vendors, Customers, Delivery Partners, Offers, Returns,
                    Financial Reports, and System Settings.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E6EBE5] p-4">
                  <p className="font-bold text-[#2E8B57]">Supervisor Role</p>
                  <p className="mt-1 text-[#718078]">
                    Scoped to Products, Perishable Inventory, Categories, Pricing, App Visibility
                    Preview, and Catalog Reports.
                  </p>
                </div>
              </div>
            </div>
          )}

          {section === 'Delivery' && (
            <div className="space-y-4">
              <h2 className="font-display text-base font-bold text-[#17251D]">Delivery Configuration</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Base Delivery Charge (₹)</label>
                  <NumericInput
                    value={settings.deliveryCharge}
                    onChange={(v) =>
                      updateSettings({ deliveryCharge: v === '' || v < 0 ? 0 : v })
                    }
                    className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Per-KM Delivery Rate (₹/km)</label>
                  <NumericInput
                    value={settings.deliveryChargePerKm}
                    onChange={(v) =>
                      updateSettings({ deliveryChargePerKm: v === '' || v < 0 ? 0 : v })
                    }
                    className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Min Order Value (₹)</label>
                  <NumericInput
                    value={settings.minOrderValue}
                    onChange={(v) => {
                      if (v === '' || !Number.isFinite(v) || v < 0) {
                        showToast({
                          title: 'Minimum order value must be 0 or greater',
                          variant: 'error',
                        });
                        return;
                      }
                      updateSettings({ minOrderValue: v });
                    }}
                    className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-sm"
                  />
                </div>
              </div>
              <p className="text-[11px] text-[#718078]">
                Active rate: ₹{settings.deliveryCharge} base + ₹{settings.deliveryChargePerKm}/km
                (calculated from warehouse distance) • Min Order: ₹{settings.minOrderValue}
              </p>
            </div>
          )}

          {section === 'Payments' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[#17251D]">Payment Gateways</h2>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-[#174D35]">
                  Default: {settings.defaultPaymentMethod || 'Cash on Delivery'}
                </span>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#17251D]">
                  Default Checkout Payment Method
                </label>
                <SelectionField
                  value={settings.defaultPaymentMethod || 'Cash on Delivery'}
                  onChange={(v) =>
                    updateSettings({ defaultPaymentMethod: v as PaymentMethod })
                  }
                  dialogTitle="Default Payment Method"
                  options={[
                    { value: 'Cash on Delivery', label: 'Cash on Delivery (COD) — Default' },
                    ...(onlinePaymentAllowed
                      ? [
                          { value: 'UPI', label: 'UPI (GPay, PhonePe, Paytm)' },
                          { value: 'Card', label: 'Credit / Debit Cards' },
                        ]
                      : []),
                  ]}
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-[#F7F8F3] p-3.5 text-xs font-semibold">
                <span>Cash on Delivery (COD)</span>
                <input
                  type="checkbox"
                  checked={settings.codEnabled}
                  onChange={(e) => updateSettings({ codEnabled: e.target.checked })}
                  className="h-4 w-4 accent-[#174D35]"
                />
              </label>

              {onlinePaymentAllowed ? (
                <div className="space-y-2.5">
                  <label className="flex cursor-pointer items-center justify-between rounded-xl bg-[#F7F8F3] p-3.5 text-xs font-semibold">
                    <span>Online Payment — UPI (GPay, PhonePe, Paytm)</span>
                    <input
                      type="checkbox"
                      checked={settings.upiEnabled}
                      onChange={(e) => updateSettings({ upiEnabled: e.target.checked })}
                      className="h-4 w-4 accent-[#174D35]"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between rounded-xl bg-[#F7F8F3] p-3.5 text-xs font-semibold">
                    <span>Online Payment — Credit / Debit Cards</span>
                    <input
                      type="checkbox"
                      checked={settings.cardsEnabled}
                      onChange={(e) => updateSettings({ cardsEnabled: e.target.checked })}
                      className="h-4 w-4 accent-[#174D35]"
                    />
                  </label>
                </div>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
                  Online Payment is currently disabled at the platform level. Cash on Delivery (COD)
                  remains available for customer orders.
                </div>
              )}
            </div>
          )}

          {section === 'Notifications' && (
            <div className="space-y-3">
              <h2 className="font-display text-base font-bold text-[#17251D]">Alert Channels</h2>
              {[
                { key: 'emailNotifications' as const, label: 'Email Notifications' },
                { key: 'smsNotifications' as const, label: 'SMS Alerts to Partners & Customers' },
                { key: 'orderAlerts' as const, label: 'Real-time New Order Sound & Badge' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between rounded-xl bg-[#F7F8F3] p-3.5 text-xs font-semibold"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={settings[item.key]}
                    onChange={(e) => updateSettings({ [item.key]: e.target.checked })}
                    className="h-4 w-4 accent-[#174D35]"
                  />
                </label>
              ))}
            </div>
          )}

          {section === 'Security' && (
            <div className="space-y-4">
              <h2 className="font-display text-base font-bold text-[#17251D]">Security & Sessions</h2>
              <button
                type="button"
                onClick={() =>
                  showToast({ title: 'Password reset email sent to your inbox', variant: 'info' })
                }
                className="rounded-xl border border-[#E6EBE5] px-4 py-2 text-xs font-semibold text-[#174D35]"
              >
                Send Password Change Link
              </button>
              <div className="border-t border-[#E6EBE5] pt-4">
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-xl bg-[#D94C4C] px-4 py-2 text-xs font-semibold text-white"
                >
                  Sign Out of Current Session
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal open={userModal} onClose={() => setUserModal(false)} title="Create Staff Account" size="sm">
        <form onSubmit={handleCreateUser} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold">Full Name *</label>
            <input
              required
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Email *</label>
            <input
              required
              type="email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Role</label>
            <SelectionField
              value={newUser.role}
              onChange={(v) => setNewUser({ ...newUser, role: v as UserRole })}
              dialogTitle="Select Staff Role"
              options={[
                { value: 'supervisor', label: 'Supervisor', description: 'Catalog, inventory, pricing & app visibility (Admin accounts are managed by Super Admin)' },
              ]}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setUserModal(false)}
              className="rounded-xl border border-[#E6EBE5] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white"
            >
              Create Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
