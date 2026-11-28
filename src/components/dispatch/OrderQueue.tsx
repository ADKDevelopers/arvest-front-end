import React from 'react';
import { Calendar, PackageCheck, Search } from 'lucide-react';
import { DispatchOrder } from '../../data/dispatchMockData';
import { OrderCard } from './OrderCard';
import { EmptyState } from '../ui/Common';

export type OrderQueueFilter = 'All Unassigned' | 'Ready for Pickup' | 'Confirmed' | 'Assigned';

interface OrderQueueProps {
  orders: DispatchOrder[];
  selectedOrderId: string | null;
  onSelectOrder: (order: DispatchOrder) => void;
  filter: OrderQueueFilter;
  onFilterChange: (filter: OrderQueueFilter) => void;
  search: string;
  onSearchChange: (val: string) => void;
  dateFilter: string;
  onDateFilterChange: (val: string) => void;
}

const FILTERS: OrderQueueFilter[] = [
  'All Unassigned',
  'Ready for Pickup',
  'Confirmed',
  'Assigned',
];

export const OrderQueue: React.FC<OrderQueueProps> = ({
  orders,
  selectedOrderId,
  onSelectOrder,
  filter,
  onFilterChange,
  search,
  onSearchChange,
  dateFilter,
  onDateFilterChange,
}) => {
  return (
    <div className="neu-surface flex flex-col rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-[#17251D]">Order Queue</h2>
          <p className="text-xs text-[#718078]">
            Select an order to load it into the assignment workspace
          </p>
        </div>
        <span className="rounded-full bg-[#F7F8F3] px-2.5 py-1 font-mono text-xs font-bold text-[#174D35]">
          {orders.length}
        </span>
      </div>

      {/* Filter Pills */}
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => onFilterChange(f)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
              filter === f
                ? 'bg-[#174D35] text-white shadow-sm'
                : 'neu-surface-soft text-[#718078] hover:text-[#17251D]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Search & Date */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#718078]" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Order ID or customer..."
            className="neu-inset h-10 w-full rounded-xl pr-3 pl-9 text-xs text-[#17251D] placeholder:text-[#718078]/80 focus:border-[#174D35] focus:outline-none"
          />
        </div>
        <div className="relative">
          <Calendar className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#718078]" />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => onDateFilterChange(e.target.value)}
            className="neu-inset h-10 w-full rounded-xl pr-2 pl-8 text-xs text-[#17251D] focus:border-[#174D35] focus:outline-none"
          />
        </div>
      </div>

      {/* Queue List */}
      <div className="mt-4 max-h-[540px] space-y-3 overflow-y-auto pr-1">
        {orders.length === 0 ? (
          <EmptyState
            icon={PackageCheck}
            title="No orders in this queue"
            description="All matching orders have been assigned or filtered out."
          />
        ) : (
          orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              selected={order.id === selectedOrderId}
              onSelect={onSelectOrder}
            />
          ))
        )}
      </div>
    </div>
  );
};
