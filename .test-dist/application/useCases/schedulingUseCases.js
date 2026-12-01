"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateCreateSlotUseCase = validateCreateSlotUseCase;
exports.checkSlotReservableUseCase = checkSlotReservableUseCase;
const scheduling_1 = require("../../domain/scheduling");
function validateCreateSlotUseCase(input, existingSlots, excludeId) {
    const err = (0, scheduling_1.validateSlotInput)(input, existingSlots, excludeId);
    if (err)
        return { ok: false, error: err };
    return { ok: true };
}
function checkSlotReservableUseCase(params) {
    const avail = (0, scheduling_1.getSlotsAvailabilityForDate)({
        warehouseId: params.warehouseId,
        deliveryDate: params.deliveryDate,
        slots: params.slots,
        reservations: params.reservations,
    }).find((a) => a.slot.id === params.deliverySlotId);
    if (!avail) {
        return { ok: false, error: 'Selected delivery slot is not available for this warehouse/date.' };
    }
    if (avail.status === 'Expired') {
        return { ok: false, error: 'Order cutoff time for this slot has passed.' };
    }
    if (avail.remainingCapacity <= 0 || avail.status === 'Fully Booked') {
        return { ok: false, error: 'This delivery slot just filled up. Please choose another slot.' };
    }
    return { ok: true };
}
