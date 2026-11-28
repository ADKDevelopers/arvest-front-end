import React, { useState } from 'react';
import { Check, IndianRupee } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateMargin, formatINR } from '../../utils/format';
import { PageHeader } from '../../components/ui/Common';
import { Modal } from '../../components/ui/Modal';
import { NumericInput } from '../../components/ui/NumericInput';
import { Product } from '../../types';

export const PricingPage: React.FC = () => {
  const { products, updateProduct } = useApp();
  const [editing, setEditing] = useState<Product | null>(null);
  const [newSelling, setNewSelling] = useState<number | ''>('');
  const [newMrp, setNewMrp] = useState<number | ''>('');

  const openPriceEdit = (p: Product) => {
    setEditing(p);
    setNewSelling(p.sellingPrice);
    setNewMrp(p.mrp);
  };

  const numericSelling = newSelling === '' ? 0 : newSelling;
  const numericMrp = newMrp === '' ? 0 : newMrp;
  const previewMargin = editing ? calculateMargin(editing.purchasePrice, numericSelling) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pricing & Margin Control"
        description="Adjust daily vegetable selling prices against vendor purchase rates with live margin previews."
      />

      <div className="neu-surface overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase">
              <tr>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Vendor Purchase</th>
                <th className="px-4 py-3.5">Selling Price</th>
                <th className="px-4 py-3.5">MRP</th>
                <th className="px-4 py-3.5">Profit / Unit</th>
                <th className="px-4 py-3.5">Margin %</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EBE5]">
              {products.map((p) => {
                const { profit, marginPercent } = calculateMargin(p.purchasePrice, p.sellingPrice);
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
                          <p className="text-[11px] text-[#718078]">{p.unitWeightLabel}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#718078]">
                      {formatINR(p.purchasePrice)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#174D35]">
                      {formatINR(p.sellingPrice)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#718078]">
                      {formatINR(p.mrp)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#2E8B57]">
                      +{formatINR(profit)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#17251D]">
                      {marginPercent}%
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openPriceEdit(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E6EBE5] px-3 py-1.5 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
                      >
                        <IndianRupee className="h-3.5 w-3.5" /> Update Price
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Update Price — ${editing.name}` : ''}
        subtitle={editing ? `Vendor purchase price: ${formatINR(editing.purchasePrice)}` : ''}
        size="sm"
      >
        {editing && previewMargin && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                  New Selling Price (₹)
                </label>
                <NumericInput
                  value={newSelling}
                  onChange={setNewSelling}
                  className="neu-inset h-10 w-full rounded-xl px-3 font-mono text-sm focus:border-[#174D35] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D]">MRP (₹)</label>
                <NumericInput
                  value={newMrp}
                  onChange={setNewMrp}
                  className="neu-inset h-10 w-full rounded-xl px-3 font-mono text-sm focus:border-[#174D35] focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#F7F8F3] p-4 text-xs">
              <p className="font-semibold text-[#17251D]">Price Change Preview</p>
              <div className="mt-2 flex justify-between">
                <span className="text-[#718078]">Projected Profit</span>
                <span className="font-mono font-bold text-[#2E8B57]">
                  {formatINR(previewMargin.profit)} ({previewMargin.marginPercent}%)
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-[#E6EBE5] px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={numericSelling <= 0}
                onClick={() => {
                  updateProduct(editing.id, {
                    sellingPrice: numericSelling,
                    mrp: numericMrp > 0 ? numericMrp : numericSelling,
                  });
                  setEditing(null);
                }}
                className="neu-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                <Check className="h-4 w-4" /> Save Price
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
