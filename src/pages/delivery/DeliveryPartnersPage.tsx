import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileCheck,
  Mail,
  Phone,
  Plus,
  ShieldBan,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DeliveryPartner } from '../../types';
import { formatDate, formatINR } from '../../utils/format';
import { PageHeader, SearchInput } from '../../components/ui/Common';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { FileUploadField, UploadedFileData } from '../../components/ui/FileUploadField';
import { SelectionField } from '../../components/ui/SearchableSelectionDialog';
import { validateIndianVehicleNumber } from '../../domain/vendors';

export const DeliveryPartnersPage: React.FC = () => {
  const { deliveryPartners, updatePartnerApproval, addDeliveryPartner, showToast } = useApp();

  const [search, setSearch] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');

  const [reviewPartner, setReviewPartner] = useState<DeliveryPartner | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    vehicleNumber: '',
    drivingLicense: '',
    rcNumber: '',
    aadhaarMasked: '',
  });

  const [profilePhoto, setProfilePhoto] = useState<UploadedFileData | null>(null);
  const [dlDoc, setDlDoc] = useState<UploadedFileData | null>(null);
  const [rcDoc, setRcDoc] = useState<UploadedFileData | null>(null);
  const [aadhaarDoc, setAadhaarDoc] = useState<UploadedFileData | null>(null);
  const [vehicleDoc, setVehicleDoc] = useState<UploadedFileData | null>(null);
  const [vehicleError, setVehicleError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deliveryPartners.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.phone.includes(q)) return false;
      if (approvalFilter !== 'All' && p.approvalStatus !== approvalFilter) return false;
      if (availabilityFilter !== 'All' && p.availability !== availabilityFilter) return false;
      return true;
    });
  }, [deliveryPartners, search, approvalFilter, availabilityFilter]);

  const resetForm = () => {
    setForm({
      name: '',
      phone: '',
      email: '',
      vehicleNumber: '',
      drivingLicense: '',
      rcNumber: '',
      aadhaarMasked: '',
    });
    setProfilePhoto(null);
    setDlDoc(null);
    setRcDoc(null);
    setAadhaarDoc(null);
    setVehicleDoc(null);
    setVehicleError(null);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.drivingLicense) return;

    const cleanVehicle = form.vehicleNumber.trim().toUpperCase();
    if (!cleanVehicle || !validateIndianVehicleNumber(cleanVehicle)) {
      setVehicleError('Enter a valid Indian registration number (e.g., KA 03 AB 1234)');
      return;
    }
    setVehicleError(null);

    if (!dlDoc || !rcDoc || !aadhaarDoc) {
      showToast({
        title: 'Please upload Driving License, RC, and Aadhaar documents',
        variant: 'warning',
      });
      return;
    }

    addDeliveryPartner({
      name: form.name,
      phone: form.phone,
      email: form.email || `${form.name.toLowerCase().replace(/\s+/g, '.')}@delivery.in`,
      avatar:
        profilePhoto?.previewUrl ||
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      approvalStatus: 'Approved',
      availability: 'Available',
      vehicleNumber: cleanVehicle,
      drivingLicense: form.drivingLicense,
      rcNumber: form.rcNumber || cleanVehicle.replace(/\s+/g, ''),
      aadhaarMasked: form.aadhaarMasked || 'XXXX XXXX 1234',
      documents: [
        {
          label: 'Driving License',
          fileName: dlDoc.name,
          verified: true,
          previewUrl: dlDoc.previewUrl,
        },
        {
          label: 'Vehicle RC',
          fileName: rcDoc.name,
          verified: true,
          previewUrl: rcDoc.previewUrl,
        },
        {
          label: 'Aadhaar Card',
          fileName: aadhaarDoc.name,
          verified: true,
          previewUrl: aadhaarDoc.previewUrl,
        },
        ...(vehicleDoc
          ? [
              {
                label: 'Vehicle Registration Proof',
                fileName: vehicleDoc.name,
                verified: true,
                previewUrl: vehicleDoc.previewUrl,
              },
            ]
          : []),
      ],
    });
    setCreateOpen(false);
    resetForm();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Partners"
        description="Review mobile app registrations, verify KYC documents, and manage active riders."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="neu-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4 text-[#B7E66B]" /> Add Delivery Partner
          </button>
        }
      />

      {/* Filters */}
      <div className="neu-surface grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search partner name or phone..."
        />
        <SelectionField
          value={approvalFilter}
          onChange={setApprovalFilter}
          dialogTitle="Filter by Approval Status"
          clearable
          clearValue="All"
          options={[
            { value: 'All', label: 'All Approval Statuses' },
            { value: 'Pending Approval', label: 'Pending Approval', badge: 'Pending', badgeTone: 'amber' },
            { value: 'Approved', label: 'Approved', badge: 'Approved', badgeTone: 'green' },
            { value: 'Rejected', label: 'Rejected', badge: 'Rejected', badgeTone: 'red' },
            { value: 'Suspended', label: 'Suspended', badge: 'Suspended', badgeTone: 'red' },
          ]}
        />
        <SelectionField
          value={availabilityFilter}
          onChange={setAvailabilityFilter}
          dialogTitle="Filter by Availability"
          clearable
          clearValue="All"
          options={[
            { value: 'All', label: 'All Availability' },
            { value: 'Available', label: 'Available', badge: 'Available', badgeTone: 'green' },
            { value: 'Busy', label: 'Busy', badge: 'Busy', badgeTone: 'amber' },
            { value: 'Offline', label: 'Offline', badge: 'Offline', badgeTone: 'slate' },
          ]}
        />
      </div>

      {/* Partners Table */}
      <div className="neu-surface overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F8F3] text-xs font-semibold text-[#718078] uppercase">
              <tr>
                <th className="px-4 py-3.5">Partner</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Registered</th>
                <th className="px-4 py-3.5">Approval</th>
                <th className="px-4 py-3.5">Availability</th>
                <th className="px-4 py-3.5">Total Deliveries</th>
                <th className="px-4 py-3.5">Current Orders</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EBE5]">
              {filtered.map((partner) => (
                <tr key={partner.id} className="hover:bg-[#F7F8F3]/60">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={partner.avatar}
                        alt={partner.name}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-xs font-bold text-[#17251D]">{partner.name}</p>
                        <p className="font-mono text-[11px] text-[#718078]">
                          {partner.vehicleNumber}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <p className="text-[#17251D]">{partner.phone}</p>
                    <p className="text-[11px] text-[#718078]">{partner.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#718078]">
                    {formatDate(partner.registrationDate)}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={partner.approvalStatus} />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={partner.availability} />
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#17251D]">
                    {partner.totalDeliveries}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[#718078]">
                    {partner.currentAssignedOrders}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setReviewPartner(partner)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6EBE5] px-3 py-1.5 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {partner.approvalStatus === 'Pending Approval' ? 'Review KYC' : 'Profile'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review / Profile Modal */}
      <Modal
        open={Boolean(reviewPartner)}
        onClose={() => {
          setReviewPartner(null);
          setRejectionReason('');
        }}
        title={reviewPartner ? `${reviewPartner.name} (${reviewPartner.id})` : ''}
        subtitle={
          reviewPartner
            ? `Joined ${formatDate(reviewPartner.registrationDate)} • ${reviewPartner.mockCoords.zone}`
            : ''
        }
        size="lg"
      >
        {reviewPartner && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F7F8F3] p-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={reviewPartner.avatar}
                  alt={reviewPartner.name}
                  className="h-14 w-14 rounded-2xl object-cover"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-display text-base font-bold text-[#17251D]">
                      {reviewPartner.name}
                    </p>
                    <StatusBadge status={reviewPartner.approvalStatus} />
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-[#718078]">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" /> {reviewPartner.phone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" /> {reviewPartner.email}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-white px-3 py-2">
                  <p className="text-[10px] text-[#718078] uppercase">Deliveries</p>
                  <p className="font-display text-sm font-bold text-[#17251D]">
                    {reviewPartner.totalDeliveries}
                  </p>
                </div>
                <div className="rounded-xl bg-white px-3 py-2">
                  <p className="text-[10px] text-[#718078] uppercase">SLA</p>
                  <p className="font-display text-sm font-bold text-[#2E8B57]">
                    {reviewPartner.monthlyPerformance}%
                  </p>
                </div>
                <div className="rounded-xl bg-white px-3 py-2">
                  <p className="text-[10px] text-[#718078] uppercase">Month Pay</p>
                  <p className="font-display text-sm font-bold text-[#174D35]">
                    {formatINR(reviewPartner.earningsThisMonth)}
                  </p>
                </div>
              </div>
            </div>

            {/* KYC Details */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#E6EBE5] p-3">
                <p className="text-[11px] text-[#718078]">Vehicle Number</p>
                <p className="mt-0.5 font-mono text-xs font-bold text-[#17251D]">
                  {reviewPartner.vehicleNumber}
                </p>
              </div>
              <div className="rounded-xl border border-[#E6EBE5] p-3">
                <p className="text-[11px] text-[#718078]">Driving License</p>
                <p className="mt-0.5 font-mono text-xs font-bold text-[#17251D]">
                  {reviewPartner.drivingLicense}
                </p>
              </div>
              <div className="rounded-xl border border-[#E6EBE5] p-3">
                <p className="text-[11px] text-[#718078]">Registration Certificate (RC)</p>
                <p className="mt-0.5 font-mono text-xs font-bold text-[#17251D]">
                  {reviewPartner.rcNumber}
                </p>
              </div>
              <div className="rounded-xl border border-[#E6EBE5] p-3">
                <p className="text-[11px] text-[#718078]">Aadhaar Number</p>
                <p className="mt-0.5 font-mono text-xs font-bold text-[#17251D]">
                  {reviewPartner.aadhaarMasked}
                </p>
              </div>
            </div>

            {/* Uploaded Document Previews */}
            <div>
              <p className="mb-2.5 text-xs font-bold tracking-wider text-[#718078] uppercase">
                Uploaded KYC Documents
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {reviewPartner.documents.map((doc) => (
                  <div
                    key={doc.label}
                    className="overflow-hidden rounded-xl border border-[#E6EBE5] bg-white"
                  >
                    <img
                      src={doc.previewUrl}
                      alt={doc.label}
                      className="h-28 w-full object-cover"
                    />
                    <div className="flex items-center justify-between p-2.5">
                      <div>
                        <p className="text-xs font-semibold text-[#17251D]">{doc.label}</p>
                        <p className="text-[10px] text-[#718078]">{doc.fileName}</p>
                      </div>
                      <FileCheck
                        className={`h-4 w-4 ${
                          doc.verified ? 'text-[#2E8B57]' : 'text-[#E7A83E]'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Approval Actions */}
            <div className="space-y-3 border-t border-[#E6EBE5] pt-4">
              {reviewPartner.approvalStatus === 'Pending Approval' && (
                <input
                  type="text"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Optional rejection reason (e.g., blurry DL photo)..."
                  className="h-10 w-full rounded-xl border border-[#E6EBE5] px-3.5 text-xs focus:border-[#174D35] focus:outline-none"
                />
              )}
              <div className="flex flex-wrap items-center justify-end gap-2.5">
                {reviewPartner.approvalStatus !== 'Approved' && (
                  <button
                    type="button"
                    onClick={() => {
                      updatePartnerApproval(reviewPartner.id, 'Approved');
                      setReviewPartner(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123D2A]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#B7E66B]" /> Approve & Notify
                  </button>
                )}
                {reviewPartner.approvalStatus === 'Pending Approval' && (
                  <button
                    type="button"
                    onClick={() => {
                      updatePartnerApproval(
                        reviewPartner.id,
                        'Rejected',
                        rejectionReason || 'Documents could not be verified'
                      );
                      setReviewPartner(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-[#D94C4C]"
                  >
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                )}
                {reviewPartner.approvalStatus === 'Approved' && (
                  <button
                    type="button"
                    onClick={() => {
                      updatePartnerApproval(reviewPartner.id, 'Suspended', 'Suspended by Admin');
                      setReviewPartner(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-[#D94C4C]"
                  >
                    <ShieldBan className="h-4 w-4" /> Suspend Partner
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Manual Create Delivery Partner Modal */}
      <Modal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          resetForm();
        }}
        title="Add Delivery Partner"
        subtitle="Onboard a delivery partner with profile photo, KYC documents, and vehicle registration proof."
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <FileUploadField
            label="Profile Face / Photo"
            accept="image/*,.png,.jpg,.jpeg,.webp"
            acceptedHint="JPG, PNG, WEBP"
            isImageOnly
            value={profilePhoto}
            onChange={setProfilePhoto}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D]">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Arjun Kumar"
                className="neu-inset h-10 w-full rounded-xl px-3 text-xs focus:border-[#174D35] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                Mobile Number *
              </label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98XXX XXXXX"
                className="neu-inset h-10 w-full rounded-xl px-3 text-xs focus:border-[#174D35] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D]">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="partner@delivery.in"
                className="neu-inset h-10 w-full rounded-xl px-3 text-xs focus:border-[#174D35] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                Vehicle Number *
              </label>
              <input
                required
                value={form.vehicleNumber}
                onChange={(e) => {
                  setForm({ ...form, vehicleNumber: e.target.value.toUpperCase() });
                  setVehicleError(null);
                }}
                placeholder="KA 03 AB 1234"
                className="neu-inset h-10 w-full rounded-xl px-3 font-mono text-xs uppercase focus:border-[#174D35] focus:outline-none"
              />
              {vehicleError && <p className="mt-1 text-[11px] text-[#D94C4C]">{vehicleError}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D]">
                Driving License Number *
              </label>
              <input
                required
                value={form.drivingLicense}
                onChange={(e) => setForm({ ...form, drivingLicense: e.target.value })}
                placeholder="KA01-20230012345"
                className="neu-inset h-10 w-full rounded-xl px-3 font-mono text-xs focus:border-[#174D35] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17251D]">RC Number</label>
              <input
                value={form.rcNumber}
                onChange={(e) => setForm({ ...form, rcNumber: e.target.value })}
                placeholder="KA03AB1234"
                className="neu-inset h-10 w-full rounded-xl px-3 font-mono text-xs focus:border-[#174D35] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#17251D]">
              Aadhaar Number (Last 4 or Masked)
            </label>
            <input
              value={form.aadhaarMasked}
              onChange={(e) => setForm({ ...form, aadhaarMasked: e.target.value })}
              placeholder="XXXX XXXX 9012"
              className="neu-inset h-10 w-full rounded-xl px-3 font-mono text-xs focus:border-[#174D35] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FileUploadField
              label="Driving License Document"
              accept=".pdf,image/*,.doc,.docx"
              acceptedHint="PDF, Image, DOC, DOCX"
              value={dlDoc}
              onChange={setDlDoc}
              required
            />
            <FileUploadField
              label="Registration Certificate (RC)"
              accept=".pdf,image/*,.doc,.docx"
              acceptedHint="PDF, Image, DOC, DOCX"
              value={rcDoc}
              onChange={setRcDoc}
              required
            />
            <FileUploadField
              label="Aadhaar Document"
              accept=".pdf,image/*,.doc,.docx"
              acceptedHint="PDF, Image, DOC, DOCX"
              value={aadhaarDoc}
              onChange={setAadhaarDoc}
              required
            />
            <FileUploadField
              label="Vehicle Registration Proof"
              accept=".pdf,image/*,.doc,.docx"
              acceptedHint="PDF, Image, DOC, DOCX"
              value={vehicleDoc}
              onChange={setVehicleDoc}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[#E6EBE5] pt-3">
            <button
              type="button"
              onClick={() => {
                setCreateOpen(false);
                resetForm();
              }}
              className="rounded-xl border border-[#E6EBE5] px-4 py-2 text-xs font-semibold text-[#17251D]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="neu-btn-primary rounded-xl px-4 py-2 text-xs font-semibold"
            >
              Save & Approve Partner
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
