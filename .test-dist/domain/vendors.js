"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.filterVendors = filterVendors;
exports.validateIndianVehicleNumber = validateIndianVehicleNumber;
function filterVendors(vendors, { search, datePreset, customFrom, customTo, referenceDate = new Date('2026-11-26T00:00:00'), }) {
    const q = search.trim().toLowerCase();
    const refIso = referenceDate.toISOString().slice(0, 10);
    return vendors.filter((f) => {
        if (q &&
            !f.name.toLowerCase().includes(q) &&
            !f.village.toLowerCase().includes(q) &&
            !f.district.toLowerCase().includes(q)) {
            return false;
        }
        if (datePreset === 'all')
            return true;
        const joined = new Date(f.joinedDate);
        const diffDays = (referenceDate.getTime() - joined.getTime()) / (1000 * 60 * 60 * 24);
        if (datePreset === 'today')
            return f.joinedDate === refIso;
        if (datePreset === '7d')
            return diffDays >= 0 && diffDays <= 7;
        if (datePreset === '30d')
            return diffDays >= 0 && diffDays <= 30;
        if (datePreset === 'month') {
            return (joined.getMonth() === referenceDate.getMonth() &&
                joined.getFullYear() === referenceDate.getFullYear());
        }
        if (datePreset === 'custom') {
            if (customFrom && f.joinedDate < customFrom)
                return false;
            if (customTo && f.joinedDate > customTo)
                return false;
        }
        return true;
    });
}
const INDIAN_VEHICLE_REGEX = /^[A-Z]{2}[\s-]?\d{1,2}[\s-]?[A-Z]{1,3}[\s-]?\d{4}$/;
function validateIndianVehicleNumber(value) {
    return INDIAN_VEHICLE_REGEX.test(value.trim().toUpperCase());
}
