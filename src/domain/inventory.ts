import { AdjustmentType, Product } from '../types';

export interface StockAdjustmentResult {
  delta: number;
  previousStock: number;
  newStock: number;
  nextStatus: Product['status'];
  isAvailable: boolean;
}

export function computeStockAdjustment(
  product: Pick<Product, 'stockQuantity' | 'status'>,
  type: AdjustmentType,
  quantity: number
): StockAdjustmentResult {
  const isAddition = type === 'Stock received' || type === 'Returned stock';
  const delta = isAddition ? Math.abs(quantity) : -Math.abs(quantity);
  const newStock = Math.max(0, product.stockQuantity + delta);
  const nextStatus: Product['status'] =
    newStock === 0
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

export function getRecommendedRestock(stockQuantity: number, minStockAlert: number): number {
  return Math.max(20, minStockAlert * 2 - stockQuantity);
}
