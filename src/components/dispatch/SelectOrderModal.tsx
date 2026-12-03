import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  Search,
} from 'lucide-react';
import { DispatchOrder } from '../../data/dispatchMockData';
import { DeliverySlot } from '../../types';
import { formatINR } from '../../utils/format';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/Common';

interface SelectOrderModalProps {
  open: boolean;
  onClose: () => void;
  orders: DispatchOrder[];
  currentOrderId: string | null;
  selectedSlot?: DeliverySlot | null;
  onConfirm: (orderId: string) => void;
  loading?: boolean;
  error?: string | null;
}

export const SelectOrderModal: React.FC<SelectOrderModalProps> = ({
  open,
  onClose,
  orders,
  currentOrderId,
  selectedSlot = null,
  onConfirm,
  loading = false,
  error = null,
}) => {
  const [search, setSearch] = useState('');
  const [draftOrderId, setDraftOrderId] = useState<string | null>(currentOrderId);

  useEffect(() => {
    if (open) {
      setDraftOrderId(currentOrderId);
      setSearch('');
    }
  }, [open, currentOrderId]);

  const eligibleOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status !== 'Assigned' &&
          (!selectedSlot || !o.deliverySlotId || o.deliverySlotId === selectedSlot.id)
      ),
    [orders, selectedSlot]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return eligibleOrders;
    return eligibleOrders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.area.toLowerCase().includes(q) ||
        o.address.toLowerCase().includes(q)
    );
  }, [eligibleOrders, search]);

  const selectedDraft = useMemo(
    () => eligibleOrders.find((o) => o.id === draftOrderId) || null,
    [eligibleOrders, draftOrderId]
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Select Order"
      subtitle={
        selectedSlot
          ? `${eligibleOrders.length} unassigned orders for ${selectedSlot.name} (${selectedSlot.startTime} – ${selectedSlot.endTime})`
          : `${eligibleOrders.length} eligible unassigned orders ready for dispatch`
      }
      size="lg"
    >
      <div className="space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#718078]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, customer name, area, or address..."
            className="neu-inset h-10 w-full rounded-xl pr-3 pl-10 text-xs text-[#17251D] placeholder:text-[#718078]/80 focus:border-[#174D35] focus:outline-none"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-[#D94C4C]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#174D35]" />
              <p className="mt-2 text-xs text-[#718078]">Loading eligible orders...</p>
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={PackageCheck}
              title="No eligible orders found"
              description={
                eligibleOrders.length === 0
                  ? 'All orders in the dispatch queue have already been assigned.'
                  : 'Try adjusting your search query to find another order.'
              }
            />
          ) : (
            filtered.map((order) => {
              const isSelected = order.id === draftOrderId;
              return (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => setDraftOrderId(order.id)}
                  className={`w-full rounded-2xl p-3.5 text-left transition-all focus:outline-none ${
                    isSelected
                      ? 'border-2 border-[#174D35] bg-gradient-to-br from-white to-[#B7E66B]/15 shadow-sm dark:from-[#1F2522] dark:to-[#174D35]/20'
                      : 'border border-[#E6EBE5] bg-white hover:border-[#2E8B57]/60 dark:border-[#2A302D] dark:bg-[#191D1B]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#174D35]">
                        {order.id}
                      </span>
                      <StatusBadge status={order.status} />
                      {order.deliverySlotLabel && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F8F3] px-2 py-0.5 text-[10px] font-semibold text-[#174D35]">
                          <Clock className="h-3 w-3" />
                          {order.deliverySlotLabel}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#17251D]">
                        {formatINR(order.totalAmount)}
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          isSelected
                            ? 'border-[#174D35] bg-[#174D35] text-[#B7E66B]'
                            : 'border-[#D5DDD3] bg-white text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    </div>
                  </div>

                  <p className="mt-1.5 text-xs font-bold text-[#17251D]">
                    {order.customerName}
                  </p>
                  <p className="mt-1 flex items-start gap-1.5 text-[11px] text-[#718078]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2E8B57]" />
                    <span>
                      <strong className="font-semibold text-[#17251D]">{order.area}:</strong>{' '}
                      {order.address}
                    </span>
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#718078]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {order.orderDate} • {order.createdAt}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Package className="h-3 w-3 text-[#174D35]" />
                      {order.itemsCount} items
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#E6EBE5] pt-3">
          <p className="text-xs text-[#718078]">
            {selectedDraft ? (
              <span>
                Selected:{' '}
                <strong className="font-mono text-[#174D35]">{selectedDraft.id}</strong> —{' '}
                {selectedDraft.customerName}
              </span>
            ) : (
              'Choose an eligible order above to continue'
            )}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E6EBE5] px-4 py-2 text-xs font-semibold text-[#718078] hover:text-[#17251D]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedDraft}
              onClick={() => {
                if (!selectedDraft) return;
                onConfirm(selectedDraft.id);
                onClose();
              }}
              className="neu-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Check className="h-3.5 w-3.5 text-[#B7E66B]" />
              Select Order
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
