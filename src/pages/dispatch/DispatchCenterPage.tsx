import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Bike,
  CheckCircle2,
  ClipboardList,
  Clock,
  PackageOpen,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useNetwork } from '../../context/NetworkContext';
import { RefreshingPill } from '../../components/ui/OfflineExperience';
import {
  DispatchAssignmentActivity,
  DispatchOrder,
  DispatchPartner,
  DispatchPartnerStatus,
  INITIAL_DISPATCH_ACTIVITIES,
  INITIAL_DISPATCH_ORDERS,
  INITIAL_DISPATCH_PARTNERS,
} from '../../data/dispatchMockData';
import { formatINR } from '../../utils/format';
import { PageHeader } from '../../components/ui/Common';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DispatchSummaryCard } from '../../components/dispatch/DispatchSummaryCard';
import { OrderQueue, OrderQueueFilter } from '../../components/dispatch/OrderQueue';
import { DeliveryPartnerPanel } from '../../components/dispatch/DeliveryPartnerPanel';
import {
  AssignmentWorkspace,
  DispatchWorkflowStep,
} from '../../components/dispatch/AssignmentWorkspace';
import { SelectOrderModal } from '../../components/dispatch/SelectOrderModal';
import { AssignmentConfirmationDialog } from '../../components/dispatch/AssignmentConfirmationDialog';
import { AssignedOrdersTable } from '../../components/dispatch/AssignedOrdersTable';
import { AssignmentActivityTimeline } from '../../components/dispatch/AssignmentActivityTimeline';
import { DeliverySlot } from '../../types';

