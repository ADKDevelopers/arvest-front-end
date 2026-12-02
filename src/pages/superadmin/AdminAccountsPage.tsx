import React, { useMemo, useState } from 'react';
import { Edit2, KeyRound, Plus, Power, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader, SearchInput } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';
import { ALL_PERMISSIONS, DEFAULT_ADMIN_PERMISSIONS } from '../../domain/entitlements';
import { AuthUser, PermissionKey } from '../../types';
import { formatDate } from '../../utils/format';

export const AdminAccountsPage: React.FC = () => {
  const { users, clients, createAdminAccount, updateAdminAccount, recordAuditLog, showToast } =
    useApp();

  const [search, setSearch] = useState('');
  const [clientFilter, setClientFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AuthUser | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    clientId: clients[0]?.id || 'CLI-001',
    permissions: [...DEFAULT_ADMIN_PERMISSIONS] as PermissionKey[],
  });

  const adminUsers = useMemo(
    () =>
      users.filter((u) => {
        if (u.role !== 'admin') return false;
        if (clientFilter !== 'All' && u.clientId !== clientFilter) return false;
        const q = search.trim().toLowerCase();
        return (
          !q ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q)
        );
      }),
    [users, clientFilter, search]
  );

  const openCreate = () => {
    setEditingAdmin(null);
    setForm({
      name: '',
      email: '',
      phone: '',
      clientId: clients[0]?.id || 'CLI-001',
      permissions: [...DEFAULT_ADMIN_PERMISSIONS],
    });
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (u: AuthUser) => {
    setEditingAdmin(u);
    setForm({
      name: u.name,
      email: u.email,
      phone: u.phone,
      clientId: u.clientId || clients[0]?.id || 'CLI-001',
      permissions: u.permissions ? [...u.permissions] : [...DEFAULT_ADMIN_PERMISSIONS],
    });
    setFormError(null);
    setModalOpen(true);
  };

  const togglePermission = (key: PermissionKey) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(key)
        ? prev.permissions.filter((p) => p !== key)
        : [...prev.permissions, key],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const res = editingAdmin
      ? updateAdminAccount(editingAdmin.id, {
          name: form.name,
          email: form.email,
          phone: form.phone,
          clientId: form.clientId,
          permissions: form.permissions,
        })
      : createAdminAccount(form);

    if (!res.ok) {
      setFormError(res.error || 'Could not save Admin account.');
      return;
    }
    setModalOpen(false);
  };

  const clientName = (cid?: string) =>
    clients.find((c) => c.id === cid)?.name || cid || 'Unassigned';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Account Management"
        description="Create client-scoped Admin accounts, assign permissions, and manage account lifecycle."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
          >
            <Plus className="h-4 w-4" /> Create Admin
          </button>
        }
      />

      <div className="neu-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search Admin name, email, or ID..."
          className="w-full sm:max-w-sm"
        />
        <SelectionField
          value={clientFilter}
          onChange={setClientFilter}
          dialogTitle="Filter by Client"
          className="h-10 w-56"
          options={[
            { value: 'All', label: 'All Clients' },
            ...clients.map((c) => ({ value: c.id, label: c.name })),
          ]}
        />
      </div>

      <div className="neu-surface overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F8F3] font-semibold text-[#718078] uppercase dark:bg-[#202523]">
              <tr>
                <th className="px-4 py-3">Admin</th>
                <th className="px-4 py-3">Assigned Client</th>
                <th className="px-4 py-3">Permissions</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EBE5] dark:divide-[#2A302D]">
              {adminUsers.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#17251D] dark:text-[#ECEFED]">{u.name}</p>
                    <p className="text-[#718078]">{u.email} • {u.phone}</p>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#174D35] dark:text-[#B7E66B]">
                    {clientName(u.clientId)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#F7F8F3] px-2.5 py-1 font-mono font-semibold dark:bg-[#252B28]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#2E8B57]" />
                      {u.permissions?.length ?? DEFAULT_ADMIN_PERMISSIONS.length} / {ALL_PERMISSIONS.length}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[#718078]">
                    {u.createdAt ? formatDate(u.createdAt) : '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        title="Edit Admin & Permissions"
                        className="rounded-lg border border-[#E6EBE5] p-1.5 hover:bg-[#F7F8F3] dark:border-[#2A302D]"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          recordAuditLog({
                            action: 'PASSWORD_RESET_INITIATED',
                            module: 'Admin Accounts',
                            entityType: 'AuthUser',
                            entityId: u.id,
                            clientId: u.clientId,
                            newValue: `Reset link dispatched to ${u.email}`,
                          });
                          showToast({
                            title: `Password recovery sent to ${u.email}`,
                            variant: 'info',
                          });
                        }}
                        title="Send password recovery link"
                        className="rounded-lg border border-[#E6EBE5] p-1.5 text-[#174D35] hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:text-[#B7E66B]"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateAdminAccount(u.id, {
                            status: u.status === 'Active' ? 'Inactive' : 'Active',
                          })
                        }
                        title={u.status === 'Active' ? 'Deactivate' : 'Activate'}
                        className={`rounded-lg border border-[#E6EBE5] p-1.5 hover:bg-[#F7F8F3] dark:border-[#2A302D] ${
                          u.status === 'Active' ? 'text-[#E7A83E]' : 'text-[#2E8B57]'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingAdmin ? `Edit Admin — ${editingAdmin.name}` : 'Create Admin Account'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[#D94C4C]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Work Email *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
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
              <label className="mb-1 block font-semibold">Assigned Client *</label>
              <SelectionField
                value={form.clientId}
                onChange={(v) => setForm({ ...form, clientId: v })}
                dialogTitle="Assign Client"
                options={clients.map((c) => ({ value: c.id, label: c.name }))}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block font-semibold">Assigned Permissions</label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {ALL_PERMISSIONS.map((perm) => (
                <label
                  key={perm.key}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6EBE5] px-3 py-2 dark:border-[#2A302D]"
                >
                  <input
                    type="checkbox"
                    checked={form.permissions.includes(perm.key)}
                    onChange={() => togglePermission(perm.key)}
                    className="accent-[#174D35]"
                  />
                  <span>{perm.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#E6EBE5] px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-[#174D35] px-5 py-2 font-semibold text-white">
              {editingAdmin ? 'Save Admin' : 'Create Admin'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
