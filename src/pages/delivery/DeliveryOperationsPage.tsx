import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Edit2,
  Eye,
  MapPin,
  Navigation,
  Plus,
  Power,
  Radar,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmptyState, PageHeader, SearchInput } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';
import { WarehouseMapPicker } from '../../components/delivery/WarehouseMapPicker';
import { NumericInput } from '../../components/ui/NumericInput';
import { formatDate } from '../../utils/format';
import { RadiusUnit, Warehouse, WarehouseInput, WarehouseStatus } from '../../types';
import {
  findOverlappingWarehouses,
  normalizeRadiusToKm,
  validateCoordinates,
  validateRadiusInput,
  WAREHOUSE_CONFIG,
} from '../../domain/warehouses';

interface WarehouseFormState {
  clientId: string;
  warehouseName: string;
  warehouseCode: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  latitude: string;
  longitude: string;
  radiusValue: string;
  radiusUnit: RadiusUnit;
  status: WarehouseStatus;
  contactPerson: string;
  contactNumber: string;
  email: string;
  description: string;
}

const EMPTY_WAREHOUSE_FORM = (defaultClientId = 'CLI-001'): WarehouseFormState => ({
  clientId: defaultClientId,
  warehouseName: '',
  warehouseCode: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  latitude: '12.9716',
  longitude: '77.5946',
  radiusValue: '10',
  radiusUnit: 'km',
  status: 'Active',
  contactPerson: '',
  contactNumber: '',
  email: '',
  description: '',
});

