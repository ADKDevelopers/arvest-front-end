import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bike,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Phone,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import { DispatchOrder, DispatchPartner } from '../../data/dispatchMockData';
import { DeliverySlot } from '../../types';
import { formatINR } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';

export type DispatchWorkflowStep = 1 | 2 | 3;

interface AssignmentWorkspaceProps {
  selectedOrder: DispatchOrder | null;
  selectedSlot: DeliverySlot | null;
  selectedPartner: DispatchPartner | null;
  availableSlots: DeliverySlot[];
  slotOrderCounts: Record<string, number>;
  partners: DispatchPartner[];
  currentStep: DispatchWorkflowStep;
  onStepChange: (step: DispatchWorkflowStep) => void;
  onOpenOrderModal: () => void;
  onClearOrder: () => void;
  onSelectSlot: (slot: DeliverySlot) => void;
  onClearSlot: () => void;
  onSelectPartner: (partner: DispatchPartner) => void;
  onClearPartner: () => void;
  onAssignClick: () => void;
  validationError?: string | null;
  isOffline?: boolean;
}

const STEPS: { step: DispatchWorkflowStep; label: string }[] = [
  { step: 1, label: 'Slots' },
  { step: 2, label: 'Partner' },
  { step: 3, label: 'Delivery' },
];

