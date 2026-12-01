"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WEEKDAYS = void 0;
exports.timeToMinutes = timeToMinutes;
exports.formatTime12h = formatTime12h;
exports.getWeekdayName = getWeekdayName;
exports.validateSlotInput = validateSlotInput;
exports.computeSlotStatus = computeSlotStatus;
exports.isSlotPastCutoff = isSlotPastCutoff;
exports.getSlotBookingCounts = getSlotBookingCounts;
exports.getSlotsAvailabilityForDate = getSlotsAvailabilityForDate;
exports.getAvailableDatesForWarehouse = getAvailableDatesForWarehouse;
exports.checkFastDeliveryEligibility = checkFastDeliveryEligibility;
const warehouses_1 = require("./warehouses");
exports.WEEKDAYS = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
];
function timeToMinutes(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m))
        return NaN;
    return h * 60 + m;
}
function formatTime12h(hhmm) {
    const [hRaw, mRaw] = hhmm.split(':').map(Number);
    if (!Number.isFinite(hRaw) || !Number.isFinite(mRaw))
        return hhmm;
    const period = hRaw >= 12 ? 'PM' : 'AM';
    const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
    return `${h12}:${String(mRaw).padStart(2, '0')} ${period}`;
}
function getWeekdayName(dateStr) {
    const d = new Date(`${dateStr}T00:00:00`);
    const dayIdx = d.getDay(); // 0=Sun..6=Sat
    return exports.WEEKDAYS[dayIdx === 0 ? 6 : dayIdx - 1];
}
function validateSlotInput(input, existingSlots, excludeId) {
    if (!input.name.trim())
        return 'Slot name is required.';
    if (!input.warehouseId)
        return 'Please assign this slot to a warehouse.';
    if (input.applicableDays.length === 0)
        return 'Select at least one applicable weekday.';
    const startMin = timeToMinutes(input.startTime);
    const endMin = timeToMinutes(input.endTime);
    if (!Number.isFinite(startMin) || !Number.isFinite(endMin)) {
        return 'Valid start and end times are required.';
    }
    if (startMin >= endMin) {
        return 'Slot start time must be earlier than end time.';
    }
    if (!Number.isFinite(input.capacity) || input.capacity <= 0) {
        return 'Slot capacity must be greater than 0.';
    }
    if (!Number.isFinite(input.cutoffMinutesBefore) || input.cutoffMinutesBefore < 0) {
        return 'Cutoff minutes must be 0 or greater.';
    }
    if (!Number.isFinite(input.deliveryFee) || input.deliveryFee < 0) {
        return 'Delivery fee cannot be negative.';
    }
    if (!Number.isFinite(input.minOrderValue) || input.minOrderValue < 0) {
        return 'Minimum order value cannot be negative.';
    }
    // Detect overlapping time windows on the same warehouse & overlapping weekdays
    const conflict = existingSlots.find((s) => {
        if (s.id === excludeId || s.warehouseId !== input.warehouseId || s.status === 'Disabled') {
            return false;
        }
        const sharesDay = s.applicableDays.some((d) => input.applicableDays.includes(d));
        if (!sharesDay)
            return false;
        const sStart = timeToMinutes(s.startTime);
        const sEnd = timeToMinutes(s.endTime);
        return startMin < sEnd && endMin > sStart;
    });
    if (conflict) {
        return `Time range overlaps with "${conflict.name}" (${formatTime12h(conflict.startTime)} – ${formatTime12h(conflict.endTime)}) on the same warehouse.`;
    }
    return null;
}
function computeSlotStatus(params) {
    if (!params.enabled)
        return 'Disabled';
    if (params.isPastCutoff)
        return 'Expired';
    const remaining = Math.max(0, params.capacity - params.usedCount);
    if (remaining === 0)
        return 'Fully Booked';
    if (remaining <= Math.max(2, Math.ceil(params.capacity * 0.25)))
        return 'Filling Fast';
    return 'Available';
}
function isSlotPastCutoff(slot, deliveryDateStr, now = new Date()) {
    const todayStr = now.toISOString().slice(0, 10);
    if (deliveryDateStr < todayStr)
        return true;
    if (deliveryDateStr > todayStr)
        return false;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const cutoffTarget = timeToMinutes(slot.startTime) - slot.cutoffMinutesBefore;
    return nowMinutes >= cutoffTarget;
}
function getSlotBookingCounts(slotId, warehouseId, deliveryDate, reservations, now = new Date()) {
    let bookedCount = 0;
    let reservedCount = 0;
    const nowIso = now.toISOString();
    for (const r of reservations) {
        if (r.deliverySlotId !== slotId ||
            r.warehouseId !== warehouseId ||
            r.deliveryDate !== deliveryDate) {
            continue;
        }
        if (r.status === 'Booked') {
            bookedCount += 1;
        }
        else if (r.status === 'Reserved' && r.expiresAt > nowIso) {
            reservedCount += 1;
        }
    }
    return { bookedCount, reservedCount };
}
function getSlotsAvailabilityForDate(params) {
    const { warehouseId, deliveryDate, slots, reservations, blackoutDates = [], orderAmount = Infinity, includeDisabled = false, now = new Date(), } = params;
    if (blackoutDates.includes(deliveryDate) && !includeDisabled) {
        return [];
    }
    const weekday = getWeekdayName(deliveryDate);
    return slots
        .filter((s) => {
        if (s.warehouseId !== warehouseId)
            return false;
        if (!includeDisabled && s.status !== 'Active')
            return false;
        return s.applicableDays.includes(weekday);
    })
        .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
        .map((slot) => {
        const { bookedCount, reservedCount } = getSlotBookingCounts(slot.id, warehouseId, deliveryDate, reservations, now);
        const used = bookedCount + reservedCount;
        const pastCutoff = isSlotPastCutoff(slot, deliveryDate, now);
        const status = computeSlotStatus({
            capacity: slot.capacity,
            usedCount: used,
            enabled: slot.status === 'Active',
            isPastCutoff: pastCutoff,
        });
        return {
            slot,
            bookedCount,
            reservedCount,
            remainingCapacity: Math.max(0, slot.capacity - used),
            status,
            isPastCutoff: pastCutoff,
            meetsMinOrder: orderAmount >= slot.minOrderValue,
        };
    });
}
function getAvailableDatesForWarehouse(params) {
    const { warehouse, slots, reservations, fastConfig, now = new Date() } = params;
    if (!warehouse || warehouse.status !== 'Active')
        return [];
    const horizon = Math.max(1, fastConfig.bookingHorizonDays || 5);
    const dates = [];
    for (let offset = 0; offset < horizon; offset++) {
        const d = new Date(now);
        d.setDate(d.getDate() + offset);
        const dateStr = d.toISOString().slice(0, 10);
        if (fastConfig.blackoutDates.includes(dateStr))
            continue;
        const avail = getSlotsAvailabilityForDate({
            warehouseId: warehouse.id,
            deliveryDate: dateStr,
            slots,
            reservations,
            blackoutDates: fastConfig.blackoutDates,
            now,
        });
        if (avail.some((a) => a.status === 'Available' || a.status === 'Filling Fast')) {
            dates.push(dateStr);
        }
    }
    return dates;
}
function checkFastDeliveryEligibility(params) {
    const { customerLat, customerLng, warehouses, fastConfig, orderAmount, now = new Date(), } = params;
    const estimateLabel = `${fastConfig.estimatedMinMins}–${fastConfig.estimatedMaxMins} mins`;
    if (!fastConfig.enabled) {
        return {
            eligible: false,
            reason: 'Fast Delivery is currently disabled.',
            warehouse: null,
            distanceKm: null,
            estimatedWindowLabel: estimateLabel,
            deliveryFee: fastConfig.deliveryFee,
            remainingCapacity: 0,
        };
    }
    const serviceability = (0, warehouses_1.checkAddressServiceability)(customerLat, customerLng, warehouses);
    if (!serviceability.serviceable || !serviceability.selectedWarehouse) {
        return {
            eligible: false,
            reason: serviceability.message,
            warehouse: null,
            distanceKm: null,
            estimatedWindowLabel: estimateLabel,
            deliveryFee: fastConfig.deliveryFee,
            remainingCapacity: 0,
        };
    }
    const wh = serviceability.selectedWarehouse;
    const distKm = serviceability.distanceKm ?? 0;
    if (!fastConfig.warehouseIds.includes(wh.id)) {
        return {
            eligible: false,
            reason: `${wh.warehouseName} does not currently offer Fast Delivery.`,
            warehouse: wh,
            distanceKm: distKm,
            estimatedWindowLabel: estimateLabel,
            deliveryFee: fastConfig.deliveryFee,
            remainingCapacity: 0,
        };
    }
    if (distKm > fastConfig.maxDistanceKm) {
        return {
            eligible: false,
            reason: `Address is ${distKm.toFixed(1)} km away (Fast Delivery limit: ${fastConfig.maxDistanceKm} km).`,
            warehouse: wh,
            distanceKm: distKm,
            estimatedWindowLabel: estimateLabel,
            deliveryFee: fastConfig.deliveryFee,
            remainingCapacity: 0,
        };
    }
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const opStart = timeToMinutes(fastConfig.operatingStartTime);
    const opEnd = timeToMinutes(fastConfig.operatingEndTime);
    const cutoffMin = timeToMinutes(fastConfig.cutoffTime);
    if (nowMin < opStart || nowMin > opEnd || nowMin >= cutoffMin) {
        return {
            eligible: false,
            reason: `Fast Delivery operates ${formatTime12h(fastConfig.operatingStartTime)} – ${formatTime12h(fastConfig.operatingEndTime)} (cutoff ${formatTime12h(fastConfig.cutoffTime)}).`,
            warehouse: wh,
            distanceKm: distKm,
            estimatedWindowLabel: estimateLabel,
            deliveryFee: fastConfig.deliveryFee,
            remainingCapacity: 0,
        };
    }
    if (orderAmount < fastConfig.minOrderValue) {
        return {
            eligible: false,
            reason: `Minimum order value for Fast Delivery is ₹${fastConfig.minOrderValue}.`,
            warehouse: wh,
            distanceKm: distKm,
            estimatedWindowLabel: estimateLabel,
            deliveryFee: fastConfig.deliveryFee,
            remainingCapacity: Math.max(0, fastConfig.capacityPerHour - fastConfig.bookedThisHour),
        };
    }
    const remaining = Math.max(0, fastConfig.capacityPerHour - fastConfig.bookedThisHour);
    if (remaining <= 0) {
        return {
            eligible: false,
            reason: 'Fast Delivery capacity for the current hour is full.',
            warehouse: wh,
            distanceKm: distKm,
            estimatedWindowLabel: estimateLabel,
            deliveryFee: fastConfig.deliveryFee,
            remainingCapacity: 0,
        };
    }
    return {
        eligible: true,
        warehouse: wh,
        distanceKm: distKm,
        estimatedWindowLabel: estimateLabel,
        deliveryFee: fastConfig.deliveryFee,
        remainingCapacity: remaining,
    };
}
