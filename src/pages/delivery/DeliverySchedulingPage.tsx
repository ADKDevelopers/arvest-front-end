import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Edit2,
  Plus,
  Power,
  ShoppingBag,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmptyState, PageHeader } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';
import { NumericInput } from '../../components/ui/NumericInput';
import { CustomerDeliveryScheduler } from '../../components/delivery/CustomerDeliveryScheduler';
import {
  formatTime12h,
  getSlotsAvailabilityForDate,
  WEEKDAYS,
} from '../../domain/scheduling';
import {
  DeliverySlot,
  DeliverySlotInput,
  DeliverySlotStatus,
  DeliverySlotType,
  Weekday,
} from '../../types';

type SchedulingTab = 'slots' | 'weekly' | 'capacity' | 'fast';

interface SlotFormState {
  name: string;
  startTime: string;
  endTime: string;
  slotType: DeliverySlotType;
  warehouseId: string;
  applicableDays: Weekday[];
  capacity: string;
  cutoffMinutesBefore: string;
  deliveryFee: string;
  minOrderValue: string;
  status: DeliverySlotStatus;
}

export const DeliverySchedulingPage: React.FC = () => {
  const {
    currentUser,
    warehouses,
    deliverySlots,
    slotReservations,
    fastDeliveryConfig,
    addDeliverySlot,
    updateDeliverySlot,
    toggleDeliverySlotStatus,
    copyDayScheduleToDays,
    updateFastDeliveryConfig,
  } = useApp();

  const isAdmin = currentUser?.role === 'admin';
  const [activeTab, setActiveTab] = useState<SchedulingTab>('slots');

  // Filters
  const [warehouseFilter, setWarehouseFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | DeliverySlotStatus>('All');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [weeklyWarehouseId, setWeeklyWarehouseId] = useState(
    () => warehouses[0]?.id || 'WH-001'
  );

  // Copy Day Schedule state
  const [copySourceDay, setCopySourceDay] = useState<Weekday>('Monday');
  const [copyTargetDays, setCopyTargetDays] = useState<Weekday[]>(['Tuesday', 'Wednesday']);

  // Create / Edit Slot Modal
  const [slotModalOpen, setSlotModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<DeliverySlot | null>(null);
  const [slotForm, setSlotForm] = useState<SlotFormState>({
    name: '',
    startTime: '08:00',
    endTime: '10:00',
    slotType: 'Morning',
    warehouseId: warehouses[0]?.id || '',
    applicableDays: [...WEEKDAYS],
    capacity: '20',
    cutoffMinutesBefore: '30',
    deliveryFee: '0',
    minOrderValue: '199',
    status: 'Active',
  });
  const [slotError, setSlotError] = useState<string | null>(null);

  // Fast Delivery Form State
  const [fastForm, setFastForm] = useState(() => ({ ...fastDeliveryConfig }));
  const [fastError, setFastError] = useState<string | null>(null);

  // Customer Checkout Simulator Modal
  const [customerPreviewOpen, setCustomerPreviewOpen] = useState(false);

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  // Dynamic Summary Metrics (zero hardcoded numbers)
  const summary = useMemo(() => {
    const activeSlots = deliverySlots.filter((s) => s.status === 'Active');
    const warehousesWithSchedules = new Set(activeSlots.map((s) => s.warehouseId)).size;

    let todaysAvailable = 0;
    let fullyBooked = 0;
    for (const wh of warehouses) {
      if (wh.status !== 'Active') continue;
      const avail = getSlotsAvailabilityForDate({
        warehouseId: wh.id,
        deliveryDate: todayStr,
        slots: deliverySlots,
        reservations: slotReservations,
        blackoutDates: fastDeliveryConfig.blackoutDates,
      });
      for (const a of avail) {
        if (a.status === 'Available' || a.status === 'Filling Fast') todaysAvailable += 1;
        if (a.status === 'Fully Booked') fullyBooked += 1;
      }
    }

    const fastRemaining = Math.max(
      0,
      fastDeliveryConfig.capacityPerHour - fastDeliveryConfig.bookedThisHour
    );

    return {
      activeCount: activeSlots.length,
      todaysAvailable,
      fullyBooked,
      fastStatus: fastDeliveryConfig.enabled
        ? `${fastRemaining}/${fastDeliveryConfig.capacityPerHour} hr`
        : 'Disabled',
      warehousesWithSchedules,
    };
  }, [deliverySlots, warehouses, todayStr, slotReservations, fastDeliveryConfig]);

  const filteredSlots = useMemo(
    () =>
      deliverySlots.filter((s) => {
        if (warehouseFilter !== 'All' && s.warehouseId !== warehouseFilter) return false;
        if (statusFilter !== 'All' && s.status !== statusFilter) return false;
        return true;
      }),
    [deliverySlots, warehouseFilter, statusFilter]
  );

  const capacityRows = useMemo(() => {
    const targetWarehouses =
      warehouseFilter === 'All'
        ? warehouses
        : warehouses.filter((w) => w.id === warehouseFilter);
    return targetWarehouses.flatMap((wh) =>
      getSlotsAvailabilityForDate({
        warehouseId: wh.id,
        deliveryDate: selectedDate,
        slots: deliverySlots,
        reservations: slotReservations,
        blackoutDates: fastDeliveryConfig.blackoutDates,
        includeDisabled: true,
      }).map((item) => ({ warehouse: wh, ...item }))
    );
  }, [
    warehouseFilter,
    warehouses,
    selectedDate,
    deliverySlots,
    slotReservations,
    fastDeliveryConfig.blackoutDates,
  ]);

  const openCreateSlot = () => {
    setEditingSlot(null);
    setSlotForm({
      name: '',
      startTime: '08:00',
      endTime: '10:00',
      slotType: 'Morning',
      warehouseId: warehouses[0]?.id || '',
      applicableDays: [...WEEKDAYS],
      capacity: '20',
      cutoffMinutesBefore: '30',
      deliveryFee: '0',
      minOrderValue: '199',
      status: 'Active',
    });
    setSlotError(null);
    setSlotModalOpen(true);
  };

  const openEditSlot = (slot: DeliverySlot) => {
    setEditingSlot(slot);
    setSlotForm({
      name: slot.name,
      startTime: slot.startTime,
      endTime: slot.endTime,
      slotType: slot.slotType,
      warehouseId: slot.warehouseId,
      applicableDays: [...slot.applicableDays],
      capacity: String(slot.capacity),
      cutoffMinutesBefore: String(slot.cutoffMinutesBefore),
      deliveryFee: String(slot.deliveryFee),
      minOrderValue: String(slot.minOrderValue),
      status: slot.status,
    });
    setSlotError(null);
    setSlotModalOpen(true);
  };

  const handleSaveSlot = (e: React.FormEvent) => {
    e.preventDefault();
    setSlotError(null);
    const payload: DeliverySlotInput = {
      name: slotForm.name.trim(),
      startTime: slotForm.startTime,
      endTime: slotForm.endTime,
      slotType: slotForm.slotType,
      warehouseId: slotForm.warehouseId,
      applicableDays: slotForm.applicableDays,
      capacity: Number(slotForm.capacity),
      cutoffMinutesBefore: Number(slotForm.cutoffMinutesBefore),
      deliveryFee: Number(slotForm.deliveryFee),
      minOrderValue: Number(slotForm.minOrderValue),
      status: slotForm.status,
    };

    const res = editingSlot
      ? updateDeliverySlot(editingSlot.id, payload)
      : addDeliverySlot(payload);

    if (!res.ok) {
      setSlotError(res.error || 'Invalid slot configuration.');
      return;
    }
    setSlotModalOpen(false);
  };

  const toggleDayInForm = (day: Weekday) => {
    setSlotForm((prev) => ({
      ...prev,
      applicableDays: prev.applicableDays.includes(day)
        ? prev.applicableDays.filter((d) => d !== day)
        : [...prev.applicableDays, day],
    }));
  };

  const toggleSlotDay = (slot: DeliverySlot, day: Weekday) => {
    if (!isAdmin) return;
    const nextDays = slot.applicableDays.includes(day)
      ? slot.applicableDays.filter((d) => d !== day)
      : [...slot.applicableDays, day];
    if (nextDays.length === 0) return;
    updateDeliverySlot(slot.id, { applicableDays: nextDays });
  };

  const handleSaveFastDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    setFastError(null);
    const res = updateFastDeliveryConfig(fastForm);
    if (!res.ok) setFastError(res.error || 'Invalid Fast Delivery settings.');
  };

  const warehouseNameById = (id: string) =>
    warehouses.find((w) => w.id === id)?.warehouseName || id;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Scheduling"
        description="Configure warehouse-specific delivery slots, weekly schedules, capacity limits, and Fast Delivery."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCustomerPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6EBE5] bg-white px-3.5 py-2 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:bg-[#191D1B] dark:text-[#B7E66B]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Test Customer Checkout
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={openCreateSlot}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
              >
                <Plus className="h-4 w-4" />
                Create Slot
              </button>
            )}
          </div>
        }
      />

      {/* Dynamic Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="neu-surface rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#718078]">Active Delivery Slots</p>
            <Clock className="h-4 w-4 text-[#174D35] dark:text-[#B7E66B]" />
          </div>
          <p className="font-display mt-1 text-2xl font-bold text-[#17251D] tabular-nums dark:text-[#ECEFED]">
            {summary.activeCount}
          </p>
        </div>

        <div className="neu-surface rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#718078]">Today's Available Slots</p>
            <CheckCircle2 className="h-4 w-4 text-[#2E8B57]" />
          </div>
          <p className="font-display mt-1 text-2xl font-bold text-[#2E8B57] tabular-nums">
            {summary.todaysAvailable}
          </p>
        </div>

        <div className="neu-surface rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#718078]">Fully Booked Slots</p>
            <Calendar className="h-4 w-4 text-[#D94C4C]" />
          </div>
          <p className="font-display mt-1 text-2xl font-bold text-[#D94C4C] tabular-nums">
            {summary.fullyBooked}
          </p>
        </div>

        <div className="neu-surface rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#718078]">Fast Delivery</p>
            <Zap className="h-4 w-4 text-[#E7A83E]" />
          </div>
          <p className="font-display mt-1 text-2xl font-bold text-[#E7A83E] tabular-nums">
            {summary.fastStatus}
          </p>
        </div>

        <div className="neu-surface col-span-2 rounded-2xl p-4 lg:col-span-1">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#718078]">Scheduled Hubs</p>
            <Building2 className="h-4 w-4 text-[#174D35] dark:text-[#B7E66B]" />
          </div>
          <p className="font-display mt-1 text-2xl font-bold text-[#174D35] tabular-nums dark:text-[#B7E66B]">
            {summary.warehousesWithSchedules}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E6EBE5] pb-3 dark:border-[#2A302D]">
        {[
          { id: 'slots', label: 'Delivery Slot Configuration', icon: SlidersHorizontal },
          { id: 'weekly', label: 'Weekly Schedule', icon: Calendar },
          { id: 'capacity', label: 'Slot Availability / Capacity', icon: CheckCircle2 },
          { id: 'fast', label: 'Fast Delivery Settings', icon: Zap },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as SchedulingTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                active
                  ? 'bg-[#174D35] text-white shadow-sm'
                  : 'border border-[#E6EBE5] bg-white text-[#718078] hover:text-[#17251D] dark:border-[#2A302D] dark:bg-[#191D1B] dark:hover:text-[#ECEFED]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Delivery Slot Configuration */}
      {activeTab === 'slots' && (
        <div className="space-y-4">
          <div className="neu-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <SelectionField
                value={warehouseFilter}
                onChange={setWarehouseFilter}
                dialogTitle="Filter by Warehouse"
                className="h-10 w-56"
                options={[
                  { value: 'All', label: 'All Warehouses' },
                  ...warehouses.map((w) => ({
                    value: w.id,
                    label: `${w.warehouseName} (${w.warehouseCode})`,
                  })),
                ]}
              />
              <SelectionField
                value={statusFilter}
                onChange={(v) => setStatusFilter(v as 'All' | DeliverySlotStatus)}
                dialogTitle="Filter by Slot Status"
                className="h-10 w-36"
                options={[
                  { value: 'All', label: 'All Statuses' },
                  { value: 'Active', label: 'Active' },
                  { value: 'Disabled', label: 'Disabled' },
                ]}
              />
            </div>
            <span className="text-xs font-medium text-[#718078]">
              {filteredSlots.length} configured slot{filteredSlots.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E6EBE5] bg-white dark:border-[#2A302D] dark:bg-[#191D1B]">
            {filteredSlots.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={Clock}
                  title="No delivery slots found"
                  description="Create a delivery slot and assign it to an active warehouse."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase dark:bg-[#202523]">
                    <tr>
                      <th className="px-4 py-3">Slot Name</th>
                      <th className="px-4 py-3">Time Window</th>
                      <th className="px-4 py-3">Warehouse</th>
                      <th className="px-4 py-3">Days</th>
                      <th className="px-4 py-3">Capacity</th>
                      <th className="px-4 py-3">Fee / Min Order</th>
                      <th className="px-4 py-3">Status</th>
                      {isAdmin && <th className="px-4 py-3 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6EBE5] dark:divide-[#2A302D]">
                    {filteredSlots.map((slot) => (
                      <tr key={slot.id} className="hover:bg-[#F7F8F3]/60 dark:hover:bg-[#202523]/60">
                        <td className="px-4 py-3.5 text-xs">
                          <p className="font-bold text-[#17251D] dark:text-[#ECEFED]">
                            {slot.name}
                          </p>
                          <p className="text-[11px] text-[#718078]">
                            {slot.slotType} • Cutoff {slot.cutoffMinutesBefore}m prior
                          </p>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#174D35] dark:text-[#B7E66B]">
                          {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#17251D] dark:text-[#ECEFED]">
                          {warehouseNameById(slot.warehouseId)}
                        </td>
                        <td className="px-4 py-3.5 text-[11px] text-[#718078]">
                          {slot.applicableDays.length === 7
                            ? 'All Days'
                            : slot.applicableDays.map((d) => d.slice(0, 3)).join(', ')}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#17251D] dark:text-[#ECEFED]">
                          {slot.capacity} orders
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#718078]">
                          {slot.deliveryFee === 0 ? 'Free' : `₹${slot.deliveryFee}`} • Min ₹
                          {slot.minOrderValue}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={slot.status} />
                        </td>
                        {isAdmin && (
                          <td className="px-4 py-3.5">
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditSlot(slot)}
                                title="Edit slot"
                                className="rounded-lg border border-[#E6EBE5] p-1.5 hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:hover:bg-[#252B28]"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleDeliverySlotStatus(slot.id)}
                                title={slot.status === 'Active' ? 'Disable slot' : 'Enable slot'}
                                className={`rounded-lg border border-[#E6EBE5] p-1.5 hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:hover:bg-[#252B28] ${
                                  slot.status === 'Active' ? 'text-[#E7A83E]' : 'text-[#2E8B57]'
                                }`}
                              >
                                <Power className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Weekly Schedule Matrix */}
      {activeTab === 'weekly' && (
        <div className="space-y-4">
          <div className="neu-surface flex flex-col gap-3 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <SelectionField
                value={weeklyWarehouseId}
                onChange={setWeeklyWarehouseId}
                dialogTitle="Select Warehouse Schedule"
                className="h-10 w-64"
                options={warehouses.map((w) => ({
                  value: w.id,
                  label: `${w.warehouseName} (${w.warehouseCode})`,
                }))}
              />
            </div>

            {isAdmin && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#718078]">Copy day:</span>
                <SelectionField
                  value={copySourceDay}
                  onChange={(v) => setCopySourceDay(v as Weekday)}
                  dialogTitle="Source Day"
                  className="h-9 w-32"
                  options={WEEKDAYS.map((d) => ({ value: d, label: d }))}
                />
                <span className="text-xs text-[#718078]">→</span>
                <SelectionField
                  multiple
                  value={copyTargetDays}
                  onChange={(vals) => setCopyTargetDays(vals as Weekday[])}
                  dialogTitle="Target Days"
                  className="h-9 w-48"
                  options={WEEKDAYS.filter((d) => d !== copySourceDay).map((d) => ({
                    value: d,
                    label: d,
                  }))}
                />
                <button
                  type="button"
                  onClick={() =>
                    copyDayScheduleToDays(weeklyWarehouseId, copySourceDay, copyTargetDays)
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-3 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
                >
                  <Copy className="h-3.5 w-3.5" /> Apply
                </button>
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E6EBE5] bg-white dark:border-[#2A302D] dark:bg-[#191D1B]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F8F3] font-semibold text-[#718078] uppercase dark:bg-[#202523]">
                  <tr>
                    <th className="px-4 py-3">Slot</th>
                    {WEEKDAYS.map((d) => (
                      <th key={d} className="px-3 py-3 text-center">
                        {d.slice(0, 3)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EBE5] dark:divide-[#2A302D]">
                  {deliverySlots
                    .filter((s) => s.warehouseId === weeklyWarehouseId)
                    .map((slot) => (
                      <tr key={slot.id}>
                        <td className="px-4 py-3">
                          <p className="font-bold text-[#17251D] dark:text-[#ECEFED]">
                            {slot.name}
                          </p>
                          <p className="font-mono text-[11px] text-[#718078]">
                            {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                          </p>
                        </td>
                        {WEEKDAYS.map((day) => {
                          const enabled = slot.applicableDays.includes(day);
                          return (
                            <td key={day} className="px-3 py-3 text-center">
                              <button
                                type="button"
                                disabled={!isAdmin}
                                onClick={() => toggleSlotDay(slot, day)}
                                className={`h-7 w-12 rounded-lg text-[11px] font-bold transition-colors ${
                                  enabled
                                    ? 'bg-[#174D35] text-[#B7E66B]'
                                    : 'border border-[#E6EBE5] bg-[#F7F8F3] text-[#718078] dark:border-[#2A302D] dark:bg-[#141816]'
                                }`}
                              >
                                {enabled ? 'ON' : 'OFF'}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Slot Availability / Capacity */}
      {activeTab === 'capacity' && (
        <div className="space-y-4">
          <div className="neu-surface flex flex-wrap items-center gap-3 rounded-2xl p-4">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#718078]">
                Delivery Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-10 rounded-xl border border-[#E6EBE5] bg-white px-3 text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#718078]">
                Warehouse
              </label>
              <SelectionField
                value={warehouseFilter}
                onChange={setWarehouseFilter}
                dialogTitle="Select Warehouse"
                className="h-10 w-56"
                options={[
                  { value: 'All', label: 'All Warehouses' },
                  ...warehouses.map((w) => ({
                    value: w.id,
                    label: w.warehouseName,
                  })),
                ]}
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E6EBE5] bg-white dark:border-[#2A302D] dark:bg-[#191D1B]">
            {capacityRows.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={Calendar}
                  title="No slots scheduled on this date"
                  description="Choose another date or configure weekday availability in Weekly Schedule."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F8F3] font-semibold text-[#718078] uppercase dark:bg-[#202523]">
                    <tr>
                      <th className="px-4 py-3">Warehouse</th>
                      <th className="px-4 py-3">Slot</th>
                      <th className="px-4 py-3">Window</th>
                      <th className="px-4 py-3">Total Capacity</th>
                      <th className="px-4 py-3">Booked</th>
                      <th className="px-4 py-3">Reserved</th>
                      <th className="px-4 py-3">Remaining</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6EBE5] dark:divide-[#2A302D]">
                    {capacityRows.map((row) => (
                      <tr key={`${row.warehouse.id}-${row.slot.id}`}>
                        <td className="px-4 py-3 font-semibold text-[#17251D] dark:text-[#ECEFED]">
                          {row.warehouse.warehouseName}
                        </td>
                        <td className="px-4 py-3 font-medium">{row.slot.name}</td>
                        <td className="px-4 py-3 font-mono text-[#718078]">
                          {formatTime12h(row.slot.startTime)} – {formatTime12h(row.slot.endTime)}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold">{row.slot.capacity}</td>
                        <td className="px-4 py-3 font-mono">{row.bookedCount}</td>
                        <td className="px-4 py-3 font-mono">{row.reservedCount}</td>
                        <td className="px-4 py-3 font-mono font-bold text-[#174D35] dark:text-[#B7E66B]">
                          {row.remainingCapacity}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={row.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Fast Delivery Settings */}
      {activeTab === 'fast' && (
        <form
          onSubmit={handleSaveFastDelivery}
          className="neu-surface space-y-5 rounded-2xl p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6EBE5] pb-4 dark:border-[#2A302D]">
            <div>
              <h2 className="font-display text-base font-bold text-[#17251D] dark:text-[#ECEFED]">
                Fast Delivery Configuration
              </h2>
              <p className="text-xs text-[#718078]">
                Separate express delivery rules, capacity, distance limits, and operating hours.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6EBE5] px-3.5 py-2 text-xs font-semibold dark:border-[#2A302D]">
              <input
                type="checkbox"
                checked={fastForm.enabled}
                disabled={!isAdmin}
                onChange={(e) => setFastForm({ ...fastForm, enabled: e.target.checked })}
                className="accent-[#174D35]"
              />
              Fast Delivery Enabled
            </label>
          </div>

          {fastError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-[#D94C4C]">
              {fastError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">Min Estimate (mins)</label>
              <NumericInput
                value={fastForm.estimatedMinMins}
                onChange={(v) =>
                  setFastForm({ ...fastForm, estimatedMinMins: v === '' ? 0 : v })
                }
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Max Estimate (mins)</label>
              <NumericInput
                value={fastForm.estimatedMaxMins}
                onChange={(v) =>
                  setFastForm({ ...fastForm, estimatedMaxMins: v === '' ? 0 : v })
                }
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Hourly Capacity (orders)</label>
              <NumericInput
                value={fastForm.capacityPerHour}
                onChange={(v) =>
                  setFastForm({ ...fastForm, capacityPerHour: v === '' ? 0 : v })
                }
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Fast Delivery Fee (₹)</label>
              <NumericInput
                value={fastForm.deliveryFee}
                onChange={(v) => setFastForm({ ...fastForm, deliveryFee: v === '' ? 0 : v })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Min Order Value (₹)</label>
              <NumericInput
                value={fastForm.minOrderValue}
                onChange={(v) => setFastForm({ ...fastForm, minOrderValue: v === '' ? 0 : v })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Max Distance (km)</label>
              <NumericInput
                value={fastForm.maxDistanceKm}
                onChange={(v) => setFastForm({ ...fastForm, maxDistanceKm: v === '' ? 0 : v })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Operating Start</label>
              <input
                type="time"
                value={fastForm.operatingStartTime}
                onChange={(e) => setFastForm({ ...fastForm, operatingStartTime: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Operating End / Cutoff</label>
              <div className="flex gap-2">
                <input
                  type="time"
                  value={fastForm.operatingEndTime}
                  onChange={(e) => setFastForm({ ...fastForm, operatingEndTime: e.target.value })}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-2 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
                />
                <input
                  type="time"
                  value={fastForm.cutoffTime}
                  onChange={(e) => setFastForm({ ...fastForm, cutoffTime: e.target.value })}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-2 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">Eligible Warehouses</label>
            <SelectionField
              multiple
              value={fastForm.warehouseIds}
              onChange={(vals) => setFastForm({ ...fastForm, warehouseIds: vals })}
              dialogTitle="Select Warehouses for Fast Delivery"
              options={warehouses.map((w) => ({
                value: w.id,
                label: `${w.warehouseName} (${w.city})`,
                badge: w.status,
              }))}
            />
          </div>

          {isAdmin && (
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-[#174D35] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#123D2A]"
              >
                Save Fast Delivery Settings
              </button>
            </div>
          )}
        </form>
      )}

      {/* Create / Edit Slot Modal */}
      <Modal
        open={slotModalOpen}
        onClose={() => setSlotModalOpen(false)}
        title={editingSlot ? `Edit Slot — ${editingSlot.name}` : 'Create Delivery Slot'}
        subtitle="Configure warehouse assignment, time window, capacity, and cutoff rules."
        size="lg"
      >
        <form onSubmit={handleSaveSlot} className="space-y-4">
          {slotError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-[#D94C4C]">
              {slotError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Slot Name *</label>
              <input
                value={slotForm.name}
                onChange={(e) => setSlotForm({ ...slotForm, name: e.target.value })}
                placeholder="e.g., Morning Delivery"
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Assigned Warehouse *</label>
              <SelectionField
                value={slotForm.warehouseId}
                onChange={(v) => setSlotForm({ ...slotForm, warehouseId: v })}
                dialogTitle="Assign Warehouse"
                options={warehouses.map((w) => ({
                  value: w.id,
                  label: `${w.warehouseName} (${w.warehouseCode})`,
                }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">Start Time *</label>
              <input
                type="time"
                value={slotForm.startTime}
                onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">End Time *</label>
              <input
                type="time"
                value={slotForm.endTime}
                onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Slot Type</label>
              <SelectionField
                value={slotForm.slotType}
                onChange={(v) => setSlotForm({ ...slotForm, slotType: v as DeliverySlotType })}
                dialogTitle="Slot Type"
                options={[
                  { value: 'Morning', label: 'Morning' },
                  { value: 'Afternoon', label: 'Afternoon' },
                  { value: 'Evening', label: 'Evening' },
                  { value: 'Night', label: 'Night' },
                  { value: 'Custom', label: 'Custom' },
                ]}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Capacity *</label>
              <NumericInput
                value={slotForm.capacity === '' ? '' : Number(slotForm.capacity)}
                onChange={(v) => setSlotForm({ ...slotForm, capacity: v === '' ? '' : String(v) })}
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Cutoff (mins before)</label>
              <NumericInput
                value={
                  slotForm.cutoffMinutesBefore === '' ? '' : Number(slotForm.cutoffMinutesBefore)
                }
                onChange={(v) =>
                  setSlotForm({
                    ...slotForm,
                    cutoffMinutesBefore: v === '' ? '' : String(v),
                  })
                }
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Delivery Fee (₹)</label>
              <NumericInput
                value={slotForm.deliveryFee === '' ? '' : Number(slotForm.deliveryFee)}
                onChange={(v) =>
                  setSlotForm({ ...slotForm, deliveryFee: v === '' ? '' : String(v) })
                }
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Min Order Value (₹)</label>
              <NumericInput
                value={slotForm.minOrderValue === '' ? '' : Number(slotForm.minOrderValue)}
                onChange={(v) =>
                  setSlotForm({ ...slotForm, minOrderValue: v === '' ? '' : String(v) })
                }
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">Applicable Days *</label>
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAYS.map((day) => {
                const active = slotForm.applicableDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDayInForm(day)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? 'bg-[#174D35] text-[#B7E66B]'
                        : 'border border-[#E6EBE5] text-[#718078] dark:border-[#2A302D]'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setSlotModalOpen(false)}
              className="rounded-xl border border-[#E6EBE5] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#174D35] px-5 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
            >
              {editingSlot ? 'Save Changes' : 'Create Slot'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Customer Checkout & Slot Reservation Simulator Modal */}
      <Modal
        open={customerPreviewOpen}
        onClose={() => setCustomerPreviewOpen(false)}
        title="Customer Checkout — Delivery Scheduling Preview"
        subtitle="Simulates address serviceability, dynamic slot availability, Fast Delivery eligibility, and atomic slot reservation."
        size="lg"
      >
        <CustomerDeliveryScheduler />
      </Modal>
    </div>
  );
};
