import React, { useMemo, useState } from 'react';
import { Calendar, History, Search, X } from 'lucide-react';
import { AdjustmentType, InventoryHistoryEntry, Product } from '../../types';
import { formatDateTime } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/Common';
import { SelectionField } from '../ui/SearchableSelectionDialog';
import { useScrollLock } from '../../hooks/useScrollLock';

interface InventoryMovementHistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  history: InventoryHistoryEntry[];
  products: Product[];
}

export const InventoryMovementHistoryDrawer: React.FC<InventoryMovementHistoryDrawerProps> = ({
  open,
  onClose,
  history,
  products,
}) => {
  const [search, setSearch] = useState('');
  const [productFilter, setProductFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState<'All' | AdjustmentType>('All');
  const [dateFilter, setDateFilter] = useState('');

  useScrollLock(open);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((entry) => {
      if (
        q &&
        !entry.productName.toLowerCase().includes(q) &&
        !entry.reason.toLowerCase().includes(q) &&
        !entry.performedBy.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (productFilter !== 'All' && entry.productId !== productFilter) return false;
      if (typeFilter !== 'All' && entry.type !== typeFilter) return false;
      if (dateFilter && !entry.timestamp.startsWith(dateFilter)) return false;
      return true;
    });
  }, [history, search, productFilter, typeFilter, dateFilter]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-[#17251D]/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[#E6EBE5] bg-white dark:border-[#2A302D] dark:bg-[#191D1B]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6EBE5] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#174D35] text-[#B7E66B]">
              <History className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#17251D]">
                Inventory Movement History
              </h2>
              <p className="text-xs text-[#718078]">
                Audit trail of stock arrivals, corrections, wastage, and returns
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#718078] hover:bg-[#F7F8F3] hover:text-[#17251D]"
            aria-label="Close history"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-2.5 border-b border-[#E6EBE5] bg-[#F7F8F3]/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#718078]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reason or user..."
              className="neu-inset h-9 w-full rounded-xl pr-3 pl-8 text-xs focus:border-[#174D35] focus:outline-none"
            />
          </div>
          <SelectionField
            value={productFilter}
            onChange={setProductFilter}
            dialogTitle="Filter by Product"
            clearable
            clearValue="All"
            options={[
              { value: 'All', label: 'All Products' },
              ...products.map((p) => ({
                value: p.id,
                label: p.name,
                description: `${p.stockQuantity} ${p.unit} in stock`,
                avatar: p.images[0],
              })),
            ]}
          />
          <SelectionField
            value={typeFilter}
            onChange={(v) => setTypeFilter(v as 'All' | AdjustmentType)}
            dialogTitle="Filter by Movement Type"
            clearable
            clearValue="All"
            options={[
              { value: 'All', label: 'All Movement Types' },
              { value: 'Stock received', label: 'Stock Received' },
              { value: 'Stock correction', label: 'Stock Correction' },
              { value: 'Damaged stock', label: 'Damaged Stock' },
              { value: 'Wastage', label: 'Wastage' },
              { value: 'Returned stock', label: 'Returned Stock' },
            ]}
          />
          <div className="relative">
            <Calendar className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#718078]" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E6EBE5] bg-white pr-2 pl-8 text-xs"
            />
          </div>
        </div>

        {/* Movement Timeline */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-6">
          {filtered.length === 0 ? (
            <EmptyState
              icon={History}
              title="No matching movements"
              description="Try clearing your filters to inspect all inventory movements."
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((entry) => {
                const prod = products.find((p) => p.id === entry.productId);
                const unitLabel = entry.unit || prod?.unit || 'Kg';
                const isPositive = entry.quantityChange >= 0;

                return (
                  <div
                    key={entry.id}
                    className="neu-surface-soft flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      {prod?.images[0] && (
                        <img
                          src={prod.images[0]}
                          alt={entry.productName}
                          className="h-11 w-11 shrink-0 rounded-xl object-cover"
                        />
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-[#17251D]">{entry.productName}</p>
                          <StatusBadge
                            status={entry.type}
                            tone={isPositive ? 'green' : 'amber'}
                          />
                        </div>
                        <p className="mt-1 text-xs text-[#718078]">{entry.reason}</p>
                        <p className="mt-1 text-[11px] text-[#718078]">
                          Updated by <strong className="text-[#17251D]">{entry.performedBy}</strong>{' '}
                          • {formatDateTime(entry.timestamp)}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-left sm:text-right">
                      <span
                        className={`font-mono text-sm font-bold ${
                          isPositive ? 'text-[#2E8B57]' : 'text-[#D94C4C]'
                        }`}
                      >
                        {isPositive ? `+${entry.quantityChange}` : entry.quantityChange} {unitLabel}
                      </span>
                      <p className="mt-0.5 font-mono text-[11px] text-[#718078]">
                        {entry.previousStock} → {entry.newStock} {unitLabel}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
