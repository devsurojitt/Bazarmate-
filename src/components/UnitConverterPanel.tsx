import React, { useState } from 'react';
import { ArrowLeftRight, RotateCcw, Copy, Check } from 'lucide-react';
import { WeightUnit } from '../types';
import { LanguageCode } from '../translations';
import { convertWeightUnits } from '../utils/calculatorMath';
import IosIconBadge from './IosIconBadge';

interface UnitConverterPanelProps {
  language: LanguageCode;
  onApplyGramsToCalculator: (grams: number) => void;
}

const UNITS: { code: WeightUnit; name: string; short: string; note: string }[] = [
  { code: 'kg', name: 'Kilogram', short: 'kg', note: '1,000 grams' },
  { code: 'g', name: 'Gram', short: 'g', note: 'Base metric unit' },
  { code: 'lb', name: 'Pound', short: 'lb', note: '453.59 grams' },
  { code: 'oz', name: 'Ounce', short: 'oz', note: '28.35 grams' },
  { code: 'mg', name: 'Milligram', short: 'mg', note: '0.001 grams' },
  { code: 'mon', name: 'Maund (Mon)', short: 'mon', note: '40 kilograms' },
];

export default function UnitConverterPanel({
  language,
  onApplyGramsToCalculator,
}: UnitConverterPanelProps) {
  const [inputValue, setInputValue] = useState<string>('1');
  const [fromUnit, setFromUnit] = useState<WeightUnit>('kg');
  const [copiedUnit, setCopiedUnit] = useState<WeightUnit | null>(null);

  const isBn = language === 'bn';
  const isHi = language === 'hi';

  const numericVal = parseFloat(inputValue) || 0;
  const converted = convertWeightUnits(numericVal, fromUnit);

  const formatConverted = (val: number) => {
    if (val <= 0) return '0';
    if (val >= 1000) return val.toLocaleString('en-US', { maximumFractionDigits: 2 });
    if (val >= 1) return parseFloat(val.toFixed(4)).toString();
    return parseFloat(val.toFixed(6)).toString();
  };

  const handleCopy = async (unit: WeightUnit, val: number) => {
    try {
      await navigator.clipboard.writeText(`${formatConverted(val)} ${unit}`);
      setCopiedUnit(unit);
      setTimeout(() => setCopiedUnit(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5E5EA] dark:border-[#38383A]">
        <div className="flex items-center gap-3 min-w-0">
          <IosIconBadge icon={ArrowLeftRight} color="indigo" size="sm" />
          <div className="min-w-0">
            <h2 className="ios-section-title text-[16px] sm:text-[17px] text-[#1C1C1E] dark:text-white truncate">
              {isBn ? 'ওজন রূপান্তরকারী' : isHi ? 'वज़न कन्वर्टर' : 'Weight Unit Converter'}
            </h2>
            <p className="text-[12px] text-[#6B7280] dark:text-[#8E8E93] truncate">
              {isBn
                ? 'কেজি, গ্রাম, পাউন্ড, আউন্স ও মণ তাৎক্ষণিক পরিবর্তন করুন'
                : isHi
                ? 'किग्रा, ग्राम, पाउंड और औंस में तुरंत बदलें'
                : 'Convert instantly between kg, g, lb, oz, mg, and mon'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setInputValue('')}
          className="min-h-[38px] flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] text-[14px] font-semibold ios-btn-primary text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-[16px] h-[16px] text-white" strokeWidth={2} />
          <span>{isBn ? 'মুছুন' : isHi ? 'साफ़ करें' : 'Clear'}</span>
        </button>
      </div>

      {/* Input & Unit Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-7">
          <label
            htmlFor="unit-converter-input"
            className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-2"
          >
            {isBn ? 'পরিমাণ লিখুন' : isHi ? 'मान दर्ज करें' : 'Enter Weight Value'}
          </label>
          <input
            id="unit-converter-input"
            type="text"
            inputMode="decimal"
            value={inputValue}
            onChange={(e) => {
              const val = e.target.value;
              if (val === '' || /^\d*\.?\d*$/.test(val)) {
                setInputValue(val);
              }
            }}
            placeholder="0"
            className="w-full min-h-[48px] px-4 py-3 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[12px] text-[16px] font-semibold font-mono text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:bg-white dark:focus:bg-[#1C1C1E] focus:ring-2 focus:ring-[#007AFF] tabular-nums"
          />
        </div>

        <div className="sm:col-span-5">
          <label
            htmlFor="unit-converter-select"
            className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-2"
          >
            {isBn ? 'মূল একক' : isHi ? 'स्रोत इकाई' : 'From Unit'}
          </label>
          <select
            id="unit-converter-select"
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value as WeightUnit)}
            className="w-full min-h-[48px] px-3.5 py-3 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[12px] text-[15px] font-medium text-[#1C1C1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF] cursor-pointer"
          >
            {UNITS.map((u) => (
              <option key={u.code} value={u.code}>
                {u.name} ({u.short})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grouped iOS Conversion Rows */}
      <div className="bg-[#F2F2F7] dark:bg-[#2C2C2E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A] overflow-hidden">
        {UNITS.map((unit) => {
          const val = converted[unit.code];
          const isSource = unit.code === fromUnit;
          return (
            <div
              key={unit.code}
              className="flex items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-[#1C1C1E]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white">
                    {unit.name}
                  </span>
                  {isSource && (
                    <span className="text-[11px] font-semibold text-[#007AFF] dark:text-[#0A84FF]">
                      Input
                    </span>
                  )}
                </div>
                <p className="text-[12px] text-[#6B7280] dark:text-[#8E8E93]">{unit.note}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[15px] font-semibold font-mono text-[#007AFF] dark:text-[#0A84FF] tabular-nums">
                  {formatConverted(val)} {unit.short}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(unit.code, val)}
                  className="w-9 h-9 rounded-[8px] bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C] text-[#6B7280] dark:text-[#8E8E93] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label={`Copy ${unit.name} value`}
                  title="Copy value"
                >
                  {copiedUnit === unit.code ? (
                    <Check className="w-4 h-4 text-[#34C759]" strokeWidth={2.25} />
                  ) : (
                    <Copy className="w-4 h-4" strokeWidth={2} />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Use in Price Calculator CTA */}
      <button
        type="button"
        disabled={converted.g <= 0}
        onClick={() => onApplyGramsToCalculator(converted.g)}
        className="w-full min-h-[46px] py-3 px-5 rounded-[12px] ios-btn-primary text-white font-semibold text-[15px] flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
      >
        <ArrowLeftRight className="w-[18px] h-[18px] text-white" strokeWidth={2} />
        <span>
          {isBn
            ? 'দামের ক্যালকুলেটরে এই ওজন ব্যবহার করুন'
            : isHi
            ? 'मूल्य कैलकुलेटर में इस वज़न का उपयोग करें'
            : 'Use Weight in Price Calculator'}
        </span>
      </button>
    </div>
  );
}
