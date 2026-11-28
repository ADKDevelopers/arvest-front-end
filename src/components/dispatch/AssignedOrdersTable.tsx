import React from 'react';
import { Eye, RefreshCw } from 'lucide-react';
import { DispatchOrder } from '../../data/dispatchMockData';
import { formatINR } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/Common';

interface AssignedOrdersTableProps {
  orders: DispatchOrder[];
  onViewOrder: (order: DispatchOrder) => void;
  onReassignOrder: (order: DispatchOrder) => void;
}

export const AssignedOrdersTable: React.FC<AssignedOrdersTableProps> = ({
  orders,
  onViewOrder,
  onReassignOrder,
}) => {
  if (orders.length === 0) {
    return (
      <EmptyState
        title="No assigned orders yet"
        description="Assign an order from the Assignment Queue to see it listed here."
      />
    );
  }

  return (
    <div className="neu-surface overflow-hidden rounded-2xl">
      <div className="border-b border-[#E6EBE5] px-5 py-4">
        <h2 className="font-display text-base font-bold text-[#17251D]">
          Assigned Orders ({orders.length})
        </h2>
        <p className="text-xs text-[#718078]">
          Inspect assigned baskets or reassign to another available delivery partner
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase">
            <tr>
              <th className="px-4 py-3.5">Order ID</th>
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Amount</th>
              <th className="px-4 py-3.5">Assigned Partner</th>
              <th className="px-4 py-3.5">Assigned Time</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6EBE5]">
            {orders.map((order) => (
              <tr key={order.id} className="transition-colors hover:bg-[#F7F8F3]/70">
                <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#174D35]">
                  {order.id}
                </td>
                <td className="px-4 py-3.5">
                  <p className="text-xs font-semibold text-[#17251D]">{order.customerName}</p>
                  <p className="text-[11px] text-[#718078]">{order.area}</p>
                </td>
                <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#17251D]">
                  {formatINR(order.totalAmount)}
                </td>
                <td className="px-4 py-3.5 text-xs font-semibold text-[#17251D]">
                  {order.assignedPartnerName || '—'}
                </td>
                <td className="px-4 py-3.5 font-mono text-xs text-[#718078]">
                  {order.assignedAt || '—'}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={order.status} />
                </td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      type="button"
                      onClick={() => onViewOrder(order)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#E6EBE5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
                    >
                      <Eye className="h-3.5 w-3.5" /> Details
                    </button>
                    <button
                      type="button"
                      onClick={() => onReassignOrder(order)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#174D35]/10 px-2.5 py-1.5 text-xs font-semibold text-[#174D35] hover:bg-[#174D35] hover:text-white"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Reassign
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
