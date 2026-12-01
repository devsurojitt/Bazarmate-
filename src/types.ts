/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Currency {
  code: string;
  symbol: string;
  name: string;
}

export interface SavedItem {
  id: string;
  name: string;
  pricePerKg: number;
  weightGrams: number;
  totalPrice: number;
  timestamp: string;
}

export interface WeightPreset {
  label: string;
  value: number;
  icon?: string;
}

export interface ItemPreset {
  name: string;
  pricePerKg: number;
  category: string;
  icon: string;
}

export type WeightUnit = 'kg' | 'g' | 'lb' | 'oz' | 'mg' | 'mon';

export type CalculatorMode = 'standard' | 'budget' | 'compare' | 'converter';

export type AppTab = 'calculator' | 'market' | 'receipt' | 'settings';

export type SettingsSubPage = 'root' | 'support' | 'guide' | 'about';

export interface SavedReceiptSnapshot {
  id: string;
  title: string;
  createdAt: string;
  currencyCode: string;
  currencySymbol: string;
  items: SavedItem[];
  totalWeightGrams: number;
  subtotal: number;
  discountAmount: number;
  grandTotal: number;
}

