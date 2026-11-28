import React, { useState } from 'react';
import { Bike, CheckCircle2, Clock, MapPin, Navigation, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { formatINR } from '../../utils/format';

export const DeliveryOperationsPage: React.FC = () => {
  const { orders, deliveryPartners, assignDeliveryPartner } = useApp();
  const [assignOrderId, setAssignOrderId] = useState<string | null>(null);
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);

  const awaitingOrders = orders.filter(
    (o) => !o.deliveryPartnerId && !['Cancelled', 'Delivered', 'Refunded'].includes(o.orderStatus)
  );
  const activeDeliveries = orders.filter((o) =>
    ['Assigned', 'Picked Up', 'Out for Delivery'].includes(o.orderStatus)
  );
  const completedDeliveries = orders.filter((o) => o.orderStatus === 'Delivered');
  const approvedPartners = deliveryPartners.filter((p) => p.approvalStatus === 'Approved');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Operations"
        description="Live dispatch board, partner zones, and real-time order assignment."
      />

      {/* Top Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="neu-surface rounded-2xl p-4">
          <p className="text-xs text-[#718078]">Awaiting Assignment</p>
          <p className="font-display mt-1 text-2xl font-bold text-[#E7A83E]">
            {awaitingOrders.length}
          </p>
        </div>
        <div className="neu-surface rounded-2xl p-4">
          <p className="text-xs text-[#718078]">Active Deliveries</p>
          <p className="font-display mt-1 text-2xl font-bold text-[#174D35]">
            {activeDeliveries.length}
          </p>
        </div>
        <div className="neu-surface rounded-2xl p-4">
          <p className="text-xs text-[#718078]">Available Partners</p>
          <p className="font-display mt-1 text-2xl font-bold text-[#2E8B57]">
            {approvedPartners.filter((p) => p.availability === 'Available').length}
          </p>
        </div>
        <div className="neu-surface rounded-2xl p-4">
          <p className="text-xs text-[#718078]">Completed Today</p>
          <p className="font-display mt-1 text-2xl font-bold text-[#17251D]">
            {completedDeliveries.length + 368}
          </p>
        </div>
      </div>

      {/* Interactive Map-Style Dispatch Visual + Awaiting Queue */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Stylized Bengaluru Zone Map Placeholder */}
        <div className="relative overflow-hidden neu-surface rounded-2xl p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#17251D]">
                Live Fleet Zone Map (Bengaluru Hub)
              </h2>
              <p className="text-xs text-[#718078]">
                Click any partner pin to inspect current status and zone
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#174D35]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#2E8B57]" />
              Live Telemetry
            </span>
          </div>

          <div className="relative h-80 w-full overflow-hidden rounded-2xl border border-[#E6EBE5] bg-[#EFF4EC]">
            {/* Grid roads */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #D5E0D1 1px, transparent 1px), linear-gradient(to bottom, #D5E0D1 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />
            {/* Central Hub */}
            <div
              style={{ left: '48%', top: '48%' }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-white bg-[#174D35] text-[#B7E66B] shadow-lg">
                <Navigation className="h-4 w-4" />
              </div>
              <span className="mt-1 block rounded bg-white/90 px-1.5 py-0.5 text-center text-[10px] font-bold text-[#174D35] shadow-sm">
                APMC Hub
              </span>
            </div>

            {/* Partner Pins */}
            {approvedPartners.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPartnerId(p.id)}
                style={{ left: `${p.mockCoords.x}%`, top: `${p.mockCoords.y}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 text-center focus:outline-none"
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white shadow-md transition-transform group-hover:scale-110 ${
                    p.availability === 'Available'
                      ? 'bg-[#2E8B57] text-white'
                      : p.availability === 'Busy'
                        ? 'bg-[#E7A83E] text-white'
                        : 'bg-stone-500 text-white'
                  }`}
                >
                  <Bike className="h-4 w-4" />
                </div>
                <span className="mt-1 block rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-[#17251D] shadow-sm">
                  {p.name.split(' ')[0]} • {p.mockCoords.zone}
                </span>
              </button>
            ))}

            {selectedPartnerId && (
              <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between rounded-xl border border-[#E6EBE5] bg-white/95 p-3 shadow-lg sm:left-auto sm:w-80">
                {(() => {
                  const p = approvedPartners.find((x) => x.id === selectedPartnerId);
                  if (!p) return null;
                  return (
                    <>
                      <div className="flex items-center gap-2.5">
                        <img
                          src={p.avatar}
                          alt={p.name}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-[#17251D]">{p.name}</p>
                          <p className="text-[11px] text-[#718078]">
                            {p.mockCoords.zone} • {p.currentAssignedOrders} active
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={p.availability} />
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>

        {/* Orders Awaiting Assignment */}
        <div className="neu-surface rounded-2xl p-5">
          <h2 className="font-display text-base font-bold text-[#17251D]">
            Awaiting Assignment ({awaitingOrders.length})
          </h2>
          <p className="text-xs text-[#718078]">Ready baskets needing a delivery partner</p>

          <div className="mt-4 space-y-3">
            {awaitingOrders.length === 0 ? (
              <div className="rounded-xl bg-[#F7F8F3] p-6 text-center text-xs text-[#718078]">
                <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-[#2E8B57]" />
                All active orders have been assigned!
              </div>
            ) : (
              awaitingOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-[#E6EBE5] bg-[#F7F8F3]/60 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#174D35]">{order.id}</span>
                    <StatusBadge status={order.orderStatus} />
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-[#17251D]">
                    {order.customerName}
                  </p>
                  <p className="flex items-center gap-1 text-[11px] text-[#718078]">
                    <MapPin className="h-3 w-3" /> {order.locationArea} •{' '}
                    {formatINR(order.finalAmount)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setAssignOrderId(order.id)}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#174D35] py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
                  >
                    <UserCheck className="h-3.5 w-3.5" /> Assign Partner
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Active Deliveries Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E6EBE5] bg-white">
        <div className="border-b border-[#E6EBE5] px-5 py-4">
          <h2 className="font-display text-base font-bold text-[#17251D]">
            Active Deliveries in Progress
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Delivery Partner</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Assigned At</th>
                <th className="px-4 py-3">ETA</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EBE5]">
              {activeDeliveries.map((o) => (
                <tr key={o.id} className="hover:bg-[#F7F8F3]/60">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-[#174D35]">{o.id}</td>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-semibold text-[#17251D]">{o.customerName}</p>
                    <p className="text-[#718078]">{o.locationArea}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-[#17251D]">
                    {o.deliveryPartnerName}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.orderStatus} />
                  </td>
                  <td className="px-4 py-3 text-xs text-[#718078]">{o.assignedAt || '—'}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#2E8B57]">
                      <Clock className="h-3.5 w-3.5" /> {o.estimatedDeliveryTime || '30 mins'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setAssignOrderId(o.id)}
                      className="rounded-lg border border-[#E6EBE5] px-2.5 py-1 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
                    >
                      Reassign
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Modal */}
      <Modal
        open={Boolean(assignOrderId)}
        onClose={() => setAssignOrderId(null)}
        title={`Dispatch Order ${assignOrderId || ''}`}
        size="md"
      >
        <div className="space-y-2.5">
          {approvedPartners.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-xl border border-[#E6EBE5] p-3"
            >
              <div className="flex items-center gap-3">
                <img src={p.avatar} alt={p.name} className="h-10 w-10 rounded-full object-cover" />
                <div>
                  <p className="text-xs font-bold text-[#17251D]">{p.name}</p>
                  <p className="text-[11px] text-[#718078]">
                    {p.mockCoords.zone} • {p.availability}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={p.availability === 'Offline'}
                onClick={() => {
                  if (assignOrderId) {
                    assignDeliveryPartner(assignOrderId, p.id);
                    setAssignOrderId(null);
                  }
                }}
                className="rounded-xl bg-[#174D35] px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                Dispatch
              </button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
