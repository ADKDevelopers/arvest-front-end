import React, { useMemo, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  Download,
  Eye,
  MapPin,
  Phone,
  RotateCcw,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Order, OrderStatus, PaymentStatus } from '../../types';
import { exportToCSV, formatDateTime, formatINR } from '../../utils/format';
import { EmptyState, PageHeader, SearchInput } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Pagination } from '../../components/ui/Pagination';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';
import { useScrollLock } from '../../hooks/useScrollLock';

const ALL_ORDER_STATUSES: OrderStatus[] = [
  'New',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Assigned',
  'Picked Up',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Return Requested',
  'Returned',
  'Refunded',
];

export const OrdersPage: React.FC = () => {
  const { orders, deliveryPartners, updateOrderStatus, confirmCodPaymentCollected, assignDeliveryPartner } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [paymentFilter, setPaymentFilter] = useState<string>('All');
  const [partnerFilter, setPartnerFilter] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'amount_desc' | 'amount_asc'>('newest');
  const [page, setPage] = useState(1);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [assignModalOrderId, setAssignModalOrderId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    orderId: string;
    nextStatus: OrderStatus;
    title: string;
    description: string;
    variant: 'danger' | 'warning' | 'primary';
  } | null>(null);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  useScrollLock(Boolean(selectedOrder));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders
      .filter((o) => {
        if (q && !o.id.toLowerCase().includes(q) && !o.customerName.toLowerCase().includes(q)) {
          return false;
        }
        if (statusFilter !== 'All' && o.orderStatus !== statusFilter) return false;
        if (paymentFilter !== 'All' && o.paymentStatus !== (paymentFilter as PaymentStatus)) {
          return false;
        }
        if (partnerFilter === 'Unassigned' && o.deliveryPartnerId) return false;
        if (partnerFilter !== 'All' && partnerFilter !== 'Unassigned' && o.deliveryPartnerId !== partnerFilter) {
          return false;
        }
        if (dateFilter && !o.orderDate.startsWith(dateFilter)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'amount_desc') return b.finalAmount - a.finalAmount;
        if (sortBy === 'amount_asc') return a.finalAmount - b.finalAmount;
        return b.orderDate.localeCompare(a.orderDate);
      });
  }, [orders, search, statusFilter, paymentFilter, partnerFilter, dateFilter, sortBy]);

  const pageSize = 6;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleExport = () => {
    exportToCSV(
      'arvestcart-orders.csv',
      filtered.map((o) => ({
        OrderID: o.id,
        Customer: o.customerName,
        Phone: o.customerPhone,
        Date: o.orderDate,
        Items: o.items.length,
        AmountINR: o.finalAmount,
        PaymentType: o.paymentMethod,
        PaymentStatus: o.paymentStatus,
        OrderStatus: o.orderStatus,
      }))
    );
  };

  const approvedPartners = deliveryPartners.filter((p) => p.approvalStatus === 'Approved');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order Management"
        description="Track, confirm, pack, and dispatch fresh vegetable orders across Bengaluru."
        actions={
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E6EBE5] bg-white px-4 py-2 text-xs font-semibold text-[#17251D] hover:bg-[#F7F8F3]"
          >
            <Download className="h-4 w-4 text-[#174D35]" />
            Export CSV
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="neu-surface grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Order ID or customer..."
          className="sm:col-span-2 lg:col-span-2 xl:col-span-2"
        />

        <SelectionField
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          dialogTitle="Filter by Order Status"
          clearable
          clearValue="All"
          options={[
            { value: 'All', label: 'All Order Statuses' },
            ...ALL_ORDER_STATUSES.map((s) => ({ value: s, label: s, badge: s })),
          ]}
        />

        <SelectionField
          value={paymentFilter}
          onChange={(v) => {
            setPaymentFilter(v);
            setPage(1);
          }}
          dialogTitle="Filter by Payment Status"
          clearable
          clearValue="All"
          options={[
            { value: 'All', label: 'All Payments' },
            { value: 'Paid', label: 'Paid', badge: 'Paid', badgeTone: 'green' },
            { value: 'Pending', label: 'Pending', badge: 'Pending', badgeTone: 'amber' },
            { value: 'Failed', label: 'Failed', badge: 'Failed', badgeTone: 'red' },
            { value: 'Refunded', label: 'Refunded', badge: 'Refunded', badgeTone: 'slate' },
          ]}
        />

        <SelectionField
          value={partnerFilter}
          onChange={(v) => {
            setPartnerFilter(v);
            setPage(1);
          }}
          dialogTitle="Filter by Delivery Partner"
          clearable
          clearValue="All"
          options={[
            { value: 'All', label: 'All Partners' },
            { value: 'Unassigned', label: 'Unassigned Orders' },
            ...approvedPartners.map((p) => ({
              value: p.id,
              label: p.name,
              description: `${p.phone} • ${p.mockCoords.zone}`,
              badge: p.availability,
              avatar: p.avatar,
            })),
          ]}
        />

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 w-full min-w-0 rounded-xl border border-[#E6EBE5] bg-white px-2.5 text-xs text-[#17251D] focus:border-[#174D35] focus:outline-none"
        />
        <SelectionField
          value={sortBy}
          onChange={(v) => setSortBy(v as typeof sortBy)}
          dialogTitle="Sort Orders"
          options={[
            { value: 'newest', label: 'Newest' },
            { value: 'amount_desc', label: 'Amount High → Low' },
            { value: 'amount_asc', label: 'Amount Low → High' },
          ]}
        />
      </div>

      {/* Orders Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No orders match your filters"
          description="Try clearing the date, status, or search filter to view all orders."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('All');
                setPaymentFilter('All');
                setPartnerFilter('All');
                setDateFilter('');
              }}
              className="rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="neu-surface overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase">
                <tr>
                  <th className="px-4 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Items</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Order Status</th>
                  <th className="px-4 py-3.5">Payment Type</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EBE5]">
                {paginated.map((order) => (
                  <tr key={order.id} className="transition-colors hover:bg-[#F7F8F3]/60">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#174D35]">
                      {order.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-semibold text-[#17251D]">{order.customerName}</p>
                      <p className="text-[11px] text-[#718078]">{order.locationArea}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#718078]">
                      <p>{formatDateTime(order.orderDate)}</p>
                      {(order.deliveryMethod || order.deliverySlotLabel || order.warehouseName) && (
                        <p className="mt-0.5 text-[11px] font-medium text-[#174D35]">
                          {order.deliveryMethod === 'Fast' ? '⚡ Fast' : '🗓 Scheduled'}
                          {order.deliverySlotLabel ? ` • ${order.deliverySlotLabel}` : ''}
                          {order.warehouseName ? ` • ${order.warehouseName}` : ''}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#17251D]">
                      {order.items.length} items
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#17251D]">
                      {formatINR(order.finalAmount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.orderStatus} />
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <span className="font-medium text-[#17251D]">
                        {order.paymentMethod === 'Cash on Delivery'
                          ? 'Cash on Delivery (COD)'
                          : order.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E6EBE5] px-2.5 py-1.5 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
                      >
                        <Eye className="h-3.5 w-3.5" /> Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={page}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Order Details Slide-Over Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#17251D]/45 backdrop-blur-[2px]"
            onClick={() => setSelectedOrderId(null)}
          />
          <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-[#E6EBE5] bg-white dark:border-[#2A302D] dark:bg-[#191D1B]">
            <div className="flex items-center justify-between border-b border-[#E6EBE5] px-6 py-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="font-display text-lg font-bold text-[#17251D]">
                    {selectedOrder.id}
                  </h2>
                  <StatusBadge status={selectedOrder.orderStatus} />
                </div>
                <p className="text-xs text-[#718078]">
                  Placed {formatDateTime(selectedOrder.orderDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="rounded-lg p-1.5 text-[#718078] hover:bg-[#F7F8F3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain p-6">
              {/* Customer Details */}
              <div className="rounded-2xl border border-[#E6EBE5] bg-[#F7F8F3]/70 p-4">
                <p className="text-[11px] font-bold tracking-wider text-[#718078] uppercase">
                  Customer Details
                </p>
                <p className="mt-1.5 text-sm font-bold text-[#17251D]">
                  {selectedOrder.customerName}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-[#718078]">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-[#174D35]" />
                    {selectedOrder.customerPhone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#174D35]" />
                    {selectedOrder.locationArea}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#17251D]">{selectedOrder.deliveryAddress}</p>
              </div>

              {/* Items */}
              <div>
                <p className="mb-2.5 text-xs font-bold tracking-wider text-[#718078] uppercase">
                  Order Items ({selectedOrder.items.length})
                </p>
                <div className="divide-y divide-[#E6EBE5] rounded-2xl border border-[#E6EBE5]">
                  {selectedOrder.items.map((item) => (
                    <div key={item.productId} className="flex items-center justify-between p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="h-11 w-11 rounded-xl object-cover"
                        />
                        <div>
                          <p className="text-xs font-semibold text-[#17251D]">{item.productName}</p>
                          <p className="text-[11px] text-[#718078]">
                            {item.quantity} {item.unit} × {formatINR(item.unitPrice)}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#17251D]">
                        {formatINR(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 space-y-1.5 rounded-2xl bg-[#F7F8F3] p-4 text-xs">
                  <div className="flex justify-between text-[#718078]">
                    <span>Item Subtotal</span>
                    <span className="font-mono">{formatINR(selectedOrder.itemSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#718078]">
                    <span>Delivery Fee</span>
                    <span className="font-mono">{formatINR(selectedOrder.deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between text-[#2E8B57]">
                    <span>Discount</span>
                    <span className="font-mono">-{formatINR(selectedOrder.discount)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#E6EBE5] pt-2 text-sm font-bold text-[#17251D]">
                    <span>Final Amount</span>
                    <span className="font-mono">{formatINR(selectedOrder.finalAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Payment & Delivery */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E6EBE5] p-4">
                  <p className="text-[11px] font-bold tracking-wider text-[#718078] uppercase">
                    Payment Info
                  </p>
                  <p className="mt-1.5 text-xs font-semibold text-[#17251D]">
                    {selectedOrder.paymentMethod}
                  </p>
                  <div className="mt-1.5">
                    <StatusBadge status={selectedOrder.paymentStatus} />
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-[#718078]">
                    Ref: {selectedOrder.transactionRef}
                  </p>
                  {selectedOrder.paymentMethod === 'Cash on Delivery' &&
                    selectedOrder.orderStatus === 'Delivered' &&
                    selectedOrder.paymentStatus !== 'Paid' && (
                      <button
                        type="button"
                        onClick={() => confirmCodPaymentCollected(selectedOrder.id)}
                        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#174D35] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#113B28]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirm Cash Collected (Mark Paid)
                      </button>
                    )}
                </div>

                <div className="rounded-2xl border border-[#E6EBE5] p-4">
                  <p className="text-[11px] font-bold tracking-wider text-[#718078] uppercase">
                    Delivery Partner
                  </p>
                  {selectedOrder.deliveryPartnerName ? (
                    <>
                      <p className="mt-1.5 text-xs font-semibold text-[#17251D]">
                        {selectedOrder.deliveryPartnerName}
                      </p>
                      <p className="text-[11px] text-[#718078]">
                        {selectedOrder.deliveryPartnerPhone}
                      </p>
                      <button
                        type="button"
                        onClick={() => setAssignModalOrderId(selectedOrder.id)}
                        className="mt-2 text-xs font-semibold text-[#174D35] hover:underline"
                      >
                        Reassign Partner
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAssignModalOrderId(selectedOrder.id)}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Bike className="h-3.5 w-3.5" /> Assign Partner
                    </button>
                  )}
                </div>
              </div>

              {/* Order Timeline */}
              <div>
                <p className="mb-3 text-xs font-bold tracking-wider text-[#718078] uppercase">
                  Order Timeline
                </p>
                <div className="space-y-3">
                  {selectedOrder.timeline.map((step, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full ${
                            step.completed
                              ? 'bg-[#174D35] text-[#B7E66B]'
                              : 'border border-[#E6EBE5] bg-white text-transparent'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </span>
                        <span
                          className={
                            step.completed ? 'font-semibold text-[#17251D]' : 'text-[#718078]'
                          }
                        >
                          {step.status}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#718078]">{step.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Drawer Actions Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EBE5] bg-[#F7F8F3] px-6 py-4">
              <div className="flex flex-wrap gap-2">
                {selectedOrder.orderStatus === 'New' && (
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(selectedOrder.id, 'Confirmed')}
                    className="rounded-xl bg-[#174D35] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
                  >
                    Confirm Order
                  </button>
                )}
                {['Confirmed', 'Preparing'].includes(selectedOrder.orderStatus) && (
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(selectedOrder.id, 'Ready for Pickup')}
                    className="rounded-xl bg-[#2E8B57] px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    Mark Ready for Pickup
                  </button>
                )}
                {selectedOrder.orderStatus === 'Assigned' && (
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(selectedOrder.id, 'Out for Delivery')}
                    className="rounded-xl bg-[#2E8B57] px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    Mark Out for Delivery
                  </button>
                )}
                {selectedOrder.orderStatus === 'Out for Delivery' && (
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(selectedOrder.id, 'Delivered')}
                    className="rounded-xl bg-[#174D35] px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    Mark Delivered
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                {selectedOrder.orderStatus === 'Return Requested' && (
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmAction({
                        orderId: selectedOrder.id,
                        nextStatus: 'Refunded',
                        title: 'Initiate Full Refund?',
                        description: `Refund ${formatINR(selectedOrder.finalAmount)} to ${selectedOrder.customerName}?`,
                        variant: 'primary',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E6EBE5] bg-white px-3 py-2 text-xs font-semibold text-[#174D35]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Initiate Refund
                  </button>
                )}
                {!['Delivered', 'Cancelled', 'Refunded'].includes(selectedOrder.orderStatus) && (
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmAction({
                        orderId: selectedOrder.id,
                        nextStatus: 'Cancelled',
                        title: 'Cancel this order?',
                        description: `Are you sure you want to cancel ${selectedOrder.id}? Customer will be notified immediately.`,
                        variant: 'danger',
                      })
                    }
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-[#D94C4C] hover:bg-rose-100"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delivery Partner Assignment Modal */}
      <Modal
        open={Boolean(assignModalOrderId)}
        onClose={() => setAssignModalOrderId(null)}
        title={`Assign Delivery Partner — ${assignModalOrderId || ''}`}
        subtitle="Select an available approved partner to dispatch this basket."
        size="md"
      >
        <div className="space-y-3">
          {approvedPartners.map((partner) => (
            <div
              key={partner.id}
              className="flex items-center justify-between rounded-2xl border border-[#E6EBE5] p-3.5 transition-colors hover:bg-[#F7F8F3]/70"
            >
              <div className="flex items-center gap-3">
                <img
                  src={partner.avatar}
                  alt={partner.name}
                  className="h-11 w-11 rounded-full object-cover"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-[#17251D]">{partner.name}</p>
                    <StatusBadge status={partner.availability} />
                  </div>
                  <p className="text-xs text-[#718078]">
                    {partner.phone} • {partner.mockCoords.zone}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#718078]">
                    Active orders: {partner.currentAssignedOrders} • Completed today:{' '}
                    {partner.completedDeliveriesToday}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={partner.availability === 'Offline'}
                onClick={() => {
                  if (assignModalOrderId) {
                    assignDeliveryPartner(assignModalOrderId, partner.id);
                    setAssignModalOrderId(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#123D2A] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <UserCheck className="h-3.5 w-3.5" /> Assign
              </button>
            </div>
          ))}
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction) {
            updateOrderStatus(confirmAction.orderId, confirmAction.nextStatus);
          }
        }}
        title={confirmAction?.title || ''}
        description={confirmAction?.description || ''}
        variant={confirmAction?.variant || 'danger'}
      />
    </div>
  );
};
