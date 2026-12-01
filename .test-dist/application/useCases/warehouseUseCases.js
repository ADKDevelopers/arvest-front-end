"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateNewWarehouseUseCase = validateNewWarehouseUseCase;
const warehouses_1 = require("../../domain/warehouses");
function validateNewWarehouseUseCase(input, existingWarehouses) {
    const normalizedCode = input.warehouseCode.trim().toUpperCase();
    if (!input.warehouseName.trim() || !normalizedCode) {
        return { ok: false, error: 'Warehouse name and code are required.' };
    }
    if (existingWarehouses.some((w) => w.warehouseCode.toUpperCase() === normalizedCode)) {
        return { ok: false, error: `Warehouse code "${normalizedCode}" already exists.` };
    }
    const coordErr = (0, warehouses_1.validateCoordinates)(input.latitude, input.longitude);
    if (coordErr)
        return { ok: false, error: coordErr };
    const radErr = (0, warehouses_1.validateRadiusKm)(input.deliveryRadiusKm);
    if (radErr)
        return { ok: false, error: radErr };
    return { ok: true, normalizedCode };
}
