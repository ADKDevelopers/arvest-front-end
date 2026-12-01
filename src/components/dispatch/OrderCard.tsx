import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Clock, MapPin, Package, Zap } from 'lucide-react';
import { DispatchOrder } from '../../data/dispatchMockData';
import { formatINR } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';

interface OrderCardProps {
  order: DispatchOrder;
  selected: boolean;
  onSelect: (order: DispatchOrder) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, selected, onSelect }) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.button
      type="button"
      layout={!prefersReduced}
      whileHover={prefersReduced ? undefined : { y: -2 }}
      whileTap={prefersReduced ? undefined : { scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
      onClick={() => onSelect(order)}
      className={`group relative w-full rounded-2xl p-4 text-left transition-all focus:outline-none ${
        selected
          ? 'border-2 border-[#174D35] bg-gradient-to-br from-white to-[#B7E66B]/15 shadow-[0_8px_24px_rgba(23,77,53,0.12)]'
          : 'neu-surface hover:border-[#2E8B57]/50'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-[#174D35]">{order.id}</span>
          {order.priority !== 'Standard' && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                order.priority === 'Express'
                  ? 'bg-rose-50 text-[#D94C4C]'
                  : 'bg-amber-50 text-amber-800'
              }`}
            >
              <Zap className="h-2.5 w-2.5" />
              {order.priority}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} />
          {selected && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#174D35] text-[#B7E66B]">
              <Check className="h-3 w-3 stroke-[3]" />
            </span>
          )}
        </div>
      </div>

      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <p className="text-sm font-bold text-[#17251D]">{order.customerName}</p>
        <p className="font-mono text-sm font-bold text-[#174D35]">
          {formatINR(order.totalAmount)}
        </p>
      </div>

      <p className="mt-1 flex items-start gap-1.5 text-xs text-[#718078]">
        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2E8B57]" />
        <span className="line-clamp-1">{order.address}</span>
      </p>
      {(order.warehouseName || order.deliverySlotLabel) && (
        <p className="mt-1 text-[11px] font-medium text-[#174D35]">
          {order.deliveryMethod === 'Fast' ? '⚡ Fast Delivery' : '🗓 Scheduled'}
          {order.deliverySlotLabel ? ` • ${order.deliverySlotLabel}` : ''}
          {order.warehouseName ? ` • ${order.warehouseName}` : ''}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EBE5]/80 pt-2.5 text-[11px] text-[#718078]">
        <span className="inline-flex items-center gap-1 font-medium text-[#17251D]">
          <Package className="h-3.5 w-3.5 text-[#174D35]" />
          {order.itemsCount} items
        </span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" /> Placed {order.createdAt}
          </span>
          <span className="font-medium text-[#2E8B57]">Ready {order.readyAt}</span>
        </div>
      </div>
    </motion.button>
  );
};