export const DeliveryOperationsPage: React.FC = () => {
  const {
    currentUser,
    clients,
    orders,
    deliveryPartners,
    warehouses,
    assignDeliveryPartner,
    addWarehouse,
    updateWarehouse,
    toggleWarehouseStatus,
    updateWarehouseRadius,
    deleteWarehouse,
    checkServiceability,
  } = useApp();

  const canManageWarehouses = currentUser?.role === 'super_admin';

  // Existing active deliveries & dispatch state (preserved)
  const [assignOrderId, setAssignOrderId] = useState<string | null>(null);
  const activeDeliveries = orders.filter((o) =>
    ['Assigned', 'Picked Up', 'Out for Delivery'].includes(o.orderStatus)
  );
  const approvedPartners = deliveryPartners.filter((p) => p.approvalStatus === 'Approved');

  // Warehouse search & filtering
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | WarehouseStatus>('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [clientFilter, setClientFilter] = useState('All');

  // Add / Edit Warehouse modal
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null);
  const [form, setForm] = useState<WarehouseFormState>(EMPTY_WAREHOUSE_FORM());
  const [formError, setFormError] = useState<string | null>(null);

  // Manage Radius modal
  const [radiusTarget, setRadiusTarget] = useState<Warehouse | null>(null);
  const [radiusInput, setRadiusInput] = useState('10');
  const [radiusUnit, setRadiusUnit] = useState<RadiusUnit>('km');
  const [radiusError, setRadiusError] = useState<string | null>(null);

  // View Details + Serviceability Tester modal
  const [inspectTarget, setInspectTarget] = useState<Warehouse | null>(null);
  const [testLat, setTestLat] = useState('12.9352');
  const [testLng, setTestLng] = useState('77.6245');

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Warehouse | null>(null);

  const cities = useMemo(
    () => Array.from(new Set(warehouses.map((w) => w.city).filter(Boolean))).sort(),
    [warehouses]
  );

  const overview = useMemo(() => {
    const total = warehouses.length;
    const active = warehouses.filter((w) => w.status === 'Active').length;
    const inactive = total - active;
    const serviceableAreas = warehouses.filter(
      (w) => w.status === 'Active' && w.deliveryRadiusKm > 0
    ).length;
    return { total, active, inactive, serviceableAreas };
  }, [warehouses]);

  const filteredWarehouses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return warehouses.filter((w) => {
      if (statusFilter !== 'All' && w.status !== statusFilter) return false;
      if (cityFilter !== 'All' && w.city !== cityFilter) return false;
      if (clientFilter !== 'All' && (w.clientId || 'CLI-001') !== clientFilter) return false;
      if (!q) return true;
      return (
        w.warehouseName.toLowerCase().includes(q) ||
        w.warehouseCode.toLowerCase().includes(q) ||
        w.city.toLowerCase().includes(q) ||
        w.address.toLowerCase().includes(q) ||
        w.postalCode.toLowerCase().includes(q)
      );
    });
  }, [warehouses, search, statusFilter, cityFilter]);

  const openAddModal = () => {
    setEditingWarehouse(null);
    setForm(EMPTY_WAREHOUSE_FORM(clients[0]?.id || 'CLI-001'));
    setFormError(null);
    setFormModalOpen(true);
  };

  const openEditModal = (wh: Warehouse) => {
    setEditingWarehouse(wh);
    setForm({
      clientId: wh.clientId || clients[0]?.id || 'CLI-001',
      warehouseName: wh.warehouseName,
      warehouseCode: wh.warehouseCode,
      address: wh.address,
      city: wh.city,
      state: wh.state,
      postalCode: wh.postalCode,
      country: wh.country,
      latitude: String(wh.latitude),
      longitude: String(wh.longitude),
      radiusValue: String(wh.deliveryRadiusKm),
      radiusUnit: 'km',
      status: wh.status,
      contactPerson: wh.contactPerson || '',
      contactNumber: wh.contactNumber || '',
      email: wh.email || '',
      description: wh.description || '',
    });
    setFormError(null);
    setFormModalOpen(true);
  };

  const openRadiusModal = (wh: Warehouse) => {
    setRadiusTarget(wh);
    setRadiusInput(String(wh.deliveryRadiusKm));
    setRadiusUnit('km');
    setRadiusError(null);
  };

  const openInspectModal = (wh: Warehouse) => {
    setInspectTarget(wh);
    setTestLat(String(wh.latitude));
    setTestLng(String(wh.longitude));
  };

  const handleSaveWarehouse = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (
      !form.warehouseName.trim() ||
      !form.warehouseCode.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.postalCode.trim() ||
      !form.country.trim()
    ) {
      setFormError('Please fill in all required warehouse and address fields.');
      return;
    }

    const lat = Number(form.latitude);
    const lng = Number(form.longitude);
    const coordErr = validateCoordinates(lat, lng);
    if (coordErr) {
      setFormError(coordErr);
      return;
    }

    const radiusValidation = validateRadiusInput(Number(form.radiusValue), form.radiusUnit);
    if (!radiusValidation.valid) {
      setFormError(radiusValidation.error || 'Invalid delivery radius.');
      return;
    }
    const radiusKm = radiusValidation.radiusKm;

    const payload: WarehouseInput = {
      clientId: form.clientId,
      warehouseName: form.warehouseName.trim(),
      warehouseCode: form.warehouseCode.trim().toUpperCase(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      postalCode: form.postalCode.trim(),
      country: form.country.trim(),
      latitude: lat,
      longitude: lng,
      deliveryRadiusKm: radiusKm,
      status: form.status,
      contactPerson: form.contactPerson.trim() || undefined,
      contactNumber: form.contactNumber.trim() || undefined,
      email: form.email.trim() || undefined,
      description: form.description.trim() || undefined,
    };

    const res = editingWarehouse
      ? updateWarehouse(editingWarehouse.id, payload)
      : addWarehouse(payload);

    if (!res.ok) {
      setFormError(res.error || 'Could not save warehouse.');
      return;
    }
    setFormModalOpen(false);
  };

  const handleSaveRadius = (e: React.FormEvent) => {
    e.preventDefault();
    if (!radiusTarget) return;
    setRadiusError(null);
    const radiusValidation = validateRadiusInput(Number(radiusInput), radiusUnit);
    if (!radiusValidation.valid) {
      setRadiusError(radiusValidation.error || 'Invalid delivery radius.');
      return;
    }
    const res = updateWarehouseRadius(radiusTarget.id, radiusValidation.radiusKm);
    if (!res.ok) {
      setRadiusError(res.error || 'Could not update radius.');
      return;
    }
    setRadiusTarget(null);
  };

  const parsedFormLat = Number(form.latitude);
  const parsedFormLng = Number(form.longitude);
  const formCoordError =
    form.latitude.trim() !== '' && form.longitude.trim() !== ''
      ? validateCoordinates(parsedFormLat, parsedFormLng)
      : 'Enter valid latitude and longitude coordinates.';
  const formRadiusValidation = validateRadiusInput(Number(form.radiusValue), form.radiusUnit);
  const parsedFormRadiusKm = formRadiusValidation.valid ? formRadiusValidation.radiusKm : 1;

  const parsedRadiusPreviewKm = normalizeRadiusToKm(Number(radiusInput), radiusUnit);

  const serviceabilityTestResult = useMemo(() => {
    const lat = Number(testLat);
    const lng = Number(testLng);
    return checkServiceability(lat, lng);
  }, [checkServiceability, testLat, testLng]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Warehouse & Service Area Management"
        description="Manage warehouse locations, delivery coverage, and customer serviceability."
        actions={
          canManageWarehouses && (
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 rounded-xl bg-[#174D35] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#123D2A]"
            >
              <Plus className="h-4 w-4" />
              Add Warehouse
            </button>
          )
        }
      />

      {/* Warehouse Overview Summary Cards (100% dynamic from state) */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="neu-surface rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#718078]">Total Warehouses</p>
            <Building2 className="h-4 w-4 text-[#174D35] dark:text-[#B7E66B]" />
          </div>
          <p className="font-display mt-1 text-2xl font-bold text-[#17251D] tabular-nums dark:text-[#ECEFED]">
            {overview.total}
          </p>
        </div>

        <div className="neu-surface rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#718078]">Active Warehouses</p>
            <CheckCircle2 className="h-4 w-4 text-[#2E8B57]" />
          </div>
          <p className="font-display mt-1 text-2xl font-bold text-[#2E8B57] tabular-nums">
            {overview.active}
          </p>
        </div>

        <div className="neu-surface rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#718078]">Inactive Warehouses</p>
            <XCircle className="h-4 w-4 text-[#E7A83E]" />
          </div>
          <p className="font-display mt-1 text-2xl font-bold text-[#E7A83E] tabular-nums">
            {overview.inactive}
          </p>
        </div>

        <div className="neu-surface rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#718078]">Total Serviceable Areas</p>
            <Radar className="h-4 w-4 text-[#174D35] dark:text-[#B7E66B]" />
          </div>
          <p className="font-display mt-1 text-2xl font-bold text-[#174D35] tabular-nums dark:text-[#B7E66B]">
            {overview.serviceableAreas}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="neu-surface flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search warehouse name, code, city, or PIN..."
          className="w-full sm:max-w-sm"
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <SelectionField
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as 'All' | WarehouseStatus)}
            dialogTitle="Filter by Status"
            className="h-10 w-36"
            options={[
              { value: 'All', label: 'All Statuses' },
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' },
            ]}
          />
          <SelectionField
            value={cityFilter}
            onChange={(v) => setCityFilter(v)}
            dialogTitle="Filter by City"
            className="h-10 w-40"
            options={[
              { value: 'All', label: 'All Cities' },
              ...cities.map((c) => ({ value: c, label: c })),
            ]}
          />
          {canManageWarehouses && (
            <SelectionField
              value={clientFilter}
              onChange={(v) => setClientFilter(v)}
              dialogTitle="Filter by Client"
              className="h-10 w-48"
              options={[
                { value: 'All', label: 'All Clients' },
                ...clients.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
          )}
        </div>
      </div>

      {/* Warehouse List Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E6EBE5] bg-white dark:border-[#2A302D] dark:bg-[#191D1B]">
        <div className="flex items-center justify-between border-b border-[#E6EBE5] px-5 py-4 dark:border-[#2A302D]">
          <div>
            <h2 className="font-display text-base font-bold text-[#17251D] dark:text-[#ECEFED]">
              Warehouses & Coverage Zones
            </h2>
            <p className="text-xs text-[#718078]">
              Configure geographic locations, dynamic delivery radii, and active service status
            </p>
          </div>
          <span className="rounded-full bg-[#F7F8F3] px-3 py-1 text-xs font-semibold text-[#174D35] dark:bg-[#252B28] dark:text-[#B7E66B]">
            {filteredWarehouses.length} shown
          </span>
        </div>

        {filteredWarehouses.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={Building2}
              title={warehouses.length === 0 ? 'No warehouses configured yet.' : 'No matching warehouses'}
              description={
                warehouses.length === 0
                  ? 'Add your first warehouse with location coordinates and a delivery radius to enable customer serviceability.'
                  : 'Try adjusting your search or city/status filters.'
              }
              action={
                warehouses.length === 0 && canManageWarehouses ? (
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
                  >
                    <Plus className="h-4 w-4" /> Add Warehouse
                  </button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase dark:bg-[#202523]">
                <tr>
                  <th className="px-4 py-3">Warehouse</th>
                  {canManageWarehouses && <th className="px-4 py-3">Assigned Client</th>}
                  <th className="px-4 py-3">Address & City</th>
                  <th className="px-4 py-3">Coordinates</th>
                  <th className="px-4 py-3">Delivery Radius</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EBE5] dark:divide-[#2A302D]">
                {filteredWarehouses.map((wh) => {
                  const overlaps = findOverlappingWarehouses(wh, warehouses);
                  return (
                    <tr
                      key={wh.id}
                      className="transition-colors hover:bg-[#F7F8F3]/60 dark:hover:bg-[#202523]/70"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#17251D] dark:text-[#ECEFED]">
                          {wh.warehouseName}
                        </p>
                        <p className="font-mono text-[11px] font-semibold text-[#174D35] dark:text-[#B7E66B]">
                          {wh.warehouseCode}
                        </p>
                      </td>
                      {canManageWarehouses && (
                        <td className="px-4 py-3.5 text-xs font-medium text-[#174D35] dark:text-[#B7E66B]">
                          {clients.find((c) => c.id === (wh.clientId || 'CLI-001'))?.name ||
                            wh.clientId ||
                            'Unassigned'}
                        </td>
                      )}
                      <td className="max-w-xs px-4 py-3.5 text-xs">
                        <p className="truncate font-medium text-[#17251D] dark:text-[#ECEFED]">
                          {wh.address}
                        </p>
                        <p className="text-[#718078]">
                          {wh.city}, {wh.state} • {wh.postalCode}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#718078] tabular-nums">
                        {wh.latitude.toFixed(4)}, {wh.longitude.toFixed(4)}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-mono font-bold text-[#174D35] dark:bg-emerald-950/50 dark:text-[#B7E66B]">
                          <Compass className="h-3.5 w-3.5" />
                          {wh.deliveryRadiusKm} km
                        </span>
                        {overlaps.length > 0 && wh.status === 'Active' && (
                          <p className="mt-1 text-[10px] text-[#E7A83E]">
                            Overlaps {overlaps.length} hub{overlaps.length > 1 ? 's' : ''}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={wh.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#718078]">
                        {formatDate(wh.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openInspectModal(wh)}
                            title="View service area & test address"
                            className="rounded-lg border border-[#E6EBE5] p-1.5 text-[#174D35] hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:text-[#B7E66B] dark:hover:bg-[#252B28]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          {canManageWarehouses && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(wh)}
                                title="Edit warehouse"
                                className="rounded-lg border border-[#E6EBE5] p-1.5 text-[#17251D] hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:text-[#ECEFED] dark:hover:bg-[#252B28]"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openRadiusModal(wh)}
                                title="Manage service radius"
                                className="rounded-lg border border-[#E6EBE5] p-1.5 text-[#2E8B57] hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:hover:bg-[#252B28]"
                              >
                                <Radar className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleWarehouseStatus(wh.id)}
                                title={wh.status === 'Active' ? 'Deactivate' : 'Activate'}
                                className={`rounded-lg border border-[#E6EBE5] p-1.5 hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:hover:bg-[#252B28] ${
                                  wh.status === 'Active' ? 'text-[#E7A83E]' : 'text-[#2E8B57]'
                                }`}
                              >
                                <Power className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(wh)}
                                title="Delete warehouse"
                                className="rounded-lg border border-[#E6EBE5] p-1.5 text-[#D94C4C] hover:bg-rose-50 dark:border-[#2A302D] dark:hover:bg-rose-950/30"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Active Deliveries in Progress Table (hidden in Super Admin Warehouse & Radius view) */}
      {!canManageWarehouses && (
        <div className="overflow-hidden rounded-2xl border border-[#E6EBE5] bg-white dark:border-[#2A302D] dark:bg-[#191D1B]">
          <div className="border-b border-[#E6EBE5] px-5 py-4 dark:border-[#2A302D]">
            <h2 className="font-display text-base font-bold text-[#17251D] dark:text-[#ECEFED]">
              Active Deliveries in Progress
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase dark:bg-[#202523]">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Delivery Partner</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assigned At</th>
                  <th className="px-4 py-3">ETA</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EBE5] dark:divide-[#2A302D]">
                {activeDeliveries.map((o) => (
                  <tr key={o.id} className="hover:bg-[#F7F8F3]/60 dark:hover:bg-[#202523]/60">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#174D35] dark:text-[#B7E66B]">
                      {o.id}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-[#17251D] dark:text-[#ECEFED]">
                        {o.customerName}
                      </p>
                      <p className="text-[#718078]">{o.locationArea}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#17251D] dark:text-[#ECEFED]">
                      {o.deliveryPartnerName}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.orderStatus} />
                    </td>
                    <td className="px-4 py-3 text-xs text-[#718078]">{o.assignedAt || '—'}</td>
                    <td className="px-4 py-3 text-xs">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#2E8B57]">
                        <Clock className="h-3.5 w-3.5" /> {o.estimatedDeliveryTime || '30 mins'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setAssignOrderId(o.id)}
                        className="rounded-lg border border-[#E6EBE5] px-2.5 py-1 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:text-[#B7E66B]"
                      >
                        Reassign
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Warehouse Modal */}
      <Modal
        open={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingWarehouse ? `Edit ${editingWarehouse.warehouseName}` : 'Add New Warehouse'}
        subtitle="Enter latitude, longitude, and delivery radius in KM or Meters to calculate and preview the service area."
        size="xl"
      >
        <form onSubmit={handleSaveWarehouse} className="space-y-5">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-[#D94C4C]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                Assigned Client / Admin *
              </label>
              <SelectionField
                value={form.clientId}
                onChange={(v) => setForm({ ...form, clientId: v })}
                dialogTitle="Assign Client"
                options={clients.map((c) => ({ value: c.id, label: c.name }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                Warehouse Name *
              </label>
              <input
                value={form.warehouseName}
                onChange={(e) => setForm({ ...form, warehouseName: e.target.value })}
                placeholder="e.g., Indiranagar Cold Hub"
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                Warehouse Code *
              </label>
              <input
                value={form.warehouseCode}
                onChange={(e) => setForm({ ...form, warehouseCode: e.target.value.toUpperCase() })}
                placeholder="e.g., BLR-IND-03"
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs uppercase dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                Status *
              </label>
              <SelectionField
                value={form.status}
                onChange={(v) => setForm({ ...form, status: v as WarehouseStatus })}
                dialogTitle="Warehouse Status"
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                Address *
              </label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Street, building, area..."
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                City *
              </label>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="City"
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                State *
              </label>
              <input
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="State"
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                Postal Code *
              </label>
              <input
                value={form.postalCode}
                onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                placeholder="560034"
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                Country *
              </label>
              <input
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                placeholder="India"
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
          </div>

          {/* Location Picker (Google Maps / Manual Coordinates) + Radius */}
          <div className="space-y-3 rounded-2xl border border-[#E6EBE5] bg-[#F7F8F3]/60 p-4 dark:border-[#2A302D] dark:bg-[#141816]">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                  Latitude *
                </label>
                <input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] bg-white px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#191D1B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                  Longitude *
                </label>
                <input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] bg-white px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#191D1B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                  Delivery Radius *
                </label>
                <NumericInput
                  value={form.radiusValue === '' ? '' : Number(form.radiusValue)}
                  onChange={(v) => setForm({ ...form, radiusValue: v === '' ? '' : String(v) })}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] bg-white px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#191D1B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                  Unit
                </label>
                <SelectionField
                  value={form.radiusUnit}
                  onChange={(v) => {
                    const nextUnit = v as RadiusUnit;
                    setForm((prev) => {
                      if (prev.radiusUnit === nextUnit) return prev;
                      const numeric = Number(prev.radiusValue);
                      if (!Number.isFinite(numeric) || numeric <= 0) {
                        return { ...prev, radiusUnit: nextUnit };
                      }
                      const converted =
                        nextUnit === 'm'
                          ? String(Math.round(numeric * 1000))
                          : String(Math.round((numeric / 1000) * 1000) / 1000);
                      return { ...prev, radiusUnit: nextUnit, radiusValue: converted };
                    });
                  }}
                  dialogTitle="Radius Unit"
                  options={[
                    { value: 'km', label: 'Kilometers (km)' },
                    { value: 'm', label: 'Meters (m)' },
                  ]}
                />
              </div>
            </div>

            {formCoordError || !formRadiusValidation.valid ? (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-[#D94C4C]">
                {formCoordError || formRadiusValidation.error}
              </p>
            ) : (
              <p className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 text-[11px] font-medium text-[#174D35]">
                Calculated coverage:{' '}
                <strong className="font-mono">
                  {formRadiusValidation.radiusKm.toFixed(2)} km (
                  {formRadiusValidation.radiusMeters.toLocaleString()} m)
                </strong>{' '}
                centered at{' '}
                <span className="font-mono">
                  {parsedFormLat.toFixed(4)}, {parsedFormLng.toFixed(4)}
                </span>
              </p>
            )}

          </div>

          {/* Optional Contact & Notes */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#718078]">
                Contact Person
              </label>
              <input
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                placeholder="Hub manager name"
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#718078]">
                Contact Number
              </label>
              <input
                value={form.contactNumber}
                onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                placeholder="+91 98..."
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#718078]">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="hub@arvestcart.in"
                className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 text-xs dark:border-[#2A302D] dark:bg-[#141816]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setFormModalOpen(false)}
              className="rounded-xl border border-[#E6EBE5] px-4 py-2 text-xs font-semibold text-[#17251D] dark:border-[#2A302D] dark:text-[#ECEFED]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#174D35] px-5 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
            >
              {editingWarehouse ? 'Save Warehouse' : 'Create Warehouse'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Manage Service Radius Modal */}
      <Modal
        open={Boolean(radiusTarget)}
        onClose={() => setRadiusTarget(null)}
        title={radiusTarget ? `Service Radius — ${radiusTarget.warehouseName}` : 'Manage Radius'}
        subtitle={`Configured range: ${WAREHOUSE_CONFIG.minRadiusKm} km – ${WAREHOUSE_CONFIG.maxRadiusKm} km`}
        size="lg"
      >
        {radiusTarget && (
          <form onSubmit={handleSaveRadius} className="space-y-4">
            {radiusError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-[#D94C4C]">
                {radiusError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                  Current Configured Radius
                </label>
                <div className="flex h-10 items-center rounded-xl border border-[#E6EBE5] bg-[#F7F8F3] px-3 font-mono text-xs font-bold text-[#174D35] dark:border-[#2A302D] dark:bg-[#141816] dark:text-[#B7E66B]">
                  {radiusTarget.deliveryRadiusKm} km
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                  New Radius *
                </label>
                <NumericInput
                  value={radiusInput === '' ? '' : Number(radiusInput)}
                  onChange={(v) => setRadiusInput(v === '' ? '' : String(v))}
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
                  Unit
                </label>
                <SelectionField
                  value={radiusUnit}
                  onChange={(v) => setRadiusUnit(v as RadiusUnit)}
                  dialogTitle="Radius Unit"
                  options={[
                    { value: 'km', label: 'Kilometers (km)' },
                    { value: 'm', label: 'Meters (m)' },
                  ]}
                />
              </div>
            </div>

            <WarehouseMapPicker
              latitude={radiusTarget.latitude}
              longitude={radiusTarget.longitude}
              radiusKm={Number.isFinite(parsedRadiusPreviewKm) ? parsedRadiusPreviewKm : radiusTarget.deliveryRadiusKm}
              warehouseName={radiusTarget.warehouseName}
              address={radiusTarget.address}
              otherWarehouses={warehouses.filter((w) => w.id !== radiusTarget.id)}
              interactive={false}
              heightClass="h-64"
            />

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setRadiusTarget(null)}
                className="rounded-xl border border-[#E6EBE5] px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#174D35] px-5 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
              >
                Save Radius
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* View Service Area & Customer Serviceability Simulator Modal */}
      <Modal
        open={Boolean(inspectTarget)}
        onClose={() => setInspectTarget(null)}
        title={inspectTarget ? inspectTarget.warehouseName : 'Warehouse Details'}
        subtitle={
          inspectTarget
            ? `${inspectTarget.warehouseCode} • ${inspectTarget.city}, ${inspectTarget.state}`
            : undefined
        }
        size="lg"
      >
        {inspectTarget && (
          <div className="space-y-5">
            <WarehouseMapPicker
              latitude={inspectTarget.latitude}
              longitude={inspectTarget.longitude}
              radiusKm={inspectTarget.deliveryRadiusKm}
              warehouseName={inspectTarget.warehouseName}
              address={inspectTarget.address}
              otherWarehouses={warehouses.filter((w) => w.id !== inspectTarget.id)}
              interactive={false}
              heightClass="h-64"
            />

            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E6EBE5] bg-[#F7F8F3]/60 p-4 text-xs sm:grid-cols-4 dark:border-[#2A302D] dark:bg-[#141816]">
              <div>
                <p className="text-[#718078]">Status</p>
                <div className="mt-1">
                  <StatusBadge status={inspectTarget.status} />
                </div>
              </div>
              <div>
                <p className="text-[#718078]">Configured Radius</p>
                <p className="mt-1 font-mono font-bold text-[#174D35] dark:text-[#B7E66B]">
                  {inspectTarget.deliveryRadiusKm} km
                </p>
              </div>
              <div>
                <p className="text-[#718078]">Contact</p>
                <p className="mt-1 font-semibold text-[#17251D] dark:text-[#ECEFED]">
                  {inspectTarget.contactPerson || '—'}
                </p>
              </div>
              <div>
                <p className="text-[#718078]">Updated</p>
                <p className="mt-1 font-medium text-[#17251D] dark:text-[#ECEFED]">
                  {formatDate(inspectTarget.updatedAt)}
                </p>
              </div>
            </div>

            {/* Customer Serviceability Validator */}
            <div className="space-y-3 rounded-2xl border border-[#E6EBE5] p-4 dark:border-[#2A302D]">
              <div className="flex items-center gap-2">
                <Navigation className="h-4 w-4 text-[#174D35] dark:text-[#B7E66B]" />
                <p className="text-xs font-bold text-[#17251D] dark:text-[#ECEFED]">
                  Customer Address Serviceability Check (Haversine)
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#718078]">
                    Customer Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={testLat}
                    onChange={(e) => setTestLat(e.target.value)}
                    className="h-9 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#718078]">
                    Customer Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={testLng}
                    onChange={(e) => setTestLng(e.target.value)}
                    className="h-9 w-full rounded-xl border border-[#E6EBE5] px-3 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
                  />
                </div>
              </div>

              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                  serviceabilityTestResult.serviceable
                    ? 'border-emerald-200 bg-emerald-50 text-[#174D35] dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-[#B7E66B]'
                    : 'border-rose-200 bg-rose-50 text-[#D94C4C] dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300'
                }`}
              >
                <p className="font-semibold">{serviceabilityTestResult.message}</p>
                {serviceabilityTestResult.eligibleWarehouses.length > 1 && (
                  <p className="mt-1 text-[11px] opacity-85">
                    Eligible overlapping hubs:{' '}
                    {serviceabilityTestResult.eligibleWarehouses
                      .map((m) => `${m.warehouse.warehouseCode} (${m.distanceKm.toFixed(2)} km)`)
                      .join(', ')}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Warehouse Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteWarehouse(deleteTarget.id);
        }}
        title="Delete Warehouse"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.warehouseName}" (${deleteTarget.warehouseCode})? Deactivating is recommended if historical orders reference this hub.`
            : ''
        }
        confirmLabel="Delete Warehouse"
        variant="danger"
      />

      {/* Preserved Reassign Partner Modal */}
      <Modal
        open={Boolean(assignOrderId)}
        onClose={() => setAssignOrderId(null)}
        title={`Dispatch Order ${assignOrderId || ''}`}
        size="md"
      >
        <div className="space-y-2.5">
          {approvedPartners.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-xl border border-[#E6EBE5] p-3 dark:border-[#2A302D]"
            >
              <div className="flex items-center gap-3">
                <img src={p.avatar} alt={p.name} className="h-10 w-10 rounded-full object-cover" />
                <div>
                  <p className="text-xs font-bold text-[#17251D] dark:text-[#ECEFED]">{p.name}</p>
                  <p className="text-[11px] text-[#718078]">
                    {p.mockCoords.zone} • {p.availability}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={p.availability === 'Offline'}
                onClick={() => {
                  if (assignOrderId) {
                    assignDeliveryPartner(assignOrderId, p.id);
                    setAssignOrderId(null);
                  }
                }}
                className="rounded-xl bg-[#174D35] px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                Dispatch
              </button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
