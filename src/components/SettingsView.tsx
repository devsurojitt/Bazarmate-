import React, { useState } from 'react';
import {
  Coins,
  Globe,
  Sun,
  Moon,
  Monitor,
  Receipt,
  Headphones,
  BookOpen,
  ShieldCheck,
  FileText,
  Cookie,
  User as UserIcon,
  Share2,
  ChevronRight,
  Check,
  Calculator,
  DollarSign,
  Scale,
  ArrowLeftRight,
} from 'lucide-react';
import { User } from '../lib/firebase';
import { CalculatorMode, Currency, SettingsSubPage } from '../types';
import { LanguageCode, TranslationSchema } from '../translations';
import IosIconBadge from './IosIconBadge';
import AuthButton from './AuthButton';

interface SettingsViewProps {
  user: User | null;
  authLoading: boolean;
  theme: 'system' | 'light' | 'dark';
  onChangeTheme: (theme: 'system' | 'light' | 'dark') => void;
  selectedCurrency: Currency;
  currencies: Currency[];
  onChangeCurrency: (currency: Currency) => void;
  selectedLanguage: LanguageCode;
  languages: { code: LanguageCode; label: string }[];
  onChangeLanguage: (lang: LanguageCode) => void;
  calcMode: CalculatorMode;
  onChangeCalcMode: (mode: CalculatorMode) => void;
  t: TranslationSchema;
  onOpenReceiptSettings: () => void;
  onOpenLegal: (tab: 'terms' | 'privacy' | 'cookies') => void;
  onNavigateSubPage: (subPage: SettingsSubPage) => void;
  onShare: () => void;
}

