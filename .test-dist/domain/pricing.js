"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateMarginPercent = calculateMarginPercent;
exports.calculateDiscountAmount = calculateDiscountAmount;
exports.isOfferCurrentlyActive = isOfferCurrentlyActive;
/**
 * Computes profit margin percentage relative to selling price.
 */
function calculateMarginPercent(purchasePrice, sellingPrice) {
    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0)
        return 0;
    return Number((((sellingPrice - purchasePrice) / sellingPrice) * 100).toFixed(1));
}
/**
 * Computes discount amount in INR for a given subtotal and offer rule.
 */
function calculateDiscountAmount(params) {
    const { subtotal, discountType, discountValue, minOrderAmount = 0, maxDiscount } = params;
    if (!Number.isFinite(subtotal) || subtotal <= 0 || subtotal < minOrderAmount)
        return 0;
    const rawDiscount = discountType === 'Percentage' ? (subtotal * discountValue) / 100 : discountValue;
    const capped = maxDiscount !== undefined && maxDiscount > 0 ? Math.min(rawDiscount, maxDiscount) : rawDiscount;
    return Math.max(0, Math.min(subtotal, Math.round(capped * 100) / 100));
}
function isOfferCurrentlyActive(offer, now = new Date()) {
    if (!offer.isActive)
        return false;
    if (offer.usageLimit > 0 && offer.usageCount >= offer.usageLimit)
        return false;
    const todayStr = now.toISOString().slice(0, 10);
    if (offer.startDate && todayStr < offer.startDate)
        return false;
    if (offer.endDate && todayStr > offer.endDate)
        return false;
    return true;
}
