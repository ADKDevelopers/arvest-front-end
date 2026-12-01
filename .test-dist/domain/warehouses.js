"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WAREHOUSE_CONFIG = void 0;
exports.calculateDistanceKm = calculateDistanceKm;
exports.normalizeRadiusToKm = normalizeRadiusToKm;
exports.validateCoordinates = validateCoordinates;
exports.validateRadiusKm = validateRadiusKm;
exports.findOverlappingWarehouses = findOverlappingWarehouses;
exports.checkAddressServiceability = checkAddressServiceability;
exports.WAREHOUSE_CONFIG = {
    minRadiusKm: 0.5,
    maxRadiusKm: 100,
    earthRadiusKm: 6371.0088,
};
const toRadians = (deg) => (deg * Math.PI) / 180;
/**
 * Computes great-circle geographic distance in kilometers using the Haversine formula.
 * Consistent across frontend visualization and authoritative serviceability checks.
 */
function calculateDistanceKm(lat1, lng1, lat2, lng2) {
    const dLat = toRadians(lat2 - lat1);
    const dLng = toRadians(lng2 - lng1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
            Math.cos(toRadians(lat2)) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return exports.WAREHOUSE_CONFIG.earthRadiusKm * c;
}
function normalizeRadiusToKm(value, unit) {
    if (!Number.isFinite(value))
        return NaN;
    const km = unit === 'm' ? value / 1000 : value;
    return Math.round(km * 100) / 100;
}
function validateCoordinates(lat, lng) {
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
        return 'Latitude must be a valid number between -90 and 90.';
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
        return 'Longitude must be a valid number between -180 and 180.';
    }
    return null;
}
function validateRadiusKm(radiusKm) {
    if (!Number.isFinite(radiusKm) || radiusKm <= 0) {
        return 'Delivery radius must be greater than 0 km.';
    }
    if (radiusKm < exports.WAREHOUSE_CONFIG.minRadiusKm) {
        return `Delivery radius must be at least ${exports.WAREHOUSE_CONFIG.minRadiusKm} km.`;
    }
    if (radiusKm > exports.WAREHOUSE_CONFIG.maxRadiusKm) {
        return `Delivery radius cannot exceed ${exports.WAREHOUSE_CONFIG.maxRadiusKm} km.`;
    }
    return null;
}
/**
 * Finds active warehouses whose circular service areas overlap with the target warehouse.
 */
function findOverlappingWarehouses(target, warehouses) {
    return warehouses
        .filter((w) => w.id !== target.id && w.status === 'Active')
        .map((w) => ({
        warehouse: w,
        centerDistanceKm: calculateDistanceKm(target.latitude, target.longitude, w.latitude, w.longitude),
    }))
        .filter(({ warehouse, centerDistanceKm }) => centerDistanceKm < target.deliveryRadiusKm + warehouse.deliveryRadiusKm);
}
/**
 * Deterministic multi-warehouse serviceability check:
 * 1. Validates customer coordinates.
 * 2. Evaluates only Active warehouses.
 * 3. Includes warehouses where Haversine distance <= deliveryRadiusKm.
 * 4. Selects the nearest eligible active warehouse (tie-broken by warehouseCode).
 */
function checkAddressServiceability(customerLat, customerLng, warehouses) {
    const coordError = validateCoordinates(customerLat, customerLng);
    if (coordError) {
        return {
            serviceable: false,
            selectedWarehouse: null,
            distanceKm: null,
            eligibleWarehouses: [],
            nearestWarehouse: null,
            nearestDistanceKm: null,
            message: coordError,
        };
    }
    const activeWarehouses = warehouses.filter((w) => w.status === 'Active');
    if (activeWarehouses.length === 0) {
        return {
            serviceable: false,
            selectedWarehouse: null,
            distanceKm: null,
            eligibleWarehouses: [],
            nearestWarehouse: null,
            nearestDistanceKm: null,
            message: 'Sorry, ArvestCart is not available at this location yet.',
        };
    }
    const allDistances = activeWarehouses
        .map((warehouse) => ({
        warehouse,
        distanceKm: calculateDistanceKm(customerLat, customerLng, warehouse.latitude, warehouse.longitude),
    }))
        .sort((a, b) => {
        if (Math.abs(a.distanceKm - b.distanceKm) > 0.001) {
            return a.distanceKm - b.distanceKm;
        }
        return a.warehouse.warehouseCode.localeCompare(b.warehouse.warehouseCode);
    });
    const eligibleWarehouses = allDistances.filter((m) => m.distanceKm <= m.warehouse.deliveryRadiusKm);
    const nearest = allDistances[0] ?? null;
    if (eligibleWarehouses.length === 0) {
        return {
            serviceable: false,
            selectedWarehouse: null,
            distanceKm: null,
            eligibleWarehouses: [],
            nearestWarehouse: nearest?.warehouse ?? null,
            nearestDistanceKm: nearest ? Math.round(nearest.distanceKm * 100) / 100 : null,
            message: 'Sorry, ArvestCart is not available at this location yet.',
        };
    }
    const selected = eligibleWarehouses[0];
    return {
        serviceable: true,
        selectedWarehouse: selected.warehouse,
        distanceKm: Math.round(selected.distanceKm * 100) / 100,
        eligibleWarehouses,
        nearestWarehouse: selected.warehouse,
        nearestDistanceKm: Math.round(selected.distanceKm * 100) / 100,
        message: `Serviceable via ${selected.warehouse.warehouseName} (${selected.distanceKm.toFixed(2)} km away).`,
    };
}
