import React, { useState } from 'react';
import { Plus, Sparkles, Tag, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DiscountType } from '../../types';
import { formatDate, formatINR } from '../../utils/format';
import { PageHeader } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { NumericInput } from '../../components/ui/NumericInput';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';

export const OffersPage: React.FC = () => {
  const { offers, addOffer, updateOffer, deleteOffer } = useApp();
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    code: '',
    discountType: 'Percentage' as DiscountType,
    discountValue: 15,
    minOrderAmount: 199,
    maxDiscount: 60,
    startDate: '2026-11-26',
    endDate: '2026-12-15',
    usageLimit: 500,
    isActive: true,
    bannerTagline: 'Fresh farm vegetables delivered with savings',
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.code) return;
    addOffer({
      ...form,
      code: form.code.toUpperCase(),
      applicableCategories: ['Vegetables'],
      applicableProducts: [],
    });
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Offers & Discounts"
        description="Create promo codes, seasonal harvest deals, and preview customer app offer cards."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
          >
            <Plus className="h-4 w-4 text-[#B7E66B]" /> Create Offer
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="neu-surface flex flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#174D35] px-2.5 py-1 font-mono text-xs font-bold text-[#B7E66B]">
                  <Tag className="h-3.5 w-3.5" /> {offer.code}
                </div>
                <StatusBadge status={offer.isActive ? 'Active' : 'Inactive'} />
              </div>

              <h3 className="font-display mt-3 text-base font-bold text-[#17251D]">{offer.name}</h3>
              <p className="mt-1 text-xs text-[#718078]">{offer.bannerTagline}</p>

              <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#F7F8F3] p-3 text-xs">
                <div>
                  <span className="text-[#718078]">Discount</span>
                  <p className="font-mono font-bold text-[#174D35]">
                    {offer.discountType === 'Percentage'
                      ? `${offer.discountValue}% (max ${formatINR(offer.maxDiscount)})`
                      : formatINR(offer.discountValue)}
                  </p>
                </div>
                <div>
                  <span className="text-[#718078]">Min Order</span>
                  <p className="font-mono font-bold text-[#17251D]">
                    {formatINR(offer.minOrderAmount)}
                  </p>
                </div>
                <div>
                  <span className="text-[#718078]">Validity</span>
                  <p className="font-medium text-[#17251D]">{formatDate(offer.endDate)}</p>
                </div>
                <div>
                  <span className="text-[#718078]">Usage</span>
                  <p className="font-mono font-medium text-[#17251D]">
                    {offer.usageCount} / {offer.usageLimit}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#E6EBE5] pt-3">
              <button
                type="button"
                onClick={() => updateOffer(offer.id, { isActive: !offer.isActive })}
                className="text-xs font-semibold text-[#174D35] hover:underline"
              >
                {offer.isActive ? 'Deactivate' : 'Activate'}
              </button>
              <button
                type="button"
                onClick={() => deleteOffer(offer.id)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#D94C4C] hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Offer Modal with Live App Card Preview */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Promo Offer"
        size="lg"
      >
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Offer Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Weekend Farm Harvest"
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Promo Code *</label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="HARVEST25"
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs uppercase"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Discount Type</label>
                <SelectionField
                  value={form.discountType}
                  onChange={(v) => setForm({ ...form, discountType: v as DiscountType })}
                  dialogTitle="Select Discount Type"
                  options={[
                    { value: 'Percentage', label: 'Percentage (%)', description: 'Percent off basket total' },
                    { value: 'Flat Amount', label: 'Flat Amount (₹)', description: 'Fixed rupee discount' },
                  ]}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Discount Value</label>
                <NumericInput
                  value={form.discountValue}
                  onChange={(v) => setForm({ ...form, discountValue: v === '' ? 0 : v })}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Min Order (₹)</label>
                <NumericInput
                  value={form.minOrderAmount}
                  onChange={(v) => setForm({ ...form, minOrderAmount: v === '' ? 0 : v })}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Start Date</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">End Date</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">App Banner Tagline</label>
              <input
                value={form.bannerTagline}
                onChange={(e) => setForm({ ...form, bannerTagline: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs"
              />
            </div>
          </div>

          {/* Customer App Offer Preview */}
          <div className="flex flex-col justify-between rounded-2xl bg-[#F7F8F3] p-5">
            <div>
              <p className="mb-3 text-xs font-bold tracking-wider text-[#718078] uppercase">
                Customer App Preview
              </p>
              <div className="rounded-2xl bg-[#174D35] p-5 text-white shadow-lg">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#B7E66B]">
                  <Sparkles className="h-3.5 w-3.5" /> ARVESTCART EXCLUSIVE
                </div>
                <p className="font-display mt-2 text-2xl font-bold">
                  {form.discountType === 'Percentage'
                    ? `${form.discountValue}% OFF`
                    : `${formatINR(form.discountValue)} OFF`}
                </p>
                <p className="mt-1 text-xs text-white/80">{form.bannerTagline}</p>
                <div className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-[#B7E66B]/60 bg-white/10 px-3 py-2">
                  <span className="font-mono text-xs font-bold text-[#B7E66B]">
                    {form.code || 'CODE'}
                  </span>
                  <span className="text-[11px] text-white/75">
                    Min order {formatINR(form.minOrderAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl border border-[#E6EBE5] bg-white px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white"
              >
                Publish Offer
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
