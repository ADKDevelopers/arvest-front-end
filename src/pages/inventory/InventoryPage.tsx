import React, { useState } from 'react';
import {
  AlertTriangle,
  History,
  IndianRupee,
  Package,
  PackageX,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useNetwork } from '../../context/NetworkContext';
import { AdjustmentType, Product } from '../../types';
import { formatDateTime, formatINR } from '../../utils/format';
import { PageHeader } from '../../components/ui/Common';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { NumericInput } from '../../components/ui/NumericInput';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';
import { InventoryMovementHistoryDrawer } from '../../components/inventory/InventoryMovementHistoryDrawer';

type AdjustmentUnit = 'Kg' | 'Grams' | 'Packet';

function mapProductUnit(unit: Product['unit']): AdjustmentUnit {
  if (unit === 'Gram') return 'Grams';
  if (unit === 'Packet') return 'Packet';
  return 'Kg';
}

export const InventoryPage: React.FC = () => {
  const { products, inventoryHistory, adjustStock } = useApp();
  const { isOfflineEffective } = useNetwork();

  const [historyOpen, setHistoryOpen] = useState(false);
  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);
  const [adjType, setAdjType] = useState<AdjustmentType>('Stock received');
  const [adjQty, setAdjQty] = useState<number | ''>(25);
  const [adjUnit, setAdjUnit] = useState<AdjustmentUnit>('Kg');
  const [adjReason, setAdjReason] = useState('');
  const [adjNotes, setAdjNotes] = useState('');

  const totalUnits = products.reduce((s, p) => s + p.stockQuantity, 0);
  const lowStock = products.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= p.minStockAlert);
  const outOfStock = products.filter((p) => p.stockQuantity === 0);
  const inventoryValue = products.reduce((s, p) => s + p.stockQuantity * p.purchasePrice, 0);
  const estimatedWastage = inventoryHistory
    .filter((h) => h.type === 'Wastage' || h.type === 'Damaged stock')
    .reduce((s, h) => s + Math.abs(h.quantityChange) * 20, 0);

  const openAdjust = (product: Product, defaultType: AdjustmentType = 'Stock received') => {
    setAdjustProduct(product);
    setAdjType(defaultType);
    setAdjQty(25);
    setAdjUnit(mapProductUnit(product.unit));
    setAdjReason('');
    setAdjNotes('');
  };

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustProduct || adjQty === '' || adjQty <= 0) return;
    adjustStock({
      productId: adjustProduct.id,
      type: adjType,
      quantity: Number(adjQty),
      unit: adjUnit,
      reason: adjReason || adjType,
      notes: adjNotes,
    });
    setAdjustProduct(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Perishable Inventory Control"
        description="Monitor daily vegetable stock levels, record wastage, and trigger farm restocks."
        actions={
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="neu-surface inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
            title="Open Inventory Movement History"
          >
            <History className="h-4 w-4 text-[#2E8B57]" />
            Movement History
          </button>
        }
      />

      {/* Overview KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        <StatCard title="Total SKUs" value={products.length} icon={Package} />
        <StatCard title="Available Units" value={totalUnits} icon={Package} accent="primary" />
        <StatCard title="Low Stock" value={lowStock.length} icon={AlertTriangle} accent="warning" />
        <StatCard title="Out of Stock" value={outOfStock.length} icon={PackageX} accent="danger" />
        <StatCard title="Stock Value" value={formatINR(inventoryValue)} icon={IndianRupee} />
        <StatCard title="Est. Wastage" value={formatINR(estimatedWastage)} icon={Trash2} />
      </div>

      {/* Low Stock Alerts Strip */}
      {lowStock.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 dark:border-amber-800/40 dark:bg-amber-950/25">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-amber-950 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 text-[#E7A83E]" />
            Low Stock Restock Alerts ({lowStock.length})
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {lowStock.map((p) => {
              const recommended = Math.max(20, p.minStockAlert * 2 - p.stockQuantity);
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-amber-200 bg-white p-3 dark:border-amber-800/40 dark:bg-[#191D1B]"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                    <div>
                      <p className="text-xs font-bold text-[#17251D]">{p.name}</p>
                      <p className="text-[11px] text-[#718078]">
                        {p.stockQuantity} / min {p.minStockAlert} {p.unit} • Rec: +{recommended}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAdjust(p, 'Stock received')}
                    className="rounded-lg bg-[#174D35] px-2.5 py-1.5 text-[11px] font-semibold text-white"
                  >
                    Restock
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Inventory Table */}
      <div className="neu-surface overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase">
              <tr>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Current</th>
                <th className="px-4 py-3.5">Reserved</th>
                <th className="px-4 py-3.5">Available</th>
                <th className="px-4 py-3.5">Buy / Sell</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Last Updated</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EBE5]">
              {products.map((p) => {
                const avail = Math.max(0, p.stockQuantity - p.reservedStock);
                const stockState =
                  p.stockQuantity === 0
                    ? 'Out of Stock'
                    : p.stockQuantity <= p.minStockAlert
                      ? 'Pending'
                      : 'Active';
                return (
                  <tr key={p.id} className="hover:bg-[#F7F8F3]/60">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-9 w-9 rounded-lg object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-[#17251D]">{p.name}</p>
                          <p className="text-[11px] text-[#718078]">{p.unit}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-bold">{p.stockQuantity}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#718078]">
                      {p.reservedStock}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#174D35]">
                      {avail}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#718078]">
                      {formatINR(p.purchasePrice)} / {formatINR(p.sellingPrice)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={
                          stockState === 'Active'
                            ? 'Healthy'
                            : stockState === 'Pending'
                              ? 'Low Stock'
                              : 'Out of Stock'
                        }
                        tone={
                          stockState === 'Active'
                            ? 'green'
                            : stockState === 'Pending'
                              ? 'amber'
                              : 'red'
                        }
                      />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#718078]">
                      {formatDateTime(p.lastUpdated)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openAdjust(p, 'Stock received')}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#174D35] px-2.5 py-1.5 text-xs font-semibold text-white"
                      >
                        <Plus className="h-3.5 w-3.5" /> Adjust
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      <Modal
        open={Boolean(adjustProduct)}
        onClose={() => setAdjustProduct(null)}
        title={adjustProduct ? `Adjust Stock — ${adjustProduct.name}` : ''}
        subtitle={
          adjustProduct
            ? `Current stock: ${adjustProduct.stockQuantity} ${adjustProduct.unit}`
            : ''
        }
        size="sm"
      >
        <form onSubmit={handleAdjustSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#17251D]">
              Adjustment Type
            </label>
            <SelectionField
              value={adjType}
              onChange={(v) => setAdjType(v as AdjustmentType)}
              dialogTitle="Select Adjustment Type"
              options={[
                { value: 'Stock received', label: 'Stock received (+)', badge: 'Add', badgeTone: 'green' },
                { value: 'Returned stock', label: 'Returned stock (+)', badge: 'Add', badgeTone: 'teal' },
                { value: 'Stock correction', label: 'Stock correction (-)', badge: 'Deduct', badgeTone: 'amber' },
                { value: 'Damaged stock', label: 'Damaged stock (-)', badge: 'Loss', badgeTone: 'red' },
                { value: 'Wastage', label: 'Wastage (-)', badge: 'Loss', badgeTone: 'red' },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D]">Quantity *</label>
              <NumericInput
                required
                min={1}
                value={adjQty}
                onChange={setAdjQty}
                className="neu-inset h-10 w-full rounded-xl px-3 font-mono text-sm focus:border-[#174D35] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D]">Unit Type</label>
              <SelectionField
                value={adjUnit}
                onChange={(v) => setAdjUnit(v as AdjustmentUnit)}
                dialogTitle="Select Unit Type"
                options={[
                  { value: 'Kg', label: 'Kg', description: 'Kilograms' },
                  { value: 'Grams', label: 'Grams', description: 'Grams' },
                  { value: 'Packet', label: 'Packet', description: 'Retail Packets' },
                ]}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#17251D]">Reason *</label>
            <input
              required
              value={adjReason}
              onChange={(e) => setAdjReason(e.target.value)}
              placeholder="e.g., Morning harvest crate or wilted greens"
              className="neu-inset h-10 w-full rounded-xl px-3 text-xs focus:border-[#174D35] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#17251D]">Notes</label>
            <textarea
              rows={2}
              value={adjNotes}
              onChange={(e) => setAdjNotes(e.target.value)}
              className="neu-inset w-full rounded-xl p-2.5 text-xs focus:border-[#174D35] focus:outline-none"
            />
          </div>
          {isOfflineEffective && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 dark:border-amber-800/40 dark:bg-amber-950/30 dark:text-amber-200">
              You&apos;re offline. Stock adjustments cannot be confirmed until connection returns.
              Your entered values are preserved.
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdjustProduct(null)}
              className="rounded-xl border border-[#E6EBE5] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isOfflineEffective}
              className="neu-btn-primary rounded-xl px-4 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              Save Adjustment
            </button>
          </div>
        </form>
      </Modal>

      {/* Inventory Movement History Drawer */}
      <InventoryMovementHistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        history={inventoryHistory}
        products={products}
      />
    </div>
  );
};
