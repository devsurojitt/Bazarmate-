import React from 'react';
import { ChevronLeft, BookOpen, Calculator, DollarSign, Scale, ArrowLeftRight } from 'lucide-react';
import { LanguageCode, TranslationSchema } from '../translations';
import IosIconBadge from './IosIconBadge';

interface GuideViewProps {
  language: LanguageCode;
  t: TranslationSchema;
  onBack: () => void;
}

export default function GuideView({ language, t, onBack }: GuideViewProps) {
  const isBn = language === 'bn';
  const isHi = language === 'hi';

  const sections = [
    {
      icon: Calculator,
      color: 'blue' as const,
      title: isBn ? 'ওজন থেকে মূল্য (Standard Mode)' : isHi ? 'वज़न से मूल्य (Standard Mode)' : 'Standard Mode (Weight → Price)',
      formula: t.proofFormula,
      body: t.proofDesc,
      example: 'Example: ₹80/kg × 250g = (80 ÷ 1,000) × 250 = ₹20.00',
    },
    {
      icon: DollarSign,
      color: 'green' as const,
      title: isBn ? 'বাজেট মোড (Budget → Weight)' : isHi ? 'बजट मोड (Budget → Weight)' : 'Budget Mode (Budget → Weight)',
      formula: 'Weight (g) = Budget ÷ (Price/KG ÷ 1,000)',
      body: 'Enter your exact budget and the item rate per kilogram to find out precisely how many kilograms and grams you will receive.',
      example: 'Example: ₹100 budget at ₹80/kg = 1,250g (1 kg 250g)',
    },
    {
      icon: Scale,
      color: 'orange' as const,
      title: isBn ? 'মূল্য তুলনা (Compare Value)' : isHi ? 'मूल्य तुलना (Compare Value)' : 'Compare Value Mode',
      formula: 'Unit Rate (/kg) = (Pack Price ÷ Pack Grams) × 1,000',
      body: 'Compare two different pack sizes and prices side by side to instantly see which pack offers the lower rate per kilogram.',
      example: 'Example: 750g for ₹140 (₹186.67/kg) vs 1.2kg for ₹200 (₹166.67/kg)',
    },
    {
      icon: ArrowLeftRight,
      color: 'indigo' as const,
      title: isBn ? 'ইউনিট কনভার্টার (Unit Converter)' : isHi ? 'इकाई कन्वर्टर (Unit Converter)' : 'Unit Converter Mode',
      formula: '1 kg = 1,000 g · 1 lb = 453.59 g · 1 Mon = 40 kg',
      body: 'Convert seamlessly across metric, imperial, and regional market weights, then send any converted weight directly into the calculator.',
      example: 'Example: 2 lb = 0.9072 kg = 907.18 g',
    },
  ];

  return (
    <div className="max-w-2xl mx-auto w-full flex-1 flex flex-col gap-5 py-2">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1 text-[16px] font-medium text-[#007AFF] dark:text-[#0A84FF] hover:opacity-80 transition-opacity cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={2.2} />
          <span>Settings</span>
        </button>
      </div>

      <div>
        <h2 className="ios-heading-large text-[28px] sm:text-[30px] text-[#000000] dark:text-white">
          {isBn ? 'হিসাবের নিয়ম ও নির্দেশিকা' : isHi ? 'फ़ॉर्मूला और उपयोग गाइड' : 'Formulas & User Guide'}
        </h2>
        <p className="text-[14px] sm:text-[15px] text-[#6B7280] dark:text-[#8E8E93] mt-1 leading-[1.45]">
          {t.proofHeading}
        </p>
      </div>

      <div className="space-y-4">
        {sections.map((item) => (
          <div
            key={item.title}
            className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3"
          >
            <div className="flex items-center gap-3">
              <IosIconBadge icon={item.icon} color={item.color} size="sm" />
              <h3 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                {item.title}
              </h3>
            </div>
            <p className="text-[14px] sm:text-[15px] text-[#3C3C43] dark:text-[#EBEBF5]/90 leading-[1.45]">
              {item.body}
            </p>
            <div className="bg-[#F2F2F7] dark:bg-[#2C2C2E] rounded-[10px] border border-[#E5E5EA] dark:border-[#38383A] p-3 space-y-1">
              <div className="text-[13px] font-mono font-semibold text-[#007AFF] dark:text-[#0A84FF]">
                {item.formula}
              </div>
              <div className="text-[12px] font-mono text-[#6B7280] dark:text-[#8E8E93] tabular-nums">
                {item.example}
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onBack}
        className="w-full min-h-[46px] py-3 px-6 rounded-[12px] ios-btn-primary text-white font-semibold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
      >
        <BookOpen className="w-[18px] h-[18px] text-white" strokeWidth={2} />
        <span>Back to Settings</span>
      </button>
    </div>
  );
}