export const AssignmentWorkspace: React.FC<AssignmentWorkspaceProps> = ({
  selectedOrder,
  selectedSlot,
  selectedPartner,
  availableSlots,
  slotOrderCounts,
  partners,
  currentStep,
  onStepChange,
  onOpenOrderModal,
  onClearOrder,
  onSelectSlot,
  onClearSlot,
  onSelectPartner,
  onClearPartner,
  onAssignClick,
  validationError = null,
  isOffline = false,
}) => {
  const isSlotValid = Boolean(selectedSlot && selectedSlot.status === 'Active');
  const isOrderValid = Boolean(
    selectedOrder &&
      selectedOrder.status !== 'Assigned' &&
      (!selectedSlot || !selectedOrder.deliverySlotId || selectedOrder.deliverySlotId === selectedSlot.id)
  );
  const isStep1Ready = isSlotValid && isOrderValid;
  const isPartnerValid = Boolean(
    isStep1Ready && selectedPartner && selectedPartner.availability === 'Available'
  );
  const canAssign = Boolean(isStep1Ready && isPartnerValid && !isOffline);

  const eligiblePartners = partners.filter((p) => p.availability === 'Available');

  const canNavigateToStep = (target: DispatchWorkflowStep) => {
    if (target === 1) return true;
    if (target === 2) return isStep1Ready;
    if (target === 3) return isPartnerValid;
    return false;
  };

  return (
    <div className="neu-surface rounded-2xl p-5">
      {/* Header + 3-Step Indicator (1. Slots -> 2. Partner -> 3. Delivery) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-[#17251D]">
            Assignment Workspace
          </h2>
          <p className="text-xs text-[#718078]">
            1. Slots (Select Slot &amp; Order) → 2. Partner → 3. Delivery
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          {STEPS.map((item, idx) => {
            const active = currentStep === item.step;
            const completed =
              (item.step === 1 && isStep1Ready && currentStep > 1) ||
              (item.step === 2 && isPartnerValid && currentStep > 2);
            const reachable = canNavigateToStep(item.step);
            return (
              <React.Fragment key={item.step}>
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => reachable && onStepChange(item.step)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-all ${
                    active
                      ? 'bg-[#174D35] text-white shadow-sm'
                      : completed
                        ? 'bg-emerald-50 text-[#174D35] hover:bg-emerald-100'
                        : 'bg-[#F7F8F3] text-[#718078]'
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  <span>
                    {item.step}. {item.label}
                  </span>
                  {completed && <Check className="h-3 w-3 stroke-[3]" />}
                </button>
                {idx < STEPS.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-[#718078]" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Selected Order Bar */}
      <div className="neu-inset mb-4 rounded-2xl p-4">
        {selectedOrder ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#174D35]">
                  {selectedOrder.id}
                </span>
                <StatusBadge status={selectedOrder.status} />
                {selectedOrder.deliverySlotLabel && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#174D35]">
                    <Clock className="h-3 w-3" />
                    {selectedOrder.deliverySlotLabel}
                  </span>
                )}
              </div>
              <p className="text-sm font-bold text-[#17251D]">
                {selectedOrder.customerName}
              </p>
              <p className="flex items-start gap-1.5 text-xs text-[#718078]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2E8B57]" />
                <span>{selectedOrder.address}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1 font-medium text-[#718078]">
                  <Package className="h-3.5 w-3.5 text-[#174D35]" />
                  {selectedOrder.itemsCount} items
                </span>
                <span className="font-mono text-sm font-bold text-[#174D35]">
                  {formatINR(selectedOrder.totalAmount)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onOpenOrderModal}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E6EBE5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Change Order
                </button>
                <button
                  type="button"
                  onClick={onClearOrder}
                  className="rounded-xl border border-[#E6EBE5] bg-white p-1.5 text-[#718078] hover:text-[#17251D]"
                  aria-label="Clear selected order"
                  title="Clear selected order"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-between gap-3 py-1 sm:flex-row">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#718078]">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#17251D]">No order selected</p>
                <p className="text-[11px] text-[#718078]">
                  {selectedSlot
                    ? `Click + to pick an order booked for ${selectedSlot.name} (${selectedSlot.startTime} – ${selectedSlot.endTime}).`
                    : 'Select a delivery slot below first, or click + to pick any eligible order.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenOrderModal}
              aria-label="Select Order"
              title="Select Order"
              className="neu-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
            >
              <Plus className="h-4 w-4 text-[#B7E66B]" />
              Select Order
            </button>
          </div>
        )}
      </div>

      {/* Validation Error Banner */}
      {validationError && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-[#D94C4C]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Step Content */}
      {currentStep === 1 ? (
        /* STEP 1: SLOTS */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold tracking-wider text-[#174D35] uppercase">
                Step 1 — Select Delivery Slot
              </h3>
              <p className="text-[11px] text-[#718078]">
                Select a delivery slot to filter matching customer orders for that timing
              </p>
            </div>
            <div className="flex items-center gap-2">
              {selectedSlot && (
                <button
                  type="button"
                  onClick={onClearSlot}
                  className="rounded-full border border-[#E6EBE5] px-2.5 py-1 text-[11px] font-semibold text-[#718078] hover:text-[#17251D]"
                >
                  Clear Slot Filter
                </button>
              )}
              <span className="rounded-full bg-[#F7F8F3] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#174D35]">
                {availableSlots.length} slots
              </span>
            </div>
          </div>

          {availableSlots.length === 0 ? (
            <div className="rounded-2xl border border-[#E6EBE5] bg-[#F7F8F3] p-5 text-center text-xs text-[#718078]">
              No active delivery slots configured. Configure slots in Delivery Scheduling.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {availableSlots.map((slot) => {
                const isSelected = selectedSlot?.id === slot.id;
                const slotCount = slotOrderCounts[slot.id] || 0;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => onSelectSlot(slot)}
                    className={`rounded-2xl p-3.5 text-left transition-all focus:outline-none ${
                      isSelected
                        ? 'border-2 border-[#174D35] bg-gradient-to-br from-white to-[#B7E66B]/20 shadow-sm dark:from-[#1F2522] dark:to-[#174D35]/20'
                        : 'border border-[#E6EBE5] bg-white hover:border-[#2E8B57]/60 dark:border-[#2A302D] dark:bg-[#191D1B]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#17251D]">{slot.name}</p>
                        <p className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#174D35]">
                          <CalendarClock className="h-3.5 w-3.5" />
                          {slot.startTime} – {slot.endTime}
                        </p>
                      </div>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? 'border-[#174D35] bg-[#174D35] text-[#B7E66B]'
                            : 'border-[#D5DDD3] bg-white text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-[11px]">
                      <span className="text-[#718078]">{slot.slotType}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono font-semibold ${
                          slotCount > 0
                            ? 'bg-emerald-50 text-[#174D35]'
                            : 'bg-[#F7F8F3] text-[#718078]'
                        }`}
                      >
                        {slotCount} pending {slotCount === 1 ? 'order' : 'orders'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EBE5] pt-3">
            <span className="text-xs text-[#718078]">
              {!isSlotValid
                ? '1. Select a delivery slot above.'
                : !isOrderValid
                  ? `Slot selected (${selectedSlot?.name}). Now click + above or pick an order from the queue.`
                  : `Ready: ${selectedOrder?.id} in ${selectedSlot?.name} (${selectedSlot?.startTime} – ${selectedSlot?.endTime})`}
            </span>
            <button
              type="button"
              disabled={!isStep1Ready}
              onClick={() => onStepChange(2)}
              className="neu-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next: Partner
              <ArrowRight className="h-3.5 w-3.5 text-[#B7E66B]" />
            </button>
          </div>
        </div>
      ) : currentStep === 2 ? (
        /* STEP 2: PARTNER */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold tracking-wider text-[#174D35] uppercase">
                Step 2 — Select Delivery Partner
              </h3>
              <p className="text-[11px] text-[#718078]">
                Pick an Available partner below or from the Delivery Partner Availability panel
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#174D35]">
              {eligiblePartners.length} available
            </span>
          </div>

          {eligiblePartners.length === 0 ? (
            <div className="rounded-2xl border border-[#E6EBE5] bg-[#F7F8F3] p-5 text-center text-xs text-[#718078]">
              No delivery partners are currently Available. Check partner statuses in the panel
              below.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {eligiblePartners.map((partner) => {
                const isSelected = selectedPartner?.id === partner.id;
                return (
                  <button
                    key={partner.id}
                    type="button"
                    onClick={() => onSelectPartner(partner)}
                    className={`rounded-2xl p-3.5 text-left transition-all focus:outline-none ${
                      isSelected
                        ? 'border-2 border-[#174D35] bg-gradient-to-br from-white to-[#B7E66B]/20 shadow-sm dark:from-[#1F2522] dark:to-[#174D35]/20'
                        : 'border border-[#E6EBE5] bg-white hover:border-[#2E8B57]/60 dark:border-[#2A302D] dark:bg-[#191D1B]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={partner.avatar}
                          alt={partner.name}
                          className="h-9 w-9 rounded-full border border-[#E6EBE5] object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-[#17251D]">{partner.name}</p>
                          <p className="flex items-center gap-1 font-mono text-[11px] text-[#718078]">
                            <Phone className="h-3 w-3" /> {partner.phone}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? 'border-[#174D35] bg-[#174D35] text-[#B7E66B]'
                            : 'border-[#D5DDD3] bg-white text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#718078]">
                      <span className="font-medium text-[#2E8B57]">{partner.zone}</span>
                      <span>
                        Workload:{' '}
                        <strong className="font-mono text-[#17251D]">
                          {partner.assignedOrders} orders
                        </strong>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EBE5] pt-3">
            <button
              type="button"
              onClick={() => onStepChange(1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6EBE5] px-3.5 py-2 text-xs font-semibold text-[#718078] hover:text-[#17251D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back: Slots
            </button>
            <div className="flex items-center gap-2">
              {selectedPartner && (
                <button
                  type="button"
                  onClick={onClearPartner}
                  className="rounded-xl border border-[#E6EBE5] px-3 py-2 text-xs font-semibold text-[#718078] hover:text-[#17251D]"
                >
                  Clear Partner
                </button>
              )}
              <button
                type="button"
                disabled={!isPartnerValid}
                onClick={() => onStepChange(3)}
                className="neu-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next: Delivery
                <ArrowRight className="h-3.5 w-3.5 text-[#B7E66B]" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* STEP 3: DELIVERY REVIEW & CONFIRM */
        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#174D35] uppercase">
              Step 3 — Review Delivery &amp; Confirm Assignment
            </h3>
            <p className="text-[11px] text-[#718078]">
              Verify delivery slot, order, partner, and destination before final dispatch
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="neu-inset rounded-2xl p-4 text-xs">
              <p className="text-[11px] font-bold tracking-wider text-[#718078] uppercase">
                Delivery Slot
              </p>
              {selectedSlot ? (
                <>
                  <p className="mt-1.5 font-bold text-[#17251D]">{selectedSlot.name}</p>
                  <p className="mt-1 inline-flex items-center gap-1 font-mono text-[#174D35]">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {selectedSlot.startTime} – {selectedSlot.endTime}
                  </p>
                  <p className="mt-1 text-[11px] text-[#718078]">{selectedSlot.slotType}</p>
                </>
              ) : (
                <p className="mt-1.5 text-[#D94C4C]">No slot selected</p>
              )}
            </div>

            <div className="neu-inset rounded-2xl p-4 text-xs">
              <p className="text-[11px] font-bold tracking-wider text-[#718078] uppercase">
                Delivery Partner
              </p>
              {selectedPartner ? (
                <>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Bike className="h-4 w-4 text-[#174D35]" />
                    <p className="font-bold text-[#17251D]">{selectedPartner.name}</p>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[#718078]">
                    {selectedPartner.phone}
                  </p>
                  <p className="mt-1 text-[11px] text-[#718078]">
                    Zone: {selectedPartner.zone} • Workload: {selectedPartner.assignedOrders} orders
                  </p>
                </>
              ) : (
                <p className="mt-1.5 text-[#D94C4C]">No partner selected</p>
              )}
            </div>

            <div className="neu-inset rounded-2xl p-4 text-xs">
              <p className="text-[11px] font-bold tracking-wider text-[#718078] uppercase">
                Destination
              </p>
              {selectedOrder ? (
                <>
                  <p className="mt-1.5 font-bold text-[#17251D]">{selectedOrder.area}</p>
                  <p className="mt-1 text-[11px] text-[#718078]">{selectedOrder.address}</p>
                  {selectedOrder.warehouseName && (
                    <p className="mt-1 text-[11px] font-medium text-[#174D35]">
                      Hub: {selectedOrder.warehouseName}
                    </p>
                  )}
                </>
              ) : (
                <p className="mt-1.5 text-[#D94C4C]">No order selected</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EBE5] pt-3">
            <button
              type="button"
              onClick={() => onStepChange(2)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6EBE5] px-3.5 py-2 text-xs font-semibold text-[#718078] hover:text-[#17251D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back: Partner
            </button>

            <button
              type="button"
              disabled={!canAssign}
              onClick={onAssignClick}
              className="neu-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
            >
              <CheckCircle2 className="h-4 w-4 text-[#B7E66B]" />
              Confirm Delivery Assignment
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
