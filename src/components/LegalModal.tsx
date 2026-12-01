import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Shield, FileText, Cookie, AlertCircle } from 'lucide-react';
import { LanguageCode } from '../translations';
import IosIconBadge from './IosIconBadge';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab: 'terms' | 'privacy' | 'cookies';
  language: LanguageCode;
}

export default function LegalModal({ isOpen, onClose, initialTab, language }: LegalModalProps) {
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy' | 'cookies'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  if (!isOpen) return null;

  const uiTranslations: Record<string, {
    title: string;
    subtitle: string;
    termsTab: string;
    privacyTab: string;
    cookiesTab: string;
    closeBtn: string;
    lastUpdated: string;
    complianceNote: string;
  }> = {
    en: {
      title: 'Legal & Privacy Center',
      subtitle: 'BazarMate Documentation',
      termsTab: 'Terms',
      privacyTab: 'Privacy',
      cookiesTab: 'Cookies',
      closeBtn: 'Done',
      lastUpdated: 'Last Updated: March 2026',
      complianceNote: 'Compliant with GDPR & CCPA (Offline Client-Side Mode).',
    },
    bn: {
      title: 'আইনি ও গোপনীয়তা কেন্দ্র',
      subtitle: 'BazarMate ডকুমেন্টেশন',
      termsTab: 'শর্তাবলী',
      privacyTab: 'গোপনীয়তা',
      cookiesTab: 'কুকি নীতি',
      closeBtn: 'সম্পন্ন',
      lastUpdated: 'সর্বশেষ আপডেট: মার্চ ২০২৬',
      complianceNote: 'জিডিপিআর এবং সিসিপিএ সহ বৈশ্বিক গোপনীয়তা মানদণ্ডের সাথে সম্পূর্ণ সামঞ্জস্যপূর্ণ।',
    },
    hi: {
      title: 'कानूनी और गोपनीयता केंद्र',
      subtitle: 'BazarMate दस्तावेज़ीकरण',
      termsTab: 'शर्तें',
      privacyTab: 'गोपनीयता',
      cookiesTab: 'कुकी नीति',
      closeBtn: 'पूर्ण',
      lastUpdated: 'अंतिम अपडेट: मार्च २०२६',
      complianceNote: 'GDPR और CCPA मानकों के साथ पूरी तरह से अनुपालित।',
    },
  };

  const t = uiTranslations[language] || uiTranslations.en;

  const headerIcon = activeTab === 'terms' ? FileText : activeTab === 'privacy' ? Shield : Cookie;
  const headerColor = activeTab === 'terms' ? 'blue' : activeTab === 'privacy' ? 'green' : 'orange';

  return (
    <div className="fixed inset-0 bg-black/45 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.18 }}
        className="bg-[#F2F2F7] dark:bg-[#000000] rounded-[20px] max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl border border-[#E5E5EA] dark:border-[#38383A] overflow-hidden"
      >
        {/* Navigation Header */}
        <div className="px-4 sm:px-6 pt-4 pb-3 bg-white dark:bg-[#1C1C1E] border-b border-[#E5E5EA] dark:border-[#38383A] shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={headerIcon} color={headerColor} size="md" />
              <div className="min-w-0">
                <p className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] truncate">
                  {t.subtitle}
                </p>
                <h3
                  id="legal-modal-title"
                  className="ios-heading-large text-[20px] sm:text-[22px] text-[#000000] dark:text-white leading-tight truncate"
                >
                  {t.title}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C] text-[#3C3C43] dark:text-[#EBEBF5] transition-colors flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
              aria-label={t.closeBtn}
            >
              <X className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>

          {/* iOS Segmented Control Tabs */}
          <div className="mt-3.5 grid grid-cols-3 p-1 bg-[#E5E5EA]/70 dark:bg-[#2C2C2E] rounded-[10px]">
            <button
              type="button"
              onClick={() => setActiveTab('terms')}
              className={`min-h-[36px] px-3 py-1.5 rounded-[8px] text-[14px] font-medium whitespace-nowrap transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'terms'
                  ? 'bg-white dark:bg-[#3A3A3C] text-[#000000] dark:text-white font-semibold shadow-xs'
                  : 'text-[#3C3C43] dark:text-[#8E8E93] hover:text-[#000000] dark:hover:text-white'
              }`}
            >
              <span>{t.termsTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('privacy')}
              className={`min-h-[36px] px-3 py-1.5 rounded-[8px] text-[14px] font-medium whitespace-nowrap transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'privacy'
                  ? 'bg-white dark:bg-[#3A3A3C] text-[#000000] dark:text-white font-semibold shadow-xs'
                  : 'text-[#3C3C43] dark:text-[#8E8E93] hover:text-[#000000] dark:hover:text-white'
              }`}
            >
              <span>{t.privacyTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('cookies')}
              className={`min-h-[36px] px-3 py-1.5 rounded-[8px] text-[14px] font-medium whitespace-nowrap transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'cookies'
                  ? 'bg-white dark:bg-[#3A3A3C] text-[#000000] dark:text-white font-semibold shadow-xs'
                  : 'text-[#3C3C43] dark:text-[#8E8E93] hover:text-[#000000] dark:hover:text-white'
              }`}
            >
              <span>{t.cookiesTab}</span>
            </button>
          </div>
        </div>

        {/* Scrollable iOS Grouped Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-[14px] sm:text-[15px] text-[#3C3C43] dark:text-[#EBEBF5]/90 leading-[1.45] scrollbar-thin">
          <div className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] px-1">
            {t.lastUpdated}
          </div>

          {activeTab === 'terms' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                <div className="p-4 space-y-1.5">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    1. Agreement to Terms
                  </h4>
                  <p>
                    By accessing or using the BazarMate application (the "App"), you agree to be bound by these Terms of Service. If you do not agree to all of these terms, you are prohibited from using this App.
                  </p>
                </div>
                <div className="p-4 space-y-1.5">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    2. Description of Service
                  </h4>
                  <p>
                    BazarMate is a real-time weight-to-price calculator designed to compute shopping purchase totals based on product price per kilogram and product weight in grams or kilograms. It includes preset templates, custom currency selection, custom language selection, and a locally stored transaction ledger.
                  </p>
                </div>
                <div className="p-4 space-y-1.5">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    3. Non-Commercial Personal License
                  </h4>
                  <p>
                    We grant you a personal, non-commercial, non-exclusive, non-transferable, and revocable license to load and interact with BazarMate in your web browser. You may not reverse-engineer, exploit, or re-sell any portion of the App's source code without express developer permission.
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] p-4 flex items-start gap-3">
                <IosIconBadge icon={AlertCircle} color="orange" size="sm" />
                <div className="space-y-1 min-w-0">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    4. Precision &amp; Financial Responsibility
                  </h4>
                  <p className="text-[14px] text-[#3C3C43] dark:text-[#EBEBF5]/90">
                    <strong>Disclaimer on Calculation Accuracy:</strong> While mathematical conversions inside BazarMate are highly precise, the App is intended purely as a shopping aid. Real-world weights and retail checkout payments should always be verified at the point of sale.
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                <div className="p-4 space-y-1.5">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    5. User-Generated and Saved Data
                  </h4>
                  <p>
                    Data entered into the App, including saved transaction lists and custom weights, is stored in your browser local storage (or synced to your signed-in account if enabled). You are responsible for managing your saved lists.
                  </p>
                </div>
                <div className="p-4 space-y-1.5">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    6. No Maintenance or Warranties
                  </h4>
                  <p>
                    This application is provided "as is" and "as available" without warranties of any kind, either express or implied, including merchantability, fitness for a particular purpose, or non-infringement.
                  </p>
                </div>
                <div className="p-4 space-y-1.5">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    7. Limitation of Liability
                  </h4>
                  <p>
                    In no event shall the developer of BazarMate be liable for any direct, indirect, incidental, special, exemplary, or consequential damages arising in any way out of the use of this software.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] p-4 flex items-start gap-3">
                <IosIconBadge icon={Shield} color="green" size="sm" />
                <div className="space-y-1 min-w-0">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    Zero Tracking &amp; Local-First Promise
                  </h4>
                  <p className="text-[14px] text-[#3C3C43] dark:text-[#EBEBF5]/90">
                    No telemetry scripts, advertising trackers, or third-party analytics run inside this app. Calculations execute locally on your device.
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                <div className="p-4 space-y-1.5">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    1. Offline-First Privacy Promise
                  </h4>
                  <p>
                    BazarMate respects your right to privacy. Your daily shopping transactions, item logs, and calculations remain on your own device unless you explicitly opt into account sync.
                  </p>
                </div>
                <div className="p-4 space-y-2">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    2. Types of Data Handled
                  </h4>
                  <ul className="list-disc pl-5 space-y-1.5 text-[14px]">
                    <li>
                      <strong>App Preferences:</strong> Selected Currency, Language, and Theme (Light, Dark, or System).
                    </li>
                    <li>
                      <strong>Calculation Inputs:</strong> Price per kg, weight input, and dynamic results.
                    </li>
                    <li>
                      <strong>Transaction Ledger:</strong> Items you explicitly save to your shopping receipt.
                    </li>
                  </ul>
                </div>
                <div className="p-4 space-y-1.5">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    3. Data Location &amp; Browser LocalStorage
                  </h4>
                  <p>
                    Preferences and lists are written to your browser&apos;s <code className="font-mono text-[13px]">localStorage</code> under this origin and are never shared with advertising networks.
                  </p>
                </div>
                <div className="p-4 space-y-2">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    4. Deletion of Your Data
                  </h4>
                  <ol className="list-decimal pl-5 space-y-1.5 text-[14px]">
                    <li>Use "Clear All" inside the Shopping Receipt Ledger.</li>
                    <li>Clear site data in your browser&apos;s Privacy Settings for this website.</li>
                  </ol>
                </div>
                <div className="p-4 space-y-1.5">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    5. Regulatory Compliance
                  </h4>
                  <p>
                    Because we do not collect or sell personal data, BazarMate inherently aligns with GDPR and CCPA data minimization principles.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'cookies' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                <div className="p-4 space-y-1.5">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    1. Cookie Usage Statement
                  </h4>
                  <p>
                    <strong>BazarMate does not write or use tracking or marketing cookies.</strong> Browser local storage is used solely to remember your preferences and receipt items.
                  </p>
                </div>
                <div className="p-4 space-y-1.5">
                  <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                    2. Strictly Necessary Browser Storage
                  </h4>
                  <p>
                    HTML5 <code className="font-mono text-[13px]">localStorage</code> keeps your currency, language, theme, and shopping receipt intact between reloads.
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] overflow-hidden">
                <div className="px-4 py-2.5 bg-[#F2F2F7]/70 dark:bg-[#2C2C2E] border-b border-[#E5E5EA] dark:border-[#38383A] grid grid-cols-3 gap-2 text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93]">
                  <div>Storage Key</div>
                  <div>Description</div>
                  <div>Category</div>
                </div>
                <div className="divide-y divide-[#E5E5EA] dark:divide-[#38383A] text-[13px]">
                  <div className="px-4 py-3 grid grid-cols-3 gap-2 items-center">
                    <div className="font-mono text-[12px] text-[#1C1C1E] dark:text-white truncate">
                      weight_price_calculator_items
                    </div>
                    <div className="text-[#6B7280] dark:text-[#8E8E93]">Saved receipt items</div>
                    <div className="text-[#34C759] font-medium">Necessary</div>
                  </div>
                  <div className="px-4 py-3 grid grid-cols-3 gap-2 items-center">
                    <div className="font-mono text-[12px] text-[#1C1C1E] dark:text-white truncate">
                      weight_price_calculator_theme
                    </div>
                    <div className="text-[#6B7280] dark:text-[#8E8E93]">Light / Dark / System</div>
                    <div className="text-[#34C759] font-medium">Necessary</div>
                  </div>
                  <div className="px-4 py-3 grid grid-cols-3 gap-2 items-center">
                    <div className="font-mono text-[12px] text-[#1C1C1E] dark:text-white truncate">
                      weight_price_calculator_lang
                    </div>
                    <div className="text-[#6B7280] dark:text-[#8E8E93]">Language preference</div>
                    <div className="text-[#34C759] font-medium">Necessary</div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] p-4 space-y-1.5">
                <h4 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                  3. Disabling Local Storage
                </h4>
                <p>
                  You can block site storage in your browser&apos;s Privacy Settings at any time; note that doing so resets saved preferences and receipt items on reload.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 bg-white dark:bg-[#1C1C1E] border-t border-[#E5E5EA] dark:border-[#38383A] shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-[12px] text-[#6B7280] dark:text-[#8E8E93] leading-[1.4]">
            {t.complianceNote}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="ios-btn-primary min-h-[44px] px-6 py-2.5 rounded-[12px] text-[15px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            {t.closeBtn}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
