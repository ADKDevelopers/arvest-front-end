import React from 'react';
import { Bike, CalendarClock, CheckCircle2, MapPin, Package } from 'lucide-react';
import { DispatchOrder, DispatchPartner } from '../../data/dispatchMockData';
import { DeliverySlot } from '../../types';
import { formatINR } from '../../utils/format';
import { Modal } from '../ui/Modal';

interface AssignmentConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  order: DispatchOrder | null;
  partner: DispatchPartner | null;
  slot?: DeliverySlot | null;
  isReassign?: boolean;
  previousPartnerName?: string;
}

export const AssignmentConfirmationDialog: React.FC<AssignmentConfirmationDialogProps> = ({
  open,
  onClose,
  onConfirm,
  order,
  partner,
  slot = null,
  isReassign = false,
  previousPartnerName,
}) => {
  if (!order || !partner) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isReassign ? 'Confirm Reassignment' : 'Confirm Assignment'}
      subtitle={
        isReassign
          ? `Reassign this order from ${previousPartnerName || 'current partner'} to ${partner.name}.`
          : 'Are you sure you want to assign this order to the selected delivery partner?'
      }
      size="md"
    >
      <div className="space-y-4">
        {/* Order Summary */}
        <div className="neu-inset rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-[#174D35]">{order.id}</span>
            <span className="font-mono text-sm font-bold text-[#17251D]">
              {formatINR(order.totalAmount)}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-bold text-[#17251D]">{order.customerName}</p>
          <p className="mt-1 flex items-start gap-1.5 text-xs text-[#718078]">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2E8B57]" />
            {order.address}
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#17251D]">
            <Package className="h-3.5 w-3.5 text-[#174D35]" /> {order.itemsCount} items
          </p>
          {slot && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#174D35]">
              <CalendarClock className="h-3.5 w-3.5" />
              {slot.name} ({slot.startTime} – {slot.endTime})
            </p>
          )}
        </div>

        {/* Partner Summary */}
        <div className="neu-surface-soft flex items-center justify-between rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <img
              src={partner.avatar}
              alt={partner.name}
              className="h-11 w-11 rounded-full object-cover"
            />
            <div>
              <p className="text-sm font-bold text-[#17251D]">{partner.name}</p>
              <p className="font-mono text-xs text-[#718078]">{partner.phone}</p>
            </div>
          </div>
          <div className="text-right text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-[#2E8B57]">
              <Bike className="h-3.5 w-3.5" /> {partner.zone}
            </span>
            <p className="text-[#718078]">Workload: {partner.assignedOrders} orders</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E6EBE5] bg-white px-4 py-2 text-xs font-semibold text-[#17251D] hover:bg-[#F7F8F3]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="neu-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <CheckCircle2 className="h-4 w-4 text-[#B7E66B]" />
            {isReassign ? 'Confirm Reassignment' : 'Confirm Assignment'}
          </button>
        </div>
      </div>
    </Modal>
  );
};
