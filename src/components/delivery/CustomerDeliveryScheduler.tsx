import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, ShieldAlert, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  checkFastDeliveryEligibility,
  formatTime12h,
  getAvailableDatesForWarehouse,
  getSlotsAvailabilityForDate,
} from '../../domain/scheduling';
import { isFeatureEnabledForClient } from '../../domain/entitlements';
import { DeliveryMethod, PaymentMethod } from '../../types';

interface CustomerDeliverySchedulerProps {
  onOrderPlaced?: (orderId: string) => void;
}

const PRESET_LOCATIONS = [
  { label: 'Koramangala 4th Block (Inside WH-001 & Fast)', lat: 12.9365, lng: 77.6261, area: 'Koramangala' },
  { label: 'Whitefield ITPL (Inside WH-002)', lat: 12.9712, lng: 77.7485, area: 'Whitefield' },
  { label: 'Madhapur Hitech City (WH-003, No Fast)', lat: 17.4491, lng: 78.3922, area: 'Madhapur' },
  { label: 'Outside Serviceable Area (Mysuru)', lat: 12.2958, lng: 76.6394, area: 'Mysuru' },
];

export const CustomerDeliveryScheduler: React.FC<CustomerDeliverySchedulerProps> = ({
  onOrderPlaced,
}) => {
  const {
    currentUser,
    entitlements,
    settings,
    warehouses,
    deliverySlots,
    slotReservations,
    fastDeliveryConfig,
    checkServiceability,
    placeCustomerOrderWithSchedule,
  } = useApp();

  const onlinePaymentAvailable =
    isFeatureEnabledForClient(currentUser?.clientId, 'payment_gateway', entitlements) &&
    (settings.upiEnabled || settings.cardsEnabled);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    settings.defaultPaymentMethod || 'Cash on Delivery'
  );

  const [customerName, setCustomerName] = useState('Aarav Mehta');
  const [customerPhone, setCustomerPhone] = useState('+91 98455 12345');
  const [deliveryAddress, setDeliveryAddress] = useState('14th Cross, 4th Block, Koramangala');
  const [locationArea, setLocationArea] = useState('Koramangala');
  const [lat, setLat] = useState('12.9365');
  const [lng, setLng] = useState('77.6261');
  const [orderAmount, setOrderAmount] = useState('450');

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('Scheduled');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  const parsedLat = Number(lat);
  const parsedLng = Number(lng);
  const parsedAmount = Number(orderAmount) || 0;

  const serviceability = useMemo(
    () => checkServiceability(parsedLat, parsedLng),
    [checkServiceability, parsedLat, parsedLng]
  );

  const availableDates = useMemo(
    () =>
      getAvailableDatesForWarehouse({
        warehouse: serviceability.selectedWarehouse,
        slots: deliverySlots,
        reservations: slotReservations,
        fastConfig: fastDeliveryConfig,
      }),
    [serviceability.selectedWarehouse, deliverySlots, slotReservations, fastDeliveryConfig]
  );

  useEffect(() => {
    if (availableDates.length > 0 && !availableDates.includes(selectedDate)) {
      setSelectedDate(availableDates[0]);
    } else if (availableDates.length === 0) {
      setSelectedDate('');
    }
  }, [availableDates, selectedDate]);

  const slotsForDate = useMemo(() => {
    if (!serviceability.selectedWarehouse || !selectedDate) return [];
    return getSlotsAvailabilityForDate({
      warehouseId: serviceability.selectedWarehouse.id,
      deliveryDate: selectedDate,
      slots: deliverySlots,
      reservations: slotReservations,
      blackoutDates: fastDeliveryConfig.blackoutDates,
      orderAmount: parsedAmount,
    });
  }, [
    serviceability.selectedWarehouse,
    selectedDate,
    deliverySlots,
    slotReservations,
    fastDeliveryConfig.blackoutDates,
    parsedAmount,
  ]);

  const fastEligibility = useMemo(
    () =>
      checkFastDeliveryEligibility({
        customerLat: parsedLat,
        customerLng: parsedLng,
        warehouses,
        fastConfig: fastDeliveryConfig,
        orderAmount: parsedAmount,
      }),
    [parsedLat, parsedLng, warehouses, fastDeliveryConfig, parsedAmount]
  );

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    setPlacedOrderId(null);

    const res = placeCustomerOrderWithSchedule({
      customerName,
      customerPhone,
      deliveryAddress,
      locationArea,
      customerLat: parsedLat,
      customerLng: parsedLng,
      orderAmount: parsedAmount,
      deliveryMethod,
      deliveryDate: selectedDate,
      deliverySlotId: deliveryMethod === 'Scheduled' ? selectedSlotId : undefined,
      paymentMethod,
    });

    if (!res.ok) {
      setCheckoutError(res.error || 'Could not place order.');
      return;
    }

    if (res.order) {
      setPlacedOrderId(res.order.id);
      onOrderPlaced?.(res.order.id);
    }
  };

  return (
    <form onSubmit={handleCheckout} className="space-y-4">
      {/* Quick Address Presets */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-[#17251D] dark:text-[#ECEFED]">
          1. Customer Delivery Address & Coordinates
        </p>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_LOCATIONS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setLat(String(p.lat));
                setLng(String(p.lng));
                setLocationArea(p.area);
                setDeliveryAddress(`${p.area} Main Rd`);
                setSelectedSlotId('');
              }}
              className="rounded-lg border border-[#E6EBE5] bg-[#F7F8F3] px-2.5 py-1 text-[11px] font-medium text-[#17251D] hover:border-[#174D35] dark:border-[#2A302D] dark:bg-[#141816] dark:text-[#ECEFED]"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] text-[#718078]">Latitude</label>
            <input
              type="number"
              step="any"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E6EBE5] px-2.5 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#718078]">Longitude</label>
            <input
              type="number"
              step="any"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E6EBE5] px-2.5 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#718078]">Cart Amount (₹)</label>
            <input
              type="number"
              value={orderAmount}
              onChange={(e) => setOrderAmount(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E6EBE5] px-2.5 font-mono text-xs dark:border-[#2A302D] dark:bg-[#141816]"
            />
          </div>
        </div>

        <div
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
            serviceability.serviceable
              ? 'border-emerald-200 bg-emerald-50 text-[#174D35] dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-[#B7E66B]'
              : 'border-rose-200 bg-rose-50 text-[#D94C4C] dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300'
          }`}
        >
          {serviceability.serviceable ? (
            <MapPin className="h-4 w-4 shrink-0" />
          ) : (
            <ShieldAlert className="h-4 w-4 shrink-0" />
          )}
          <span className="font-medium">{serviceability.message}</span>
        </div>
      </div>

      {/* Delivery Method Toggle */}
      {serviceability.serviceable && (
        <>
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#17251D] dark:text-[#ECEFED]">
              2. Choose Delivery Method
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDeliveryMethod('Scheduled')}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  deliveryMethod === 'Scheduled'
                    ? 'border-[#174D35] bg-[#174D35]/5 ring-1 ring-[#174D35] dark:border-[#B7E66B] dark:bg-[#174D35]/20'
                    : 'border-[#E6EBE5] hover:border-[#2E8B57]/50 dark:border-[#2A302D]'
                }`}
              >
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#174D35] dark:text-[#B7E66B]" />
                <div>
                  <p className="text-xs font-bold text-[#17251D] dark:text-[#ECEFED]">
                    Scheduled Delivery
                  </p>
                  <p className="text-[11px] text-[#718078]">
                    Pick your preferred date & time window
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={!fastEligibility.eligible}
                onClick={() => setDeliveryMethod('Fast')}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-55 ${
                  deliveryMethod === 'Fast'
                    ? 'border-[#174D35] bg-[#174D35]/5 ring-1 ring-[#174D35] dark:border-[#B7E66B] dark:bg-[#174D35]/20'
                    : 'border-[#E6EBE5] hover:border-[#2E8B57]/50 dark:border-[#2A302D]'
                }`}
              >
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-[#E7A83E]" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-[#17251D] dark:text-[#ECEFED]">
                      Fast Delivery
                    </p>
                    {fastEligibility.eligible && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        ₹{fastEligibility.deliveryFee}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#718078]">
                    {fastEligibility.eligible
                      ? `${fastEligibility.estimatedWindowLabel} • ${fastEligibility.remainingCapacity} slots left`
                      : fastEligibility.reason}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Scheduled Delivery Date & Slot Selection */}
          {deliveryMethod === 'Scheduled' && (
            <div className="space-y-3">
              <div>
                <p className="mb-1.5 text-xs font-bold text-[#17251D] dark:text-[#ECEFED]">
                  3. Select Delivery Date
                </p>
                {availableDates.length === 0 ? (
                  <p className="rounded-xl border border-[#E6EBE5] p-3 text-xs text-[#718078] dark:border-[#2A302D]">
                    No scheduled delivery dates available for this warehouse right now.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {availableDates.map((d, i) => {
                      const label =
                        i === 0
                          ? `Today (${d.slice(5)})`
                          : i === 1
                            ? `Tomorrow (${d.slice(5)})`
                            : d;
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => {
                            setSelectedDate(d);
                            setSelectedSlotId('');
                          }}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            selectedDate === d
                              ? 'border-[#174D35] bg-[#174D35] text-white'
                              : 'border-[#E6EBE5] bg-white text-[#17251D] hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:bg-[#141816] dark:text-[#ECEFED]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {selectedDate && (
                <div>
                  <p className="mb-1.5 text-xs font-bold text-[#17251D] dark:text-[#ECEFED]">
                    4. Select Delivery Slot
                  </p>
                  {slotsForDate.length === 0 ? (
                    <p className="rounded-xl border border-[#E6EBE5] p-3 text-xs text-[#718078] dark:border-[#2A302D]">
                      No delivery slots scheduled for this date.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {slotsForDate.map((item) => {
                        const disabled =
                          item.status === 'Fully Booked' ||
                          item.status === 'Expired' ||
                          item.status === 'Disabled' ||
                          !item.meetsMinOrder;
                        const active = selectedSlotId === item.slot.id;
                        return (
                          <button
                            key={item.slot.id}
                            type="button"
                            disabled={disabled}
                            onClick={() => setSelectedSlotId(item.slot.id)}
                            className={`rounded-2xl border p-3 text-left transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                              active
                                ? 'border-[#174D35] bg-[#174D35]/8 ring-1 ring-[#174D35] dark:border-[#B7E66B]'
                                : 'border-[#E6EBE5] hover:border-[#2E8B57]/60 dark:border-[#2A302D]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#17251D] dark:text-[#ECEFED]">
                                {item.slot.name}
                              </span>
                              <span className="rounded-full bg-[#F7F8F3] px-2 py-0.5 text-[10px] font-semibold text-[#174D35] dark:bg-[#252B28] dark:text-[#B7E66B]">
                                {item.slot.deliveryFee === 0 ? 'Free' : `₹${item.slot.deliveryFee}`}
                              </span>
                            </div>
                            <p className="mt-1 flex items-center gap-1 text-[11px] text-[#718078]">
                              <Clock className="h-3 w-3" />
                              {formatTime12h(item.slot.startTime)} –{' '}
                              {formatTime12h(item.slot.endTime)}
                            </p>
                            <p className="mt-1 text-[10px] font-semibold text-[#2E8B57]">
                              {!item.meetsMinOrder
                                ? `Min order ₹${item.slot.minOrderValue}`
                                : `${item.status} • ${item.remainingCapacity} left`}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          {/* Payment Method Selection (COD Default + Entitlement-Gated Online Payment) */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#17251D] dark:text-[#ECEFED]">
              5. Payment Method
            </p>
            <div className="flex flex-wrap gap-2">
              {settings.codEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Cash on Delivery')}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    paymentMethod === 'Cash on Delivery'
                      ? 'border-[#174D35] bg-[#174D35] text-white'
                      : 'border-[#E6EBE5] bg-white text-[#17251D] dark:border-[#2A302D] dark:bg-[#141816] dark:text-[#ECEFED]'
                  }`}
                >
                  Cash on Delivery (Default)
                </button>
              )}
              {onlinePaymentAvailable && settings.upiEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('UPI')}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    paymentMethod === 'UPI'
                      ? 'border-[#174D35] bg-[#174D35] text-white'
                      : 'border-[#E6EBE5] bg-white text-[#17251D] dark:border-[#2A302D] dark:bg-[#141816] dark:text-[#ECEFED]'
                  }`}
                >
                  UPI
                </button>
              )}
              {onlinePaymentAvailable && settings.cardsEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Card')}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    paymentMethod === 'Card'
                      ? 'border-[#174D35] bg-[#174D35] text-white'
                      : 'border-[#E6EBE5] bg-white text-[#17251D] dark:border-[#2A302D] dark:bg-[#141816] dark:text-[#ECEFED]'
                  }`}
                >
                  Credit / Debit Card
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {checkoutError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-[#D94C4C]">
          {checkoutError}
        </div>
      )}

      {placedOrderId && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-[#174D35]">
          <CheckCircle2 className="h-4 w-4" />
          Order {placedOrderId} confirmed & slot reserved! Visible in Order Management.
        </div>
      )}

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={!serviceability.serviceable}
          className="rounded-xl bg-[#174D35] px-5 py-2 text-xs font-semibold text-white hover:bg-[#123D2A] disabled:opacity-45"
        >
          Place Order & Reserve Capacity
        </button>
      </div>
    </form>
  );
};
