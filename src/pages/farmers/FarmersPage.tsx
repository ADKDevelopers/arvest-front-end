import React, { useMemo, useState } from 'react';
import { Calendar, Eye, MapPin, Pencil, Phone, Plus, RotateCcw, Store, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Farmer, ProductUnit, QualityGrade, VendorProductSupply } from '../../types';
import { formatDate, formatINR } from '../../utils/format';
import { PageHeader, SearchInput } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { NumericInput } from '../../components/ui/NumericInput';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';
import { filterVendors, VendorDatePreset } from '../../domain/vendors';

type DatePreset = VendorDatePreset;

const GRADE_BADGE_TONE: Record<QualityGrade, 'green' | 'amber' | 'red'> = {
  'Grade A': 'green',
  'Grade B': 'amber',
  'Grade C': 'red',
};

const EMPTY_SUPPLY_ITEM = (): VendorProductSupply => ({
  id: `SUP-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
  productName: '',
  category: 'Vegetables',
  purchasePrice: 25,
  unit: 'Kg',
  supplyQuantity: 50,
  supplyFrequency: 'Daily',
  qualityGrade: 'Grade A',
});

const EMPTY_VENDOR_FORM = () => ({
  name: '',
  phone: '',
  email: '',
  address: '',
  village: '',
  district: '',
  state: 'Karnataka',
  pincode: '',
  bankAccountMasked: '',
  ifscCode: '',
  farmerIdNumber: '',
});

export const FarmersPage: React.FC = () => {
  const { farmers, products, addFarmer, updateFarmer } = useApp();
  const [search, setSearch] = useState('');
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [confirmToggleVendor, setConfirmToggleVendor] = useState<Farmer | null>(null);
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Farmer | null>(null);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState(EMPTY_VENDOR_FORM);
  const [supplies, setSupplies] = useState<VendorProductSupply[]>([EMPTY_SUPPLY_ITEM()]);

  const selectedVendor = useMemo(
    () => farmers.find((f) => f.id === selectedVendorId) || null,
    [farmers, selectedVendorId]
  );

  const filtered = useMemo(
    () =>
      filterVendors(farmers, {
        search,
        datePreset,
        customFrom,
        customTo,
      }),
    [farmers, search, datePreset, customFrom, customTo]
  );

  const resetFilters = () => {
    setSearch('');
    setDatePreset('all');
    setCustomFrom('');
    setCustomTo('');
  };

  const handleSupplyChange = (
    idx: number,
    patch: Partial<VendorProductSupply>
  ) => {
    setSupplies((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const resetVendorForm = () => {
    setForm(EMPTY_VENDOR_FORM());
    setSupplies([EMPTY_SUPPLY_ITEM()]);
    setFormError('');
  };

  const openAdd = () => {
    setEditingVendor(null);
    resetVendorForm();
    setVendorModalOpen(true);
  };

  const openEdit = (vendor: Farmer) => {
    setEditingVendor(vendor);
    setForm({
      name: vendor.name,
      phone: vendor.phone,
      email: vendor.email || '',
      address: vendor.address || '',
      village: vendor.village || '',
      district: vendor.district || '',
      state: vendor.state || 'Karnataka',
      pincode: vendor.pincode || '',
      bankAccountMasked: vendor.bankAccountMasked || '',
      ifscCode: vendor.ifscCode || '',
      farmerIdNumber: vendor.farmerIdNumber || '',
    });
    setSupplies(
      vendor.suppliedProducts && vendor.suppliedProducts.length > 0
        ? vendor.suppliedProducts.map((s) => ({ ...s }))
        : [EMPTY_SUPPLY_ITEM()]
    );
    setFormError('');
    setVendorModalOpen(true);
  };

  const closeVendorModal = () => {
    setVendorModalOpen(false);
    setEditingVendor(null);
    resetVendorForm();
  };

  const handleSaveVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.district.trim()) {
      setFormError('Vendor Name, Phone, and District are required.');
      return;
    }
    const validSupplies = supplies.filter((s) => s.productName.trim().length > 0);
    if (editingVendor) {
      updateFarmer(editingVendor.id, {
        ...form,
        name: form.name.trim(),
        phone: form.phone.trim(),
        village: form.village.trim() || undefined,
        district: form.district.trim(),
        suppliedProducts: validSupplies,
      });
    } else {
      addFarmer({
        ...form,
        name: form.name.trim(),
        phone: form.phone.trim(),
        village: form.village.trim() || undefined,
        district: form.district.trim(),
        bankAccountMasked: form.bankAccountMasked || 'XXXX XXXX 0000',
        ifscCode: form.ifscCode || 'SBIN0000001',
        farmerIdNumber: form.farmerIdNumber || `KA-VND-${Math.floor(10000 + Math.random() * 90000)}`,
        avatar:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
        status: 'Active',
        suppliedProducts: validSupplies,
      });
    }
    closeVendorModal();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendor Management"
        description="Manage partner vendors, daily vegetable procurement, quality grading, and payouts."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="neu-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4 text-[#B7E66B]" /> Add Vendor
          </button>
        }
      />

      {/* Search & Date Filters */}
      <div className="neu-surface rounded-2xl p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search vendor by name, village, or district..."
            className="w-full lg:flex-1"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <Calendar className="hidden h-4 w-4 shrink-0 text-[#718078] sm:block" />
            <SelectionField
              value={datePreset}
              onChange={(v) => setDatePreset(v as DatePreset)}
              dialogTitle="Filter by Registration Date"
              clearable
              clearValue="all"
              className="w-full sm:w-52"
              options={[
                { value: 'all', label: 'All Registration Dates' },
                { value: 'today', label: 'Today' },
                { value: '7d', label: 'Last 7 Days' },
                { value: '30d', label: 'Last 30 Days' },
                { value: 'month', label: 'This Month' },
                { value: 'custom', label: 'Custom Range' },
              ]}
            />

            {datePreset === 'custom' && (
              <div className="flex w-full items-center gap-1.5 sm:w-auto">
                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="neu-inset h-10 w-full rounded-xl px-2.5 text-xs sm:w-auto"
                />
                <span className="text-xs text-[#718078]">–</span>
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="neu-inset h-10 w-full rounded-xl px-2.5 text-xs sm:w-auto"
                />
              </div>
            )}

            {(search || datePreset !== 'all') && (
              <button
                type="button"
                onClick={resetFilters}
                className="neu-btn-secondary inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-[#718078] hover:text-[#17251D]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Vendors Table */}
      <div className="neu-surface overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase">
              <tr>
                <th className="px-4 py-3.5">ID</th>
                <th className="px-4 py-3.5">Name</th>
                <th className="px-4 py-3.5">Products</th>
                <th className="px-4 py-3.5">Total Supply</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EBE5]">
              {filtered.map((f) => {
                const catalogCount = products.filter((p) => p.farmerId === f.id).length;
                const supplyCount = (f.suppliedProducts?.length || 0) + catalogCount;
                return (
                  <tr key={f.id} className="hover:bg-[#F7F8F3]/60">
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#718078]">
                      {f.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={f.avatar}
                          alt={f.name}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                        <p className="text-xs font-bold text-[#17251D]">{f.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold">
                      {supplyCount} SKUs
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#174D35]">
                      {f.totalSuppliedKg} Kg
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={f.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedVendorId(f.id)}
                          className="inline-flex items-center justify-center rounded-lg border border-[#E6EBE5] p-1.5 text-[#174D35] hover:bg-[#F7F8F3]"
                          aria-label={`View ${f.name}`}
                          title="View Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(f)}
                          className="inline-flex items-center justify-center rounded-lg border border-[#E6EBE5] p-1.5 text-[#718078] hover:bg-[#F7F8F3] hover:text-[#17251D]"
                          aria-label={`Edit ${f.name}`}
                          title="Edit Vendor"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vendor Details Modal */}
      <Modal
        open={Boolean(selectedVendor)}
        onClose={() => setSelectedVendorId(null)}
        title={selectedVendor ? `Vendor Details — ${selectedVendor.name}` : ''}
        subtitle={
          selectedVendor
            ? `${[selectedVendor.village, selectedVendor.district, selectedVendor.state].filter(Boolean).join(', ')} ${
                selectedVendor.pincode ? `(${selectedVendor.pincode})` : ''
              }`
            : ''
        }
        size="lg"
      >
        {selectedVendor && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F7F8F3] p-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedVendor.avatar}
                  alt={selectedVendor.name}
                  className="h-12 w-12 rounded-2xl object-cover"
                />
                <div className="text-xs">
                  <p className="font-bold text-[#17251D]">{selectedVendor.name}</p>
                  <p className="flex items-center gap-1 text-[#718078]">
                    <Phone className="h-3 w-3" /> {selectedVendor.phone} • {selectedVendor.email}
                  </p>
                  <p className="flex items-center gap-1 text-[#718078]">
                    <MapPin className="h-3 w-3" /> {selectedVendor.address} • Joined{' '}
                    {formatDate(selectedVendor.joinedDate)}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white px-3 py-2">
                  <p className="text-[10px] text-[#718078] uppercase">Supplied</p>
                  <p className="font-mono text-xs font-bold">{selectedVendor.totalSuppliedKg} Kg</p>
                </div>
                <div className="rounded-xl bg-white px-3 py-2">
                  <p className="text-[10px] text-[#718078] uppercase">Paid</p>
                  <p className="font-mono text-xs font-bold text-[#2E8B57]">
                    {formatINR(selectedVendor.paidAmount)}
                  </p>
                </div>
                <div className="rounded-xl bg-white px-3 py-2">
                  <p className="text-[10px] text-[#718078] uppercase">Pending</p>
                  <p className="font-mono text-xs font-bold text-[#E7A83E]">
                    {formatINR(selectedVendor.pendingPayout)}
                  </p>
                </div>
              </div>
            </div>

            {/* Catalog & Custom Product Supply Entries */}
            <div>
              <p className="mb-2 text-xs font-bold tracking-wider text-[#718078] uppercase">
                Vendor Product Supply & Quality Grading
              </p>
              <div className="divide-y divide-[#E6EBE5] rounded-xl border border-[#E6EBE5]">
                {products
                  .filter((p) => p.farmerId === selectedVendor.id)
                  .map((p) => (
                    <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-9 w-9 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-semibold text-[#17251D]">{p.name}</p>
                          <p className="text-[#718078]">
                            {p.categoryName} • Stock: {p.stockQuantity} {p.unit}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <StatusBadge status="Grade A" tone="green" />
                        <span className="font-mono font-bold text-[#174D35]">
                          {formatINR(p.purchasePrice)}/{p.unit}
                        </span>
                      </div>
                    </div>
                  ))}
                {selectedVendor.suppliedProducts?.map((sp) => (
                  <div key={sp.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#17251D]">{sp.productName}</p>
                      <p className="text-[#718078]">
                        {sp.category} • {sp.supplyQuantity} {sp.unit} ({sp.supplyFrequency})
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <StatusBadge
                        status={sp.qualityGrade}
                        tone={GRADE_BADGE_TONE[sp.qualityGrade]}
                      />
                      <span className="font-mono font-bold text-[#174D35]">
                        {formatINR(sp.purchasePrice)}/{sp.unit}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E6EBE5] p-3.5 text-xs">
              <p className="font-semibold text-[#17251D]">Payout & Identification Summary</p>
              <p className="mt-1 text-[#718078]">
                Vendor ID: <span className="font-mono">{selectedVendor.farmerIdNumber}</span> •
                Bank A/C: <span className="font-mono">{selectedVendor.bankAccountMasked}</span> (
                {selectedVendor.ifscCode})
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-[#E6EBE5] pt-4">
              <div className="flex items-center gap-2 text-xs text-[#718078]">
                <span>Current Status:</span>
                <StatusBadge status={selectedVendor.status} />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmToggleVendor(selectedVendor)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    selectedVendor.status === 'Active'
                      ? 'border border-rose-200 bg-rose-50 text-[#D94C4C] hover:bg-rose-100'
                      : 'border border-emerald-200 bg-emerald-50 text-[#174D35] hover:bg-emerald-100'
                  }`}
                >
                  {selectedVendor.status === 'Active' ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedVendorId(null)}
                  className="rounded-xl border border-[#E6EBE5] px-4 py-2 text-xs font-semibold text-[#718078] hover:text-[#17251D]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Vendor Modal */}
      <Modal
        open={vendorModalOpen}
        onClose={closeVendorModal}
        title={editingVendor ? `Edit Vendor — ${editingVendor.name}` : 'Add Vendor'}
        subtitle={
          editingVendor
            ? 'Update partner vendor details and product supply grading.'
            : 'Register a partner vendor with personal details and multi-product supply grading.'
        }
        size="lg"
      >
        <form onSubmit={handleSaveVendor} className="space-y-5">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-[#D94C4C]">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Vendor Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="neu-inset h-10 w-full rounded-xl px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Mobile Number *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="neu-inset h-10 w-full rounded-xl px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="neu-inset h-10 w-full rounded-xl px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Village (Optional)</label>
              <input
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
                className="neu-inset h-10 w-full rounded-xl px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">District *</label>
              <input
                required
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="neu-inset h-10 w-full rounded-xl px-3 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">State</label>
                <input
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="neu-inset h-10 w-full rounded-xl px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">PIN Code</label>
                <input
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  placeholder="562101"
                  className="neu-inset h-10 w-full rounded-xl px-3 font-mono text-xs"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="neu-inset h-10 w-full rounded-xl px-3 text-xs"
            />
          </div>

          {/* Multi-Product Supply Entries */}
          <div className="space-y-3 rounded-2xl border border-[#E6EBE5] bg-[#F7F8F3]/60 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#17251D]">Product Supply Details</p>
              <button
                type="button"
                onClick={() => setSupplies((prev) => [...prev, EMPTY_SUPPLY_ITEM()])}
                className="inline-flex items-center gap-1 rounded-lg bg-[#174D35] px-2.5 py-1 text-[11px] font-semibold text-white"
              >
                <Plus className="h-3 w-3" /> Add Product
              </button>
            </div>

            {supplies.map((item, idx) => (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#E6EBE5] bg-white p-3 sm:grid-cols-12"
              >
                <div className="min-w-0 sm:col-span-4">
                  <label className="mb-1 block text-[11px] font-semibold text-[#718078]">
                    Product Name
                  </label>
                  <input
                    value={item.productName}
                    onChange={(e) => handleSupplyChange(idx, { productName: e.target.value })}
                    placeholder="e.g., Nati Tomato"
                    className="h-9 w-full rounded-lg border border-[#E6EBE5] px-2.5 text-xs"
                  />
                </div>
                <div className="min-w-0 sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-[#718078]">
                    Price (₹)
                  </label>
                  <NumericInput
                    value={item.purchasePrice}
                    onChange={(v) =>
                      handleSupplyChange(idx, { purchasePrice: v === '' ? 0 : v })
                    }
                    className="h-9 w-full rounded-lg border border-[#E6EBE5] px-2.5 font-mono text-xs"
                  />
                </div>
                <div className="min-w-0 sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-[#718078]">Unit</label>
                  <SelectionField
                    value={item.unit}
                    onChange={(v) =>
                      handleSupplyChange(idx, { unit: v as ProductUnit })
                    }
                    dialogTitle="Select Supply Unit"
                    className="h-9"
                    options={[
                      { value: 'Kg', label: 'Kg' },
                      { value: 'Gram', label: 'Gram' },
                      { value: 'Packet', label: 'Packet' },
                      { value: 'Bunch', label: 'Bunch' },
                      { value: 'Piece', label: 'Piece' },
                    ]}
                  />
                </div>
                <div className="min-w-0 sm:col-span-1">
                  <label className="mb-1 block text-[11px] font-semibold text-[#718078]">Qty</label>
                  <NumericInput
                    value={item.supplyQuantity}
                    onChange={(v) =>
                      handleSupplyChange(idx, { supplyQuantity: v === '' ? 0 : v })
                    }
                    className="h-9 w-full rounded-lg border border-[#E6EBE5] px-2.5 font-mono text-xs"
                  />
                </div>
                <div className="flex min-w-0 items-end gap-1.5 sm:col-span-3">
                  <div className="min-w-0 flex-1">
                    <label className="mb-1 block text-[11px] font-semibold text-[#718078]">
                      Quality
                    </label>
                    <SelectionField
                      value={item.qualityGrade}
                      onChange={(v) =>
                        handleSupplyChange(idx, { qualityGrade: v as QualityGrade })
                      }
                      dialogTitle="Select Quality Grade"
                      className="h-9"
                      options={[
                        { value: 'Grade A', label: 'Grade A — Premium', badge: 'Premium', badgeTone: 'green' },
                        { value: 'Grade B', label: 'Grade B — Standard', badge: 'Standard', badgeTone: 'amber' },
                        { value: 'Grade C', label: 'Grade C — Lower', badge: 'Lower', badgeTone: 'red' },
                      ]}
                    />
                  </div>
                  {supplies.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setSupplies((prev) => prev.filter((_, i) => i !== idx))}
                      className="mb-0.5 rounded-lg p-2 text-[#D94C4C] hover:bg-rose-50"
                      aria-label="Remove supply entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeVendorModal}
              className="rounded-xl border border-[#E6EBE5] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="neu-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Store className="h-4 w-4 text-[#B7E66B]" /> {editingVendor ? 'Update Vendor' : 'Save Vendor'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmToggleVendor)}
        title={
          confirmToggleVendor?.status === 'Active'
            ? `Deactivate ${confirmToggleVendor.name}?`
            : `Activate ${confirmToggleVendor?.name}?`
        }
        description={
          confirmToggleVendor?.status === 'Active'
            ? 'Deactivating this vendor will mark them as Inactive in procurement and vendor listings.'
            : 'Activating this vendor will restore their Active status for procurement.'
        }
        confirmLabel={confirmToggleVendor?.status === 'Active' ? 'Deactivate' : 'Activate'}
        variant={confirmToggleVendor?.status === 'Active' ? 'danger' : 'primary'}
        onClose={() => setConfirmToggleVendor(null)}
        onConfirm={() => {
          if (!confirmToggleVendor) return;
          updateFarmer(confirmToggleVendor.id, {
            status: confirmToggleVendor.status === 'Active' ? 'Inactive' : 'Active',
          });
          setConfirmToggleVendor(null);
        }}
      />
    </div>
  );
};
