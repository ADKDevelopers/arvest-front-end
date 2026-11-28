import React, { useMemo, useState } from 'react';
import { Eye, MapPin, Share2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Customer } from '../../types';
import { formatDate, formatINR } from '../../utils/format';
import { PageHeader, SearchInput } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';

export const CustomersPage: React.FC = () => {
  const { customers, orders } = useApp();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Customer | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Directory"
        description="View customer profiles, saved delivery addresses, and order history."
      />

      <div className="neu-surface rounded-2xl p-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search customer name, phone, or email..."
          className="max-w-md"
        />
      </div>

      <div className="neu-surface overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase">
              <tr>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Joined</th>
                <th className="px-4 py-3.5">Orders</th>
                <th className="px-4 py-3.5">Total Spent</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EBE5]">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#F7F8F3]/60">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={c.avatar}
                        alt={c.name}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-xs font-bold text-[#17251D]">{c.name}</p>
                        <p className="font-mono text-[11px] text-[#718078]">{c.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <p className="text-[#17251D]">{c.phone}</p>
                    <p className="text-[11px] text-[#718078]">{c.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#718078]">
                    {formatDate(c.registrationDate)}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold">{c.totalOrders}</td>
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#174D35]">
                    {formatINR(c.totalSpending)}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(c)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E6EBE5] px-3 py-1.5 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Details Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || ''}
        subtitle={selected ? `${selected.phone} • ${selected.email}` : ''}
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E6EBE5] p-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#17251D]">
                  <MapPin className="h-4 w-4 text-[#174D35]" /> Saved Addresses
                </p>
                <div className="space-y-2 text-xs">
                  {selected.addresses.map((addr) => (
                    <div key={addr.id} className="rounded-xl bg-[#F7F8F3] p-2.5">
                      <span className="font-bold text-[#174D35]">{addr.label}</span>
                      <p className="mt-0.5 text-[#17251D]">{addr.addressLine}</p>
                      <p className="text-[#718078]">
                        {addr.area} - {addr.pincode}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E6EBE5] p-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#17251D]">
                  <Share2 className="h-4 w-4 text-[#2E8B57]" /> Account & Referral Summary
                </p>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between rounded-xl bg-[#F7F8F3] p-2.5">
                    <span className="text-[#718078]">Joined Date</span>
                    <span className="font-semibold text-[#17251D]">
                      {formatDate(selected.registrationDate)}
                    </span>
                  </div>
                  <div className="flex justify-between rounded-xl bg-[#F7F8F3] p-2.5">
                    <span className="text-[#718078]">Total Orders / Spend</span>
                    <span className="font-mono font-bold text-[#174D35]">
                      {selected.totalOrders} ({formatINR(selected.totalSpending)})
                    </span>
                  </div>
                  <div className="flex justify-between rounded-xl bg-[#F7F8F3] p-2.5">
                    <span className="text-[#718078]">Referral Code</span>
                    <span className="font-mono font-bold text-[#17251D]">
                      {selected.referralCode} ({selected.referralsCount} referrals)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold tracking-wider text-[#718078] uppercase">
                Order History
              </p>
              <div className="divide-y divide-[#E6EBE5] rounded-xl border border-[#E6EBE5]">
                {orders.filter((o) => o.customerId === selected.id).length === 0 ? (
                  <p className="p-4 text-center text-xs text-[#718078]">No recent orders</p>
                ) : (
                  orders
                    .filter((o) => o.customerId === selected.id)
                    .map((o) => (
                      <div key={o.id} className="flex items-center justify-between p-3 text-xs">
                        <div>
                          <span className="font-mono font-bold text-[#174D35]">{o.id}</span>
                          <span className="ml-2 text-[#718078]">{o.items.length} items</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <StatusBadge status={o.orderStatus} />
                          <span className="font-mono font-bold">{formatINR(o.finalAmount)}</span>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
