import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, CheckCircle2, Eye, Plus, Users, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader, SearchInput } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { PLATFORM_FEATURES } from '../../domain/entitlements';
import { ClientStatus } from '../../types';
import { formatDate } from '../../utils/format';

export const ClientsPage: React.FC = () => {
  const { id: clientIdParam } = useParams<{ id: string }>();
  const { clients, users, entitlements, warehouses, orders, addClient, updateClient } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    businessName: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    packageName: 'Growth Harvest Plan',
    status: 'Active' as ClientStatus,
  });

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.businessName.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
    );
  }, [clients, search]);

  if (clientIdParam) {
    const client = clients.find((c) => c.id === clientIdParam);
    if (!client) {
      return (
        <div className="space-y-4">
          <Link to="/super-admin/clients" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174D35]">
            <ArrowLeft className="h-4 w-4" /> Back to Clients
          </Link>
          <div className="neu-surface rounded-2xl p-8 text-center text-sm text-[#718078]">
            Client not found.
          </div>
        </div>
      );
    }

    const clientUsers = users.filter((u) => u.clientId === client.id);
    const clientEntitlements = entitlements.filter((e) => e.clientId === client.id);
    const enabledKeys = new Set(clientEntitlements.filter((e) => e.enabled).map((e) => e.featureKey));
    const clientWarehouses = warehouses.filter((w) => (w.clientId || 'CLI-001') === client.id);
    const clientOrders = orders.filter((o) => (o.clientId || 'CLI-001') === client.id);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/super-admin/clients"
              className="rounded-xl border border-[#E6EBE5] bg-white p-2 text-[#174D35] hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:bg-[#191D1B]"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="font-display text-xl font-bold text-[#17251D] dark:text-[#ECEFED]">
                {client.name}
              </h1>
              <p className="text-xs text-[#718078]">
                {client.id} • {client.businessName} • Onboarded {formatDate(client.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={client.status} />
            <button
              type="button"
              onClick={() =>
                updateClient(client.id, {
                  status: client.status === 'Active' ? 'Suspended' : 'Active',
                })
              }
              className="rounded-xl border border-[#E6EBE5] px-3 py-1.5 text-xs font-semibold hover:bg-[#F7F8F3] dark:border-[#2A302D]"
            >
              {client.status === 'Active' ? 'Suspend Client' : 'Activate Client'}
            </button>
          </div>
        </div>

        {/* Client Info + Activity Summary */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="neu-surface space-y-2 rounded-2xl p-5 text-xs lg:col-span-2">
            <h2 className="font-display text-sm font-bold text-[#17251D] dark:text-[#ECEFED]">
              Client Profile & Package
            </h2>
            <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-2">
              <p><span className="text-[#718078]">Contact:</span> {client.contactPerson}</p>
              <p><span className="text-[#718078]">Phone:</span> {client.phone}</p>
              <p><span className="text-[#718078]">Email:</span> {client.email}</p>
              <p><span className="text-[#718078]">Package:</span> <strong className="text-[#174D35] dark:text-[#B7E66B]">{client.packageName}</strong></p>
              <p className="sm:col-span-2"><span className="text-[#718078]">Address:</span> {client.address}</p>
            </div>
          </div>

          <div className="neu-surface space-y-2 rounded-2xl p-5 text-xs">
            <h2 className="font-display text-sm font-bold text-[#17251D] dark:text-[#ECEFED]">
              Activity Summary
            </h2>
            <p className="flex justify-between pt-2">
              <span className="text-[#718078]">Assigned Staff</span>
              <span className="font-mono font-bold">{clientUsers.length}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-[#718078]">Enabled Features</span>
              <span className="font-mono font-bold text-[#2E8B57]">{enabledKeys.size} / {PLATFORM_FEATURES.length}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-[#718078]">Warehouses</span>
              <span className="font-mono font-bold">{clientWarehouses.length}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-[#718078]">Orders Recorded</span>
              <span className="font-mono font-bold">{clientOrders.length}</span>
            </p>
          </div>
        </div>

        {/* Assigned Admins & Supervisors */}
        <div className="neu-surface overflow-hidden rounded-2xl">
          <div className="border-b border-[#E6EBE5] px-5 py-4 dark:border-[#2A302D]">
            <h2 className="font-display text-sm font-bold text-[#17251D] dark:text-[#ECEFED]">
              Assigned Admin & Supervisor Accounts ({clientUsers.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F8F3] font-semibold text-[#718078] uppercase dark:bg-[#202523]">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Permissions</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EBE5] dark:divide-[#2A302D]">
                {clientUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-semibold">{u.name}</td>
                    <td className="px-4 py-3 text-[#718078]">{u.email}</td>
                    <td className="px-4 py-3 uppercase">{u.role}</td>
                    <td className="px-4 py-3">{u.permissions?.length ?? 'Role default'}</td>
                    <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Enabled vs Disabled Features */}
        <div className="neu-surface rounded-2xl p-5">
          <h2 className="font-display mb-3 text-sm font-bold text-[#17251D] dark:text-[#ECEFED]">
            Package Feature Entitlements
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {PLATFORM_FEATURES.map((f) => {
              const on = enabledKeys.has(f.key);
              return (
                <div
                  key={f.key}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                    on
                      ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-500/30 dark:bg-emerald-950/20'
                      : 'border-[#E6EBE5] opacity-60 dark:border-[#2A302D]'
                  }`}
                >
                  {on ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2E8B57]" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#718078]" />
                  )}
                  <div>
                    <p className="font-bold text-[#17251D] dark:text-[#ECEFED]">{f.name}</p>
                    <p className="text-[11px] text-[#718078]">{on ? 'Enabled' : 'Disabled'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.businessName.trim()) return;
    addClient(form);
    setModalOpen(false);
    setForm({
      name: '',
      businessName: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      city: '',
      packageName: 'Growth Harvest Plan',
      status: 'Active',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Client Management"
        description="Manage ArvestCart SaaS clients, assigned Admin accounts, and enabled feature packages."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
          >
            <Plus className="h-4 w-4" /> Onboard Client
          </button>
        }
      />

      <div className="neu-surface rounded-2xl p-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search client ID, name, business, or city..."
          className="max-w-md"
        />
      </div>

      <div className="neu-surface overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F8F3] font-semibold text-[#718078] uppercase dark:bg-[#202523]">
              <tr>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3">Admins</th>
                <th className="px-4 py-3">Features</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EBE5] dark:divide-[#2A302D]">
              {filteredClients.map((c) => {
                const admins = users.filter((u) => u.clientId === c.id && u.role === 'admin').length;
                const enabledFeatures = entitlements.filter(
                  (e) => e.clientId === c.id && e.enabled
                ).length;
                return (
                  <tr key={c.id} className="hover:bg-[#F7F8F3]/60 dark:hover:bg-[#202523]/60">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#17251D] dark:text-[#ECEFED]">{c.name}</p>
                      <p className="font-mono text-[11px] text-[#718078]">{c.id} • {c.businessName}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium">{c.contactPerson}</p>
                      <p className="text-[#718078]">{c.email}</p>
                    </td>
                    <td className="px-4 py-3.5">{c.city}</td>
                    <td className="px-4 py-3.5 font-medium text-[#174D35] dark:text-[#B7E66B]">
                      {c.packageName}
                    </td>
                    <td className="px-4 py-3.5 font-mono">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#718078]" /> {admins}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono">
                      {enabledFeatures}/{PLATFORM_FEATURES.length}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        to={`/super-admin/clients/${c.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E6EBE5] px-2.5 py-1.5 font-semibold text-[#174D35] hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:text-[#B7E66B]"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Onboard New Client" size="lg">
        <form onSubmit={handleCreateClient} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Client Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., FreshHarvest Chennai"
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Legal Business Name *</label>
              <input
                required
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Contact Person *</label>
              <input
                required
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Phone *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Email *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">City *</label>
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold">Business Address *</label>
            <input
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 dark:border-[#2A302D] dark:bg-[#141816]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#E6EBE5] px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-[#174D35] px-5 py-2 font-semibold text-white">
              Create Client
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
