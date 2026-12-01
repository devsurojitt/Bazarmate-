import { SavedItem, WeightUnit } from '../types';

export const UNIT_IN_GRAMS: Record<WeightUnit, number> = {
  g: 1,
  kg: 1000,
  mg: 0.001,
  lb: 453.59237,
  oz: 28.349523125,
  mon: 40000,
};

export function calculateWeightPrice(pricePerKg: number, totalGrams: number): number {
  if (!Number.isFinite(pricePerKg) || !Number.isFinite(totalGrams) || pricePerKg <= 0 || totalGrams <= 0) {
    return 0;
  }
  return (pricePerKg / 1000) * totalGrams;
}

export function calculateBudgetWeight(
  pricePerKg: number,
  budget: number
): { totalGrams: number; kg: number; grams: number } {
  if (!Number.isFinite(pricePerKg) || !Number.isFinite(budget) || pricePerKg <= 0 || budget <= 0) {
    return { totalGrams: 0, kg: 0, grams: 0 };
  }
  const totalGrams = budget / (pricePerKg / 1000);
  const kg = Math.floor(totalGrams / 1000);
  const grams = Math.floor(totalGrams % 1000);
  return { totalGrams, kg, grams };
}

export interface ComparisonItemInput {
  price: number;
  grams: number;
}

export interface ComparisonResult {
  pricePerKgA: number | null;
  pricePerKgB: number | null;
  pricePer100gA: number | null;
  pricePer100gB: number | null;
  winner: 'A' | 'B' | 'tie' | null;
  savingsPerKg: number;
  savingsPercent: number;
}

export function calculateUnitComparison(
  itemA: ComparisonItemInput,
  itemB: ComparisonItemInput
): ComparisonResult {
  const validA = Number.isFinite(itemA.price) && Number.isFinite(itemA.grams) && itemA.price > 0 && itemA.grams > 0;
  const validB = Number.isFinite(itemB.price) && Number.isFinite(itemB.grams) && itemB.price > 0 && itemB.grams > 0;

  const pricePerKgA = validA ? (itemA.price / itemA.grams) * 1000 : null;
  const pricePerKgB = validB ? (itemB.price / itemB.grams) * 1000 : null;
  const pricePer100gA = pricePerKgA !== null ? pricePerKgA / 10 : null;
  const pricePer100gB = pricePerKgB !== null ? pricePerKgB / 10 : null;

  if (pricePerKgA === null || pricePerKgB === null) {
    return {
      pricePerKgA,
      pricePerKgB,
      pricePer100gA,
      pricePer100gB,
      winner: null,
      savingsPerKg: 0,
      savingsPercent: 0,
    };
  }

  const diff = Math.abs(pricePerKgA - pricePerKgB);
  if (diff < 0.005) {
    return {
      pricePerKgA,
      pricePerKgB,
      pricePer100gA,
      pricePer100gB,
      winner: 'tie',
      savingsPerKg: 0,
      savingsPercent: 0,
    };
  }

  const winner = pricePerKgA < pricePerKgB ? 'A' : 'B';
  const higher = Math.max(pricePerKgA, pricePerKgB);
  const savingsPercent = higher > 0 ? (diff / higher) * 100 : 0;

  return {
    pricePerKgA,
    pricePerKgB,
    pricePer100gA,
    pricePer100gB,
    winner,
    savingsPerKg: diff,
    savingsPercent,
  };
}

export function convertWeightUnits(value: number, fromUnit: WeightUnit): Record<WeightUnit, number> {
  if (!Number.isFinite(value) || value <= 0) {
    return { kg: 0, g: 0, mg: 0, lb: 0, oz: 0, mon: 0 };
  }
  const grams = value * UNIT_IN_GRAMS[fromUnit];
  return {
    kg: grams / UNIT_IN_GRAMS.kg,
    g: grams / UNIT_IN_GRAMS.g,
    mg: grams / UNIT_IN_GRAMS.mg,
    lb: grams / UNIT_IN_GRAMS.lb,
    oz: grams / UNIT_IN_GRAMS.oz,
    mon: grams / UNIT_IN_GRAMS.mon,
  };
}

export function calculateReceiptTotals(
  items: SavedItem[],
  discountValue: number,
  discountType: 'percent' | 'fixed'
): {
  totalWeightGrams: number;
  subtotal: number;
  discountAmount: number;
  grandTotal: number;
} {
  const safeItems = Array.isArray(items) ? items : [];
  const totalWeightGrams = safeItems.reduce((sum, item) => sum + (item.weightGrams || 0), 0);
  const subtotal = safeItems.reduce((sum, item) => sum + (item.totalPrice || 0), 0);

  const safeDiscount = Number.isFinite(discountValue) && discountValue > 0 ? discountValue : 0;
  let discountAmount = 0;
  if (discountType === 'percent') {
    discountAmount = subtotal * (Math.min(100, safeDiscount) / 100);
  } else {
    discountAmount = Math.min(subtotal, safeDiscount);
  }

  const grandTotal = Math.max(0, subtotal - discountAmount);
  return {
    totalWeightGrams,
    subtotal,
    discountAmount,
    grandTotal,
  };
}
