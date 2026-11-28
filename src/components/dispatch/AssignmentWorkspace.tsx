import React from 'react';
import { ArrowRight, Bike, CheckCircle2, MapPin, Package, Phone, ShoppingBag, X } from 'lucide-react';
import { DispatchOrder, DispatchPartner } from '../../data/dispatchMockData';
import { formatINR } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';

interface AssignmentWorkspaceProps {
  selectedOrder: DispatchOrder | null;
  selectedPartner: DispatchPartner | null;
  onClearOrder: () => void;
  onClearPartner: () => void;
  onAssignClick: () => void;
  isOffline?: boolean;
}

export const AssignmentWorkspace: React.FC<AssignmentWorkspaceProps> = ({
  selectedOrder,
  selectedPartner,
  onClearOrder,
  onClearPartner,
  onAssignClick,
  isOffline = false,
}) => {
  const canAssign = Boolean(selectedOrder && selectedPartner);

  return (
    <div className="neu-surface rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-[#17251D]">
            Assignment Workspace
          </h2>
          <p className="text-xs text-[#718078]">
            Pair a ready order with an available delivery partner
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
              selectedOrder ? 'bg-emerald-50 text-[#174D35]' : 'bg-[#F7F8F3] text-[#718078]'
            }`}
          >
            1. Order {selectedOrder ? '✓' : ''}
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-[#718078]" />
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
              selectedPartner ? 'bg-emerald-50 text-[#174D35]' : 'bg-[#F7F8F3] text-[#718078]'
            }`}
          >
            2. Partner {selectedPartner ? '✓' : ''}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-11 lg:items-stretch">
        {/* Selected Order Card */}
        <div className="neu-inset relative flex flex-col justify-between rounded-2xl p-4 lg:col-span-5">
          {selectedOrder ? (
            <>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#174D35]">
                    {selectedOrder.id}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={selectedOrder.status} />
                    <button
                      type="button"
                      onClick={onClearOrder}
                      className="rounded-lg p-1 text-[#718078] hover:bg-white hover:text-[#17251D]"
                      aria-label="Clear selected order"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-sm font-bold text-[#17251D]">
                  {selectedOrder.customerName}
                </p>
                <p className="mt-1 flex items-start gap-1.5 text-xs text-[#718078]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2E8B57]" />
                  <span>{selectedOrder.address}</span>
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#E2E8E0] pt-3 text-xs">
                <span className="inline-flex items-center gap-1 font-medium text-[#718078]">
                  <Package className="h-3.5 w-3.5 text-[#174D35]" />
                  {selectedOrder.itemsCount} items
                </span>
                <span className="font-mono text-sm font-bold text-[#174D35]">
                  {formatINR(selectedOrder.totalAmount)}
                </span>
              </div>
            </>
          ) : (
            <div className="flex h-full min-h-[120px] flex-col items-center justify-center text-center">
              <ShoppingBag className="h-6 w-6 text-[#718078]/60" />
              <p className="mt-2 text-xs font-semibold text-[#17251D]">No Order Selected</p>
              <p className="mt-0.5 text-[11px] text-[#718078]">
                Click an order from the queue on the left
              </p>
            </div>
          )}
        </div>

        {/* Connector */}
        <div className="hidden items-center justify-center lg:col-span-1 lg:flex">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
              canAssign
                ? 'border-[#174D35] bg-[#174D35] text-[#B7E66B]'
                : 'border-[#E6EBE5] bg-[#F7F8F3] text-[#718078]'
            }`}
          >
            <ArrowRight className="h-4 w-4" />
          </div>
        </div>

        {/* Selected Partner Card */}
        <div className="neu-inset relative flex flex-col justify-between rounded-2xl p-4 lg:col-span-5">
          {selectedPartner ? (
            <>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={selectedPartner.availability} />
                  <button
                    type="button"
                    onClick={onClearPartner}
                    className="rounded-lg p-1 text-[#718078] hover:bg-white hover:text-[#17251D]"
                    aria-label="Clear selected partner"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-2.5 flex items-center gap-3">
                  <img
                    src={selectedPartner.avatar}
                    alt={selectedPartner.name}
                    className="h-11 w-11 rounded-full border border-[#E6EBE5] object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#17251D]">{selectedPartner.name}</p>
                    <p className="flex items-center gap-1 font-mono text-xs text-[#718078]">
                      <Phone className="h-3 w-3" /> {selectedPartner.phone}
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#E2E8E0] pt-3 text-xs">
                <span className="text-[#718078]">
                  Current workload:{' '}
                  <strong className="font-mono text-[#17251D]">
                    {selectedPartner.assignedOrders} orders
                  </strong>
                </span>
                <span className="font-medium text-[#2E8B57]">{selectedPartner.zone}</span>
              </div>
            </>
          ) : (
            <div className="flex h-full min-h-[120px] flex-col items-center justify-center text-center">
              <Bike className="h-6 w-6 text-[#718078]/60" />
              <p className="mt-2 text-xs font-semibold text-[#17251D]">No Partner Selected</p>
              <p className="mt-0.5 text-[11px] text-[#718078]">
                Pick an Available partner from the right panel
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Primary Action */}
      <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-[#E6EBE5] pt-4 sm:flex-row">
        <p className="text-xs text-[#718078]">
          {isOffline
            ? 'Offline — dispatch assignment is paused until connection returns. Your selection is preserved.'
            : canAssign
              ? `Ready to dispatch ${selectedOrder?.id} with ${selectedPartner?.name}`
              : 'Select both an order and an available delivery partner to enable assignment.'}
        </p>
        <button
          type="button"
          disabled={!canAssign || isOffline}
          onClick={onAssignClick}
          className="neu-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          <CheckCircle2 className="h-4 w-4 text-[#B7E66B]" />
          Assign Delivery Partner
        </button>
      </div>
    </div>
  );
};
