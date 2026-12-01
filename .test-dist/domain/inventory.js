"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computeStockAdjustment = computeStockAdjustment;
exports.getRecommendedRestock = getRecommendedRestock;
function computeStockAdjustment(product, type, quantity) {
    const isAddition = type === 'Stock received' || type === 'Returned stock';
    const delta = isAddition ? Math.abs(quantity) : -Math.abs(quantity);
    const newStock = Math.max(0, product.stockQuantity + delta);
    const nextStatus = newStock === 0
        ? 'Out of Stock'
        : product.status === 'Out of Stock'
            ? 'Active'
            : product.status;
    return {
        delta,
        previousStock: product.stockQuantity,
        newStock,
        nextStatus,
        isAvailable: newStock > 0,
    };
}
function getRecommendedRestock(stockQuantity, minStockAlert) {
    return Math.max(20, minStockAlert * 2 - stockQuantity);
}
