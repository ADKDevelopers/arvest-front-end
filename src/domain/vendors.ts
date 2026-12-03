import { Farmer } from '../types';

export type VendorDatePreset = 'all' | 'today' | '7d' | '30d' | 'month' | 'custom';

export function filterVendors(
  vendors: Farmer[],
  {
    search,
    datePreset,
    customFrom,
    customTo,
    referenceDate = new Date('2026-11-26T00:00:00'),
  }: {
    search: string;
    datePreset: VendorDatePreset;
    customFrom?: string;
    customTo?: string;
    referenceDate?: Date;
  }
): Farmer[] {
  const q = search.trim().toLowerCase();
  const refIso = referenceDate.toISOString().slice(0, 10);

  return vendors.filter((f) => {
    if (
      q &&
      !f.name.toLowerCase().includes(q) &&
      !(f.village || '').toLowerCase().includes(q) &&
      !f.district.toLowerCase().includes(q)
    ) {
      return false;
    }

    if (datePreset === 'all') return true;

    const joined = new Date(f.joinedDate);
    const diffDays = (referenceDate.getTime() - joined.getTime()) / (1000 * 60 * 60 * 24);

    if (datePreset === 'today') return f.joinedDate === refIso;
    if (datePreset === '7d') return diffDays >= 0 && diffDays <= 7;
    if (datePreset === '30d') return diffDays >= 0 && diffDays <= 30;
    if (datePreset === 'month') {
      return (
        joined.getMonth() === referenceDate.getMonth() &&
        joined.getFullYear() === referenceDate.getFullYear()
      );
    }
    if (datePreset === 'custom') {
      if (customFrom && f.joinedDate < customFrom) return false;
      if (customTo && f.joinedDate > customTo) return false;
    }
    return true;
  });
}

const INDIAN_VEHICLE_REGEX = /^[A-Z]{2}[\s-]?\d{1,2}[\s-]?[A-Z]{1,3}[\s-]?\d{4}$/;

export function validateIndianVehicleNumber(value: string): boolean {
  return INDIAN_VEHICLE_REGEX.test(value.trim().toUpperCase());
}