export const DispatchCenterPage: React.FC = () => {
  const { currentUser, showToast, deliverySlots } = useApp();
  const { isOfflineEffective } = useNetwork();
  const prefersReduced = useReducedMotion();

  const [orders, setOrders] = useState<DispatchOrder[]>(INITIAL_DISPATCH_ORDERS);
  const [partners, setPartners] = useState<DispatchPartner[]>(INITIAL_DISPATCH_PARTNERS);
  const [activities, setActivities] = useState<DispatchAssignmentActivity[]>(
    INITIAL_DISPATCH_ACTIVITIES
  );

  const [activeTab, setActiveTab] = useState<'queue' | 'assigned'>('queue');
  const [mobileSection, setMobileSection] = useState<'orders' | 'partners'>('orders');

  const [orderFilter, setOrderFilter] = useState<OrderQueueFilter>('All Unassigned');
  const [orderSearch, setOrderSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const [partnerStatusFilter, setPartnerStatusFilter] = useState<'All' | DispatchPartnerStatus>(
    'All'
  );
  const [partnerSearch, setPartnerSearch] = useState('');

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);
  const [workflowStep, setWorkflowStep] = useState<DispatchWorkflowStep>(1);
  const [selectOrderModalOpen, setSelectOrderModalOpen] = useState(false);
  const [workflowError, setWorkflowError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [detailOrder, setDetailOrder] = useState<DispatchOrder | null>(null);
  const [reassignOrder, setReassignOrder] = useState<DispatchOrder | null>(null);
  const [reassignPartner, setReassignPartner] = useState<DispatchPartner | null>(null);
  const [reassignConfirmOpen, setReassignConfirmOpen] = useState(false);

  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(() =>
    new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  );

  const awaitingOrders = useMemo(
    () => orders.filter((o) => o.status !== 'Assigned'),
    [orders]
  );
  const assignedOrders = useMemo(
    () => orders.filter((o) => o.status === 'Assigned'),
    [orders]
  );
  const availablePartnersCount = useMemo(
    () => partners.filter((p) => p.availability === 'Available').length,
    [partners]
  );

  const activeSlots = useMemo(
    () => deliverySlots.filter((s) => s.status === 'Active'),
    [deliverySlots]
  );

  const slotOrderCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach((o) => {
      if (o.status !== 'Assigned' && o.deliverySlotId) {
        counts[o.deliverySlotId] = (counts[o.deliverySlotId] || 0) + 1;
      }
    });
    return counts;
  }, [orders]);

  const selectedSlot = useMemo(
    () => activeSlots.find((s) => s.id === selectedSlotId) || null,
    [activeSlots, selectedSlotId]
  );

  const filteredQueueOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter === 'All Unassigned' && o.status === 'Assigned') return false;
      if (orderFilter !== 'All Unassigned' && o.status !== orderFilter) return false;
      if (
        selectedSlot &&
        orderFilter !== 'Assigned' &&
        o.deliverySlotId &&
        o.deliverySlotId !== selectedSlot.id
      ) {
        return false;
      }
      if (q && !o.id.toLowerCase().includes(q) && !o.customerName.toLowerCase().includes(q)) {
        return false;
      }
      if (dateFilter && o.orderDate !== dateFilter) return false;
      return true;
    });
  }, [orders, orderFilter, selectedSlot, orderSearch, dateFilter]);

  const filteredPartners = useMemo(() => {
    const q = partnerSearch.trim().toLowerCase();
    return partners.filter((p) => {
      if (partnerStatusFilter !== 'All' && p.availability !== partnerStatusFilter) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.zone.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [partners, partnerStatusFilter, partnerSearch]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const selectedPartner = useMemo(
    () => partners.find((p) => p.id === selectedPartnerId) || null,
    [partners, selectedPartnerId]
  );

  const handleSelectOrder = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.status === 'Assigned') {
      showToast({
        title: 'Order is ineligible or already assigned',
        variant: 'error',
      });
      return;
    }
    if (orderId === selectedOrderId) {
      setWorkflowError(null);
      return;
    }
    setSelectedOrderId(orderId);
    if (target.deliverySlotId) {
      setSelectedSlotId(target.deliverySlotId);
    }
    setSelectedPartnerId(null);
    setWorkflowStep(1);
    setWorkflowError(null);
  };

  const handleClearOrder = () => {
    setSelectedOrderId(null);
    setSelectedPartnerId(null);
    setWorkflowStep(1);
    setWorkflowError(null);
  };

  const handleSelectSlot = (slot: DeliverySlot) => {
    if (slot.status !== 'Active') return;
    setSelectedSlotId(slot.id);
    if (selectedOrder && selectedOrder.deliverySlotId && selectedOrder.deliverySlotId !== slot.id) {
      setSelectedOrderId(null);
      setSelectedPartnerId(null);
    } else if (selectedPartnerId) {
      const currentPartner = partners.find((p) => p.id === selectedPartnerId);
      if (!currentPartner || currentPartner.availability !== 'Available') {
        setSelectedPartnerId(null);
      }
    }
    setWorkflowError(null);
  };

  const handleClearSlot = () => {
    setSelectedSlotId(null);
    setSelectedPartnerId(null);
    setWorkflowStep(1);
    setWorkflowError(null);
  };

  const handleSelectPartner = (partner: DispatchPartner) => {
    if (partner.availability !== 'Available') {
      showToast({
        title: `${partner.name} is currently ${partner.availability}`,
        variant: 'error',
      });
      return;
    }
    setSelectedPartnerId(partner.id);
    setWorkflowError(null);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      setLastUpdated(
        new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      );
      showToast({ title: 'Dispatch queue refreshed', variant: 'info' });
    }, 450);
  };

  const handleConfirmAssignment = () => {
    if (isOfflineEffective) {
      const msg = 'Cannot confirm dispatch while offline.';
      setWorkflowError(msg);
      showToast({ title: msg, variant: 'error' });
      return;
    }

    const liveOrder = orders.find((o) => o.id === selectedOrderId);
    if (!liveOrder || liveOrder.status === 'Assigned') {
      const msg = 'Selected order is no longer eligible or has already been assigned.';
      setWorkflowError(msg);
      showToast({ title: msg, variant: 'error' });
      return;
    }

    const liveSlot = activeSlots.find((s) => s.id === selectedSlotId);
    if (!liveSlot || liveSlot.status !== 'Active') {
      const msg = 'Please select a valid active delivery slot.';
      setWorkflowError(msg);
      setWorkflowStep(1);
      showToast({ title: msg, variant: 'error' });
      return;
    }

    if (liveOrder.deliverySlotId && liveOrder.deliverySlotId !== liveSlot.id) {
      const msg = 'Selected order belongs to a different delivery slot.';
      setWorkflowError(msg);
      setWorkflowStep(1);
      showToast({ title: msg, variant: 'error' });
      return;
    }

    const livePartner = partners.find((p) => p.id === selectedPartnerId);
    if (!livePartner || livePartner.availability !== 'Available') {
      const msg = 'Selected delivery partner is unavailable. Please choose another partner.';
      setWorkflowError(msg);
      setSelectedPartnerId(null);
      setWorkflowStep(2);
      showToast({ title: msg, variant: 'error' });
      return;
    }

    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setOrders((prev) =>
      prev.map((o) =>
        o.id === liveOrder.id
          ? {
              ...o,
              status: 'Assigned',
              assignedPartnerId: livePartner.id,
              assignedPartnerName: livePartner.name,
              assignedAt: nowTime,
              deliverySlotLabel: `${liveSlot.name} (${liveSlot.startTime} - ${liveSlot.endTime})`,
            }
          : o
      )
    );

    setPartners((prev) =>
      prev.map((p) =>
        p.id === livePartner.id
          ? { ...p, assignedOrders: p.assignedOrders + 1 }
          : p
      )
    );

    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        orderId: liveOrder.id,
        partnerId: livePartner.id,
        partnerName: livePartner.name,
        assignedAt: nowTime,
        assignedBy: currentUser?.name || 'Admin',
        action: 'Assigned',
      },
      ...prev,
    ]);

    showToast({
      title: `${liveOrder.id} assigned to ${livePartner.name}`,
      description: `Slot: ${liveSlot.name} (${liveSlot.startTime}–${liveSlot.endTime}) • Notification sent to ${livePartner.phone}`,
      variant: 'success',
    });

    setSelectedOrderId(null);
    setSelectedSlotId(null);
    setSelectedPartnerId(null);
    setWorkflowStep(1);
    setWorkflowError(null);
  };

  const handleConfirmReassignment = () => {
    if (!reassignOrder || !reassignPartner) return;
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const prevPartnerId = reassignOrder.assignedPartnerId;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === reassignOrder.id
          ? {
              ...o,
              assignedPartnerId: reassignPartner.id,
              assignedPartnerName: reassignPartner.name,
              assignedAt: nowTime,
            }
          : o
      )
    );

    setPartners((prev) =>
      prev.map((p) => {
        if (p.id === prevPartnerId) {
          return { ...p, assignedOrders: Math.max(0, p.assignedOrders - 1) };
        }
        if (p.id === reassignPartner.id) {
          return { ...p, assignedOrders: p.assignedOrders + 1 };
        }
        return p;
      })
    );

    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        orderId: reassignOrder.id,
        partnerId: reassignPartner.id,
        partnerName: reassignPartner.name,
        assignedAt: nowTime,
        assignedBy: currentUser?.name || 'Admin',
        action: 'Reassigned',
      },
      ...prev,
    ]);

    showToast({
      title: `${reassignOrder.id} reassigned to ${reassignPartner.name}`,
      description: `Updated partner dispatch notification sent`,
      variant: 'success',
    });

    setReassignOrder(null);
    setReassignPartner(null);
  };

  return (
    <motion.div
      initial={prefersReduced ? undefined : { opacity: 0, y: 8 }}
      animate={prefersReduced ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <PageHeader
        title="Dispatch Center"
        description="Assign ready-to-deliver orders to available delivery partners."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <RefreshingPill active={refreshing} label="Refreshing queue..." />
            <span className="hidden items-center gap-1.5 rounded-xl border border-[#E6EBE5] bg-white px-3 py-1.5 text-xs text-[#718078] sm:inline-flex">
              <Clock className="h-3.5 w-3.5 text-[#2E8B57]" />
              Last updated: <strong className="text-[#17251D]">{lastUpdated}</strong>
            </span>
            <button
              type="button"
              onClick={handleRefresh}
              className="neu-surface inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        }
      />

      {/* 4 Compact Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DispatchSummaryCard
          title="Orders Awaiting Assignment"
          value={awaitingOrders.length}
          subtitle="Ready & confirmed baskets"
          icon={ClipboardList}
          tone="warning"
        />
        <DispatchSummaryCard
          title="Available Delivery Partners"
          value={availablePartnersCount}
          subtitle={`Out of ${partners.length} approved riders`}
          icon={Bike}
          tone="secondary"
        />
        <DispatchSummaryCard
          title="Orders Assigned Today"
          value={assignedOrders.length}
          subtitle="Dispatched from hub"
          icon={CheckCircle2}
          tone="primary"
        />
        <DispatchSummaryCard
          title="Unassigned Orders"
          value={awaitingOrders.length}
          subtitle="Pending partner pairing"
          icon={PackageOpen}
          tone="neutral"
        />
      </div>

      {/* Main View Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="neu-surface-soft inline-flex rounded-2xl p-1">
          <button
            type="button"
            onClick={() => setActiveTab('queue')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'queue'
                ? 'bg-[#174D35] text-white shadow-sm'
                : 'text-[#718078] hover:text-[#17251D]'
            }`}
          >
            Assignment Queue ({awaitingOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('assigned')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'assigned'
                ? 'bg-[#174D35] text-white shadow-sm'
                : 'text-[#718078] hover:text-[#17251D]'
            }`}
          >
            Assigned Orders ({assignedOrders.length})
          </button>
        </div>

        {/* Mobile sub-switcher */}
        {activeTab === 'queue' && (
          <div className="neu-surface-soft inline-flex rounded-xl p-1 xl:hidden">
            <button
              type="button"
              onClick={() => setMobileSection('orders')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                mobileSection === 'orders' ? 'bg-white text-[#174D35] shadow-sm' : 'text-[#718078]'
              }`}
            >
              Orders
            </button>
            <button
              type="button"
              onClick={() => setMobileSection('partners')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                mobileSection === 'partners'
                  ? 'bg-white text-[#174D35] shadow-sm'
                  : 'text-[#718078]'
              }`}
            >
              Partners
            </button>
          </div>
        )}
      </div>

      {activeTab === 'queue' ? (
        <div className="space-y-6">
          {/* Assignment Workspace */}
          <AssignmentWorkspace
            selectedOrder={selectedOrder}
            selectedSlot={selectedSlot}
            selectedPartner={selectedPartner}
            availableSlots={activeSlots}
            slotOrderCounts={slotOrderCounts}
            partners={partners}
            currentStep={workflowStep}
            onStepChange={setWorkflowStep}
            onOpenOrderModal={() => setSelectOrderModalOpen(true)}
            onClearOrder={handleClearOrder}
            onSelectSlot={handleSelectSlot}
            onClearSlot={handleClearSlot}
            onSelectPartner={handleSelectPartner}
            onClearPartner={() => setSelectedPartnerId(null)}
            onAssignClick={() => setConfirmOpen(true)}
            validationError={workflowError}
            isOffline={isOfflineEffective}
          />

          {/* Dual Panel: Left Order Queue + Right Partner Availability */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div
              className={`xl:col-span-7 ${
                mobileSection === 'orders' ? 'block' : 'hidden xl:block'
              }`}
            >
              <OrderQueue
                orders={filteredQueueOrders}
                selectedOrderId={selectedOrderId}
                onSelectOrder={(o) => handleSelectOrder(o.id)}
                filter={orderFilter}
                onFilterChange={setOrderFilter}
                search={orderSearch}
                onSearchChange={setOrderSearch}
                dateFilter={dateFilter}
                onDateFilterChange={setDateFilter}
              />
            </div>

            <div
              className={`xl:col-span-5 ${
                mobileSection === 'partners' ? 'block' : 'hidden xl:block'
              }`}
            >
              <DeliveryPartnerPanel
                partners={filteredPartners}
                selectedPartnerId={selectedPartnerId}
                onSelectPartner={handleSelectPartner}
                statusFilter={partnerStatusFilter}
                onStatusFilterChange={setPartnerStatusFilter}
                search={partnerSearch}
                onSearchChange={setPartnerSearch}
              />
            </div>
          </div>

          {/* Assignment Activity Timeline */}
          <AssignmentActivityTimeline activities={activities} />
        </div>
      ) : (
        <div className="space-y-6">
          <AssignedOrdersTable
            orders={assignedOrders}
            onViewOrder={(o) => setDetailOrder(o)}
            onReassignOrder={(o) => {
              setReassignOrder(o);
              setReassignPartner(null);
            }}
          />
          <AssignmentActivityTimeline activities={activities} />
        </div>
      )}

      {/* Select Order Popup */}
      <SelectOrderModal
        open={selectOrderModalOpen}
        onClose={() => setSelectOrderModalOpen(false)}
        orders={orders}
        currentOrderId={selectedOrderId}
        selectedSlot={selectedSlot}
        onConfirm={handleSelectOrder}
        loading={refreshing}
      />

      {/* Confirm Assignment Dialog */}
      <AssignmentConfirmationDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmAssignment}
        order={selectedOrder}
        partner={selectedPartner}
        slot={selectedSlot}
      />

      {/* Order Details Modal */}
      <Modal
        open={Boolean(detailOrder)}
        onClose={() => setDetailOrder(null)}
        title={detailOrder ? `Order ${detailOrder.id}` : ''}
        subtitle={detailOrder ? `${detailOrder.customerName} • ${detailOrder.phone}` : ''}
        size="md"
      >
        {detailOrder && (
          <div className="space-y-4 text-xs">
            <div className="neu-inset flex items-center justify-between rounded-xl p-3.5">
              <div>
                <p className="text-[#718078]">Assigned Partner</p>
                <p className="font-bold text-[#17251D]">
                  {detailOrder.assignedPartnerName} ({detailOrder.assignedAt})
                </p>
              </div>
              <StatusBadge status={detailOrder.status} />
            </div>
            <p className="text-[#718078]">
              <strong className="text-[#17251D]">Address:</strong> {detailOrder.address}
            </p>
            <div className="divide-y divide-[#E6EBE5] rounded-xl border border-[#E6EBE5]">
              {detailOrder.itemsList.map((item, idx) => (
                <div key={idx} className="flex justify-between p-3">
                  <span>
                    {item.name} ({item.qty})
                  </span>
                  <span className="font-mono font-bold">{formatINR(item.price)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-sm font-bold text-[#174D35]">
              <span>Total Order Value</span>
              <span className="font-mono">{formatINR(detailOrder.totalAmount)}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Reassign Partner Picker Modal */}
      <Modal
        open={Boolean(reassignOrder) && !reassignConfirmOpen}
        onClose={() => setReassignOrder(null)}
        title={reassignOrder ? `Reassign Order ${reassignOrder.id}` : ''}
        subtitle={
          reassignOrder
            ? `Currently assigned to ${reassignOrder.assignedPartnerName}. Select an Available partner.`
            : ''
        }
        size="md"
      >
        <div className="space-y-2.5">
          {partners
            .filter(
              (p) => p.availability === 'Available' && p.id !== reassignOrder?.assignedPartnerId
            )
            .map((p) => (
              <div
                key={p.id}
                className="neu-surface-soft flex items-center justify-between rounded-xl p-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.avatar}
                    alt={p.name}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#17251D]">{p.name}</p>
                    <p className="text-[11px] text-[#718078]">
                      {p.zone} • Workload: {p.assignedOrders} orders
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReassignPartner(p);
                    setReassignConfirmOpen(true);
                  }}
                  className="neu-btn-primary rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                >
                  Select
                </button>
              </div>
            ))}
        </div>
      </Modal>

      {/* Reassign Confirmation Dialog */}
      <AssignmentConfirmationDialog
        open={reassignConfirmOpen}
        onClose={() => setReassignConfirmOpen(false)}
        onConfirm={handleConfirmReassignment}
        order={reassignOrder}
        partner={reassignPartner}
        isReassign
        previousPartnerName={reassignOrder?.assignedPartnerName}
      />
    </motion.div>
  );
};
