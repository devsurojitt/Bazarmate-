/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Currency } from '../types';
import { TranslationSchema } from '../translations';
import { ChevronDown, Layers } from 'lucide-react';
import IosIconBadge from './IosIconBadge';

interface PriceBreakdownProps {
  pricePerKg: number;
  currency: Currency;
  t: TranslationSchema;
}

export default function PriceBreakdown({ pricePerKg, currency, t }: PriceBreakdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!pricePerKg || pricePerKg <= 0) {
    return (
      <div className="bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[16px] p-4 sm:p-5 flex items-center gap-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <IosIconBadge icon={Layers} color="indigo" size="sm" />
        <div className="min-w-0">
          <h3 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white leading-snug">
            {t.unitMatrixHeading}
          </h3>
          <p className="text-[14px] text-[#6B7280] dark:text-[#8E8E93] leading-[1.45] mt-0.5">
            {t.unitMatrixPrompt}
          </p>
        </div>
      </div>
    );
  }

  const referenceWeights = [
    { label: t.weightLabels.pinch, weight: 1 },
    { label: t.weightLabels.smallSpice, weight: 10 },
    { label: t.weightLabels.nuts, weight: 100 },
    { label: t.weightLabels.quarter, weight: 250 },
    { label: t.weightLabels.half, weight: 500 },
    { label: t.weightLabels.whole, weight: 1000 },
  ];

  const isBn = t.presetActive === 'প্রিসেট';
  const isHi = t.presetActive === 'प्रीसेट';

  return (
    <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden transition-colors">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full min-h-[56px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F2F2F7]/60 dark:hover:bg-[#2C2C2E]/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
      >
        <div className="flex items-center gap-3 min-w-0">
          <IosIconBadge icon={Layers} color="indigo" size="sm" />
          <div className="min-w-0">
            <h3 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white leading-snug truncate">
              {t.unitMatrixHeading}
            </h3>
            <p className="text-[13px] font-normal text-[#6B7280] dark:text-[#8E8E93] tabular-nums truncate">
              {t.unitMatrixBasedOn} {currency.symbol}{pricePerKg.toFixed(2)}/{isBn ? 'কেজি' : isHi ? 'किग्रा' : 'kg'}
            </p>
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-[#C7C7CC] dark:text-[#8E8E93] shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          strokeWidth={2}
        />
      </button>

      {isOpen && (
        <div className="border-t border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
          {referenceWeights.map((ref) => {
            const cost = (pricePerKg / 1000) * ref.weight;
            return (
              <div
                key={ref.weight}
                className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-white dark:bg-[#1C1C1E]"
              >
                <span className="text-[15px] font-normal text-[#1C1C1E] dark:text-white min-w-0">
                  {ref.label}
                </span>
                <span className="text-[15px] font-semibold font-mono text-[#007AFF] dark:text-[#0A84FF] tabular-nums shrink-0">
                  {currency.symbol}
                  {cost >= 0.01 ? cost.toFixed(2) : cost.toFixed(4)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