export default function SettingsView({
  user,
  authLoading,
  theme,
  onChangeTheme,
  selectedCurrency,
  currencies,
  onChangeCurrency,
  selectedLanguage,
  languages,
  onChangeLanguage,
  calcMode,
  onChangeCalcMode,
  t,
  onOpenReceiptSettings,
  onOpenLegal,
  onNavigateSubPage,
  onShare,
}: SettingsViewProps) {
  const [expandedPicker, setExpandedPicker] = useState<'currency' | 'language' | 'mode' | null>(null);

  const isBn = selectedLanguage === 'bn';
  const isHi = selectedLanguage === 'hi';

  const modeLabels: Record<CalculatorMode, string> = {
    standard: isBn ? 'ওজন → মূল্য' : isHi ? 'वज़न → मूल्य' : 'Weight → Price',
    budget: isBn ? 'বাজেট মোড' : isHi ? 'बजट मोड' : 'Budget Mode',
    compare: isBn ? 'তুলনা মোড' : isHi ? 'तुलना मोड' : 'Compare Value',
    converter: isBn ? 'ইউনিট কনভার্টার' : isHi ? 'यूनिट कन्वर्टर' : 'Unit Converter',
  };

  return (
    <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col gap-6 py-2">
      {/* Large SF Pro Display Page Heading */}
      <div>
        <h2 className="ios-heading-large text-[28px] sm:text-[30px] text-[#000000] dark:text-white">
          {isBn ? 'সেটিংস' : isHi ? 'सेटिंग्स' : 'Settings'}
        </h2>
        <p className="text-[14px] sm:text-[15px] text-[#6B7280] dark:text-[#8E8E93] mt-1 leading-[1.45]">
          {isBn
            ? 'অ্যাকাউন্ট, মুদ্রা, ভাষা, থিম এবং সহায়তা পরিচালনা করুন।'
            : isHi
            ? 'अकाउंट, मुद्रा, भाषा, थीम और सहायता सेटिंग्स प्रबंधित करें।'
            : 'Manage cloud sync, currency, language, appearance, receipt layout, and support.'}
        </p>
      </div>

      {/* Section 1: Account & Cloud Sync */}
      <div>
        <span className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] px-1 mb-2 block">
          {isBn ? 'অ্যাকাউন্ট ও ক্লাউড সিঙ্ক' : isHi ? 'अकाउंट और क्लाउड सिंक' : 'Account & Cloud Sync'}
        </span>
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="w-12 h-12 rounded-full object-cover border border-[#E5E5EA] dark:border-[#38383A] shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <IosIconBadge icon={UserIcon} color="blue" size="md" />
            )}
            <div className="min-w-0">
              <h3 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white truncate">
                {user ? user.displayName || 'Signed In User' : 'BazarMate Cloud Sync'}
              </h3>
              <p className="text-[13px] text-[#6B7280] dark:text-[#8E8E93] truncate">
                {user
                  ? user.email || 'Syncing saved calculations & custom items'
                  : 'Sign in with Google to sync receipts and custom market prices'}
              </p>
            </div>
          </div>
          <div className="shrink-0 self-start sm:self-center">
            <AuthButton user={user} loading={authLoading} />
          </div>
        </div>
      </div>

      {/* Section 2: General & Appearance */}
      <div>
        <span className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] px-1 mb-2 block">
          {isBn ? 'পছন্দসমূহ' : isHi ? 'प्राथमिकताएँ' : 'Preferences'}
        </span>
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {/* Appearance / Theme Row */}
          <div className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <IosIconBadge icon={Sun} color="orange" size="sm" />
              <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white">
                {isBn ? 'থিম' : isHi ? 'थीम' : 'Appearance'}
              </span>
            </div>
            <div className="inline-flex bg-[#F2F2F7] dark:bg-[#2C2C2E] p-1 rounded-[10px] border border-[#E5E5EA] dark:border-[#38383A] self-start sm:self-auto">
              {(['system', 'light', 'dark'] as const).map((opt) => {
                const isActive = theme === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onChangeTheme(opt)}
                    className={`min-h-[34px] px-3 py-1 rounded-[8px] text-[13px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white font-semibold shadow-sm'
                        : 'text-[#6B7280] dark:text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white'
                    }`}
                  >
                    {opt === 'system' && <Monitor className="w-3.5 h-3.5" strokeWidth={2} />}
                    {opt === 'light' && <Sun className="w-3.5 h-3.5" strokeWidth={2} />}
                    {opt === 'dark' && <Moon className="w-3.5 h-3.5" strokeWidth={2} />}
                    <span>
                      {opt === 'system'
                        ? t.themeOptions.system
                        : opt === 'light'
                        ? t.themeOptions.light
                        : t.themeOptions.dark}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Calculator Mode Row */}
          <div>
            <button
              type="button"
              onClick={() => setExpandedPicker(expandedPicker === 'mode' ? null : 'mode')}
              className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <IosIconBadge icon={Calculator} color="blue" size="sm" />
                <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                  {isBn ? 'ক্যালকুলেটর মোড' : isHi ? 'कैलकुलेटर मोड' : 'Calculator Mode'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[14px] text-[#6B7280] dark:text-[#8E8E93]">
                  {modeLabels[calcMode]}
                </span>
                <ChevronRight
                  className={`w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] transition-transform ${
                    expandedPicker === 'mode' ? 'rotate-90' : ''
                  }`}
                  strokeWidth={2}
                />
              </div>
            </button>
            {expandedPicker === 'mode' && (
              <div className="bg-[#F2F2F7]/70 dark:bg-[#2C2C2E]/60 border-t border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                {(
                  [
                    { id: 'standard', icon: Calculator },
                    { id: 'budget', icon: DollarSign },
                    { id: 'compare', icon: Scale },
                    { id: 'converter', icon: ArrowLeftRight },
                  ] as const
                ).map((m) => {
                  const active = calcMode === m.id;
                  const IconComp = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onChangeCalcMode(m.id);
                        setExpandedPicker(null);
                      }}
                      className={`w-full min-h-[44px] px-5 py-2.5 flex items-center justify-between text-[14px] cursor-pointer transition-colors ${
                        active
                          ? 'text-[#007AFF] dark:text-[#0A84FF] font-semibold'
                          : 'text-[#3C3C43] dark:text-[#EBEBF5] hover:bg-white/60 dark:hover:bg-[#3A3A3C]/50'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <IconComp className="w-4 h-4" strokeWidth={2} />
                        <span>{modeLabels[m.id]}</span>
                      </span>
                      {active && <Check className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF]" strokeWidth={2.5} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Currency Selector Row */}
          <div>
            <button
              type="button"
              onClick={() => setExpandedPicker(expandedPicker === 'currency' ? null : 'currency')}
              className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <IosIconBadge icon={Coins} color="green" size="sm" />
                <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                  {t.currencyLabel}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[14px] text-[#6B7280] dark:text-[#8E8E93] tabular-nums">
                  {selectedCurrency.code} ({selectedCurrency.symbol})
                </span>
                <ChevronRight
                  className={`w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] transition-transform ${
                    expandedPicker === 'currency' ? 'rotate-90' : ''
                  }`}
                  strokeWidth={2}
                />
              </div>
            </button>
            {expandedPicker === 'currency' && (
              <div className="max-h-56 overflow-y-auto bg-[#F2F2F7]/70 dark:bg-[#2C2C2E]/60 border-t border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                {currencies.map((curr) => {
                  const active = selectedCurrency.code === curr.code;
                  return (
                    <button
                      key={curr.code}
                      type="button"
                      onClick={() => {
                        onChangeCurrency(curr);
                        setExpandedPicker(null);
                      }}
                      className={`w-full min-h-[44px] px-5 py-2.5 flex items-center justify-between text-[14px] cursor-pointer transition-colors ${
                        active
                          ? 'text-[#007AFF] dark:text-[#0A84FF] font-semibold'
                          : 'text-[#3C3C43] dark:text-[#EBEBF5] hover:bg-white/60 dark:hover:bg-[#3A3A3C]/50'
                      }`}
                    >
                      <span>
                        {curr.code} ({curr.symbol}) · {curr.name}
                      </span>
                      {active && <Check className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF]" strokeWidth={2.5} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Language Selector Row */}
          <div>
            <button
              type="button"
              onClick={() => setExpandedPicker(expandedPicker === 'language' ? null : 'language')}
              className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <IosIconBadge icon={Globe} color="indigo" size="sm" />
                <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                  {t.languageLabel}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[14px] text-[#6B7280] dark:text-[#8E8E93]">
                  {languages.find((l) => l.code === selectedLanguage)?.label || selectedLanguage.toUpperCase()}
                </span>
                <ChevronRight
                  className={`w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] transition-transform ${
                    expandedPicker === 'language' ? 'rotate-90' : ''
                  }`}
                  strokeWidth={2}
                />
              </div>
            </button>
            {expandedPicker === 'language' && (
              <div className="max-h-56 overflow-y-auto bg-[#F2F2F7]/70 dark:bg-[#2C2C2E]/60 border-t border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                {languages.map((lang) => {
                  const active = selectedLanguage === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        onChangeLanguage(lang.code);
                        setExpandedPicker(null);
                      }}
                      className={`w-full min-h-[44px] px-5 py-2.5 flex items-center justify-between text-[14px] cursor-pointer transition-colors ${
                        active
                          ? 'text-[#007AFF] dark:text-[#0A84FF] font-semibold'
                          : 'text-[#3C3C43] dark:text-[#EBEBF5] hover:bg-white/60 dark:hover:bg-[#3A3A3C]/50'
                      }`}
                    >
                      <span>{lang.label}</span>
                      {active && <Check className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF]" strokeWidth={2.5} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Customize Receipt Row */}
          <button
            type="button"
            onClick={onOpenReceiptSettings}
            className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={Receipt} color="orange" size="sm" />
              <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                {isBn ? 'রসিদ কাস্টমাইজ করুন' : isHi ? 'रसीद कस्टमाइज़ करें' : 'Customize Receipt'}
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Section 3: Support & Information */}
      <div>
        <span className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] px-1 mb-2 block">
          {isBn ? 'সহায়তা ও তথ্য' : isHi ? 'सहायता और जानकारी' : 'Support & Information'}
        </span>
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <button
            type="button"
            onClick={() => onNavigateSubPage('support')}
            className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={Headphones} color="indigo" size="sm" />
              <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                {isBn ? 'সাপোর্টে যোগাযোগ করুন' : isHi ? 'सपोर्ट से संपर्क करें' : 'Contact Support'}
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => onNavigateSubPage('guide')}
            className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={BookOpen} color="blue" size="sm" />
              <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                {isBn ? 'হিসাবের নিয়ম ও নির্দেশিকা' : isHi ? 'फ़ॉर्मूला और गाइड' : 'Formulas & User Guide'}
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => onNavigateSubPage('about')}
            className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={UserIcon} color="gray" size="sm" />
              <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                {isBn ? 'ডেভেলপার সম্পর্কে' : isHi ? 'डेवलपर के बारे में' : 'About the Developer'}
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={onShare}
            className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={Share2} color="green" size="sm" />
              <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                {isBn ? 'অ্যাপ শেয়ার করুন' : isHi ? 'ऐप शेयर करें' : 'Share BazarMate'}
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Section 4: Legal & Privacy */}
      <div>
        <span className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] px-1 mb-2 block">
          {isBn ? 'আইনি ও গোপনীয়তা' : isHi ? 'कानूनी और गोपनीयता' : 'Legal & Privacy'}
        </span>
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <button
            type="button"
            onClick={() => onOpenLegal('terms')}
            className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={FileText} color="gray" size="sm" />
              <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                Terms of Service
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={ShieldCheck} color="green" size="sm" />
              <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                Privacy Policy
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => onOpenLegal('cookies')}
            className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={Cookie} color="orange" size="sm" />
              <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                Cookie Policy
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
