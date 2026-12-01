import React, { useState } from 'react';
import { Scale, RotateCcw, CheckCircle2, ArrowRight } from 'lucide-react';
import { Currency } from '../types';
import { LanguageCode } from '../translations';
import { calculateUnitComparison } from '../utils/calculatorMath';
import IosIconBadge from './IosIconBadge';

interface CompareModePanelProps {
  currency: Currency;
  language: LanguageCode;
  onUsePriceInCalculator: (pricePerKg: number) => void;
}

export default function CompareModePanel({
  currency,
  language,
  onUsePriceInCalculator,
}: CompareModePanelProps) {
  const [priceA, setPriceA] = useState<string>('');
  const [weightA, setWeightA] = useState<string>('');
  const [unitA, setUnitA] = useState<'g' | 'kg'>('g');

  const [priceB, setPriceB] = useState<string>('');
  const [weightB, setWeightB] = useState<string>('');
  const [unitB, setUnitB] = useState<'g' | 'kg'>('kg');

  const isBn = language === 'bn';
  const isHi = language === 'hi';

  const gramsA = (parseFloat(weightA) || 0) * (unitA === 'kg' ? 1000 : 1);
  const gramsB = (parseFloat(weightB) || 0) * (unitB === 'kg' ? 1000 : 1);
  const numPriceA = parseFloat(priceA) || 0;
  const numPriceB = parseFloat(priceB) || 0;

  const result = calculateUnitComparison(
    { price: numPriceA, grams: gramsA },
    { price: numPriceB, grams: gramsB }
  );

  const handleClear = () => {
    setPriceA('');
    setWeightA('');
    setPriceB('');
    setWeightB('');
  };

  const handleSanitizedInput = (val: string, setter: (v: string) => void) => {
    if (val === '' || /^\d*\.?\d*$/.test(val)) {
      setter(val);
    }
  };

  const title = isBn ? 'মূল্য তুলনা মোড' : isHi ? 'मूल्य तुलना मोड' : 'Compare Value';
  const clearLabel = isBn ? 'মুছুন' : isHi ? 'साफ़ करें' : 'Clear';

  const winnerPricePerKg =
    result.winner === 'A'
      ? result.pricePerKgA
      : result.winner === 'B'
      ? result.pricePerKgB
      : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5E5EA] dark:border-[#38383A]">
        <div className="flex items-center gap-3 min-w-0">
          <IosIconBadge icon={Scale} color="orange" size="sm" />
          <div className="min-w-0">
            <h2 className="ios-section-title text-[16px] sm:text-[17px] text-[#1C1C1E] dark:text-white truncate">
              {title}
            </h2>
            <p className="text-[12px] text-[#6B7280] dark:text-[#8E8E93] truncate">
              {isBn
                ? 'দুটি প্যাকেটের মধ্যে কোনটি সাশ্রয়ী তা দেখুন'
                : isHi
                ? 'दोनों पैक में कौन सा सस्ता है देखें'
                : 'Find which pack offers the lower price per kg'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="min-h-[38px] flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] text-[14px] font-semibold ios-btn-primary text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-[16px] h-[16px] text-white" strokeWidth={2} />
          <span>{clearLabel}</span>
        </button>
      </div>

      {/* Item A & Item B Grouped Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Option A */}
        <div
          className={`rounded-[14px] p-4 border transition-colors ${
            result.winner === 'A'
              ? 'bg-[#34C759]/8 border-[#34C759]'
              : 'bg-[#F2F2F7] dark:bg-[#2C2C2E] border-[#E5E5EA] dark:border-[#38383A]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
              {isBn ? 'অপশন A' : isHi ? 'विकल्प A' : 'Option A'}
            </span>
            {result.winner === 'A' && (
              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#248A3D] dark:text-[#30D158]">
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.25} />
                <span>{isBn ? 'সেরা ডিল' : isHi ? 'बेहतर डील' : 'Best Deal'}</span>
              </span>
            )}
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="compare-price-a"
                className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-1.5"
              >
                {isBn ? 'প্যাকেটের দাম' : isHi ? 'पैक की कीमत' : 'Pack Price'}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] font-mono text-[#6B7280] dark:text-[#8E8E93]">
                  {currency.symbol}
                </span>
                <input
                  id="compare-price-a"
                  type="text"
                  inputMode="decimal"
                  value={priceA}
                  onChange={(e) => handleSanitizedInput(e.target.value, setPriceA)}
                  placeholder="0.00"
                  className="w-full min-h-[44px] pl-8 pr-3 py-2 bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[15px] font-mono font-medium text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="compare-weight-a"
                className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-1.5"
              >
                {isBn ? 'ওজন' : isHi ? 'वज़न' : 'Weight'}
              </label>
              <div className="flex gap-1.5">
                <input
                  id="compare-weight-a"
                  type="text"
                  inputMode="decimal"
                  value={weightA}
                  onChange={(e) => handleSanitizedInput(e.target.value, setWeightA)}
                  placeholder="500"
                  className="flex-1 min-w-0 min-h-[44px] px-3 py-2 bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[15px] font-mono font-medium text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF] tabular-nums"
                />
                <div className="flex bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] p-0.5 rounded-[10px] shrink-0">
                  {(['g', 'kg'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUnitA(u)}
                      className={`min-h-[38px] px-2.5 rounded-[8px] text-[13px] font-semibold transition-colors cursor-pointer ${
                        unitA === u
                          ? 'bg-[#007AFF] dark:bg-[#0A84FF] text-white'
                          : 'text-[#6B7280] dark:text-[#8E8E93]'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E5E5EA] dark:border-[#38383A] flex items-center justify-between text-[13px]">
              <span className="text-[#6B7280] dark:text-[#8E8E93]">
                {isBn ? 'প্রতি কেজি' : isHi ? 'प्रति किग्रा' : 'Per 1 kg'}
              </span>
              <span className="font-mono font-semibold text-[#1C1C1E] dark:text-white tabular-nums">
                {result.pricePerKgA !== null
                  ? `${currency.symbol}${result.pricePerKgA.toFixed(2)}`
                  : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Option B */}
        <div
          className={`rounded-[14px] p-4 border transition-colors ${
            result.winner === 'B'
              ? 'bg-[#34C759]/8 border-[#34C759]'
              : 'bg-[#F2F2F7] dark:bg-[#2C2C2E] border-[#E5E5EA] dark:border-[#38383A]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
              {isBn ? 'অপশন B' : isHi ? 'विकल्प B' : 'Option B'}
            </span>
            {result.winner === 'B' && (
              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#248A3D] dark:text-[#30D158]">
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.25} />
                <span>{isBn ? 'সেরা ডিল' : isHi ? 'बेहतर डील' : 'Best Deal'}</span>
              </span>
            )}
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="compare-price-b"
                className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-1.5"
              >
                {isBn ? 'প্যাকেটের দাম' : isHi ? 'पैक की कीमत' : 'Pack Price'}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] font-mono text-[#6B7280] dark:text-[#8E8E93]">
                  {currency.symbol}
                </span>
                <input
                  id="compare-price-b"
                  type="text"
                  inputMode="decimal"
                  value={priceB}
                  onChange={(e) => handleSanitizedInput(e.target.value, setPriceB)}
                  placeholder="0.00"
                  className="w-full min-h-[44px] pl-8 pr-3 py-2 bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[15px] font-mono font-medium text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="compare-weight-b"
                className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-1.5"
              >
                {isBn ? 'ওজন' : isHi ? 'वज़न' : 'Weight'}
              </label>
              <div className="flex gap-1.5">
                <input
                  id="compare-weight-b"
                  type="text"
                  inputMode="decimal"
                  value={weightB}
                  onChange={(e) => handleSanitizedInput(e.target.value, setWeightB)}
                  placeholder="1.5"
                  className="flex-1 min-w-0 min-h-[44px] px-3 py-2 bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[15px] font-mono font-medium text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF] tabular-nums"
                />
                <div className="flex bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] p-0.5 rounded-[10px] shrink-0">
                  {(['g', 'kg'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUnitB(u)}
                      className={`min-h-[38px] px-2.5 rounded-[8px] text-[13px] font-semibold transition-colors cursor-pointer ${
                        unitB === u
                          ? 'bg-[#007AFF] dark:bg-[#0A84FF] text-white'
                          : 'text-[#6B7280] dark:text-[#8E8E93]'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E5E5EA] dark:border-[#38383A] flex items-center justify-between text-[13px]">
              <span className="text-[#6B7280] dark:text-[#8E8E93]">
                {isBn ? 'প্রতি কেজি' : isHi ? 'प्रति किग्रा' : 'Per 1 kg'}
              </span>
              <span className="font-mono font-semibold text-[#1C1C1E] dark:text-white tabular-nums">
                {result.pricePerKgB !== null
                  ? `${currency.symbol}${result.pricePerKgB.toFixed(2)}`
                  : '—'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Verdict Banner */}
      <div
        className={`rounded-[16px] p-5 transition-colors ${
          result.winner && result.winner !== 'tie'
            ? 'bg-[#34C759] text-white'
            : 'bg-[#007AFF] dark:bg-[#0A84FF] text-white'
        }`}
      >
        <span className="text-[12px] font-medium text-white/85 uppercase tracking-[0.04em] block mb-1">
          {isBn ? 'তুলনার ফলাফল' : isHi ? 'तुलना परिणाम' : 'Comparison Verdict'}
        </span>
        {result.winner === null ? (
          <p className="text-[15px] text-white/95 leading-[1.45]">
            {isBn
              ? 'কোনটি সস্তা তা দেখতে উভয় অপশনের দাম ও ওজন লিখুন।'
              : isHi
              ? 'बेहतर सौदा देखने के लिए दोनों विकल्पों की कीमत और वज़न दर्ज करें।'
              : 'Enter both pack prices and weights to see which option saves more per kilogram.'}
          </p>
        ) : result.winner === 'tie' ? (
          <p className="text-[18px] font-bold">
            {isBn
              ? 'উভয় অপশনের প্রতি কেজি দাম সমান!'
              : isHi
              ? 'दोनों विकल्पों की प्रति किग्रा कीमत समान है!'
              : 'Both options cost the exact same per kg.'}
          </p>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em]">
                {result.winner === 'A'
                  ? isBn ? 'অপশন A সাশ্রয়ী' : isHi ? 'विकल्प A बेहतर है' : 'Option A is Better Value'
                  : isBn ? 'অপশন B সাশ্রয়ী' : isHi ? 'विकल्प B बेहतर है' : 'Option B is Better Value'}
              </div>
              <p className="text-[14px] text-white/90 mt-0.5 tabular-nums">
                Saves {currency.symbol}{result.savingsPerKg.toFixed(2)}/kg ({result.savingsPercent.toFixed(1)}% cheaper)
              </p>
            </div>
            {winnerPricePerKg !== null && (
              <button
                type="button"
                onClick={() => onUsePriceInCalculator(Number(winnerPricePerKg.toFixed(2)))}
                className="min-h-[42px] px-4 py-2 rounded-[10px] bg-white/20 hover:bg-white/30 text-white text-[14px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{isBn ? 'ক্যালকুলেটরে ব্যবহার করুন' : isHi ? 'कैलकुलेटर में उपयोग करें' : 'Use in Calculator'}</span>
                <ArrowRight className="w-4 h-4 text-white" strokeWidth={2} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
