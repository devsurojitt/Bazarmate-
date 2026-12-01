/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CloudOff,
  RotateCcw,
  DollarSign,
  Globe,
  Coins,
  ChevronRight,
  Sun,
  Moon,
  Monitor,
  MoreVertical,
  Check,
  ArrowLeft,
  ExternalLink,
  Share2,
  Receipt,
  Calculator,
  Tag,
  Store,
  Settings,
  Headphones,
  BookOpen,
  Scale,
  ArrowLeftRight
} from 'lucide-react';
import {
  Currency,
  SavedItem,
  AppTab,
  CalculatorMode,
  SettingsSubPage,
  SavedReceiptSnapshot
} from './types';
import { Helmet } from 'react-helmet-async';
import PriceBreakdown from './components/PriceBreakdown';
import QuickPresets from './components/QuickPresets';
import ReceiptLedger from './components/ReceiptLedger';
import ReceiptSettingsModal from './components/ReceiptSettingsModal';
import LegalModal from './components/LegalModal';
import IosIconBadge from './components/IosIconBadge';
import CompareModePanel from './components/CompareModePanel';
import UnitConverterPanel from './components/UnitConverterPanel';
import SettingsView from './components/SettingsView';
import SupportView from './components/SupportView';
import GuideView from './components/GuideView';
import ReceiptHistoryPanel from './components/ReceiptHistoryPanel';
import { calculateReceiptTotals } from './utils/calculatorMath';
import { translations, LanguageCode } from './translations';
import { auth, onAuthStateChanged, User } from './lib/firebase';
import {
  subscribeSavedCalculations,
  saveCalculationToFirestore,
  deleteCalculationFromFirestore,
  clearAllCalculationsFromFirestore
} from './lib/firestoreService';

const CURRENCIES: Currency[] = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
];

const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'English (EN)' },
  { code: 'bn', label: 'বাংলা (BN)' },
  { code: 'hi', label: 'हिन्दी (HI)' },
  { code: 'es', label: 'Español (ES)' },
  { code: 'fr', label: 'Français (FR)' },
  { code: 'ar', label: 'العربية (AR)' },
  { code: 'zh', label: '中文 (ZH)' },
  { code: 'pt', label: 'Português (PT)' },
  { code: 'ru', label: 'Русский (RU)' },
];

export default function App() {
  // State for active language
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('en');


  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // State for active theme
  const [theme, setTheme] = useState<'system' | 'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('weight_price_calculator_theme');
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        return saved;
      }
    } catch (e) {
      // ignore
    }
    return 'system';
  });

  // State for primary inputs
  const [pricePerKg, setPricePerKg] = useState<string>('');
  const [weightKgInput, setWeightKgInput] = useState<string>('0');
  const [weightGInput, setWeightGInput] = useState<string>('0');
  const [budgetInput, setBudgetInput] = useState<string>('');
  const [budgetPricePerKg, setBudgetPricePerKg] = useState<string>('');
  const [budgetActivePresetName, setBudgetActivePresetName] = useState<string>('');
  const [calcMode, setCalcMode] = useState<CalculatorMode>('standard');
  const budgetMode = calcMode === 'budget';
  const setBudgetMode = (enabled: boolean) => {
    setCalcMode(enabled ? 'budget' : 'standard');
  };
  const [activeTab, setActiveTab] = useState<AppTab>('calculator');
  const [settingsSubPage, setSettingsSubPage] = useState<SettingsSubPage>('root');

  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(CURRENCIES[0]);
  const [activePresetName, setActivePresetName] = useState<string>('');
  const [sliderMax, setSliderMax] = useState<number>(2000);
  const [budgetSliderMax, setBudgetSliderMax] = useState<number>(1000);

  // Dropdown states for settings menu
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState<'currency' | 'language' | 'theme' | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [legalOpen, setLegalOpen] = useState(false);
  const [receiptSettingsOpen, setReceiptSettingsOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<'terms' | 'privacy' | 'cookies'>('terms');
  const [showAbout, setShowAbout] = useState(false);
  const [shareNotice, setShareNotice] = useState<string | null>(null);

  // State for Receipt ledger
  const [savedItems, setSavedItems] = useState<SavedItem[]>(() => {
    try {
      const saved = localStorage.getItem('weight_price_calculator_items');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to parse weight_price_calculator_items from localStorage:", e);
    }
    return [];
  });

  // Saved Receipt History Archive
  const [receiptHistory, setReceiptHistory] = useState<SavedReceiptSnapshot[]>(() => {
    try {
      const saved = localStorage.getItem('hisabpro_receipt_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('hisabpro_receipt_history', JSON.stringify(receiptHistory));
    } catch {
      // ignore
    }
  }, [receiptHistory]);

  // Get current active translation
  const t = translations[selectedLanguage];

  // Calculations
  const priceNum = parseFloat(pricePerKg) || 0;
  const weightNum = (parseFloat(weightKgInput) || 0) * 1000 + (parseFloat(weightGInput) || 0);
  const totalPrice = (priceNum / 1000) * weightNum;

  // Active inputs validation
  const isValid = priceNum > 0 && weightNum > 0;

  // Budget Mode Calculations
  const budgetPriceNum = parseFloat(budgetPricePerKg) || 0;
  const budgetNum = parseFloat(budgetInput) || 0;
  const budgetWeightGrams = budgetPriceNum > 0 && budgetNum > 0 ? (budgetNum / (budgetPriceNum / 1000)) : 0;
  const isBudgetValid = budgetPriceNum > 0 && budgetNum > 0;

  // Firebase Auth State & Firestore Sync
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Realtime subscription for calculations when authenticated
  useEffect(() => {
    if (!user) return;
    const unsub = subscribeSavedCalculations(user.uid, (items) => {
      setSavedItems(items);
    });
    return () => unsub();
  }, [user]);

  // Save to local storage whenever items change
  useEffect(() => {
    localStorage.setItem('weight_price_calculator_items', JSON.stringify(savedItems));
  }, [savedItems]);

  // Handle Theme switching logic
  useEffect(() => {
    try {
      localStorage.setItem('weight_price_calculator_theme', theme);
    } catch (e) {
      // ignore
    }

    const root = document.documentElement;

    const applyTheme = () => {
      const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }

      // Dynamically update status bar theme-color meta tag
      const metaThemeColors = document.querySelectorAll('meta[name="theme-color"]');
      metaThemeColors.forEach((meta) => {
        meta.setAttribute('content', isDark ? '#000000' : '#F2F2F7');
      });
    };

    applyTheme();

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme();
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [theme]);

  // Click outside listener for settings dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
        setActiveSubmenu(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Auto-scale the slider maximum if the typed weight exceeds it
  useEffect(() => {
    if (weightNum > sliderMax) {
      const nextScale = [2000, 5000, 10000, 25000, 50000, 100000, 250000, 500000].find(s => s >= weightNum);
      if (nextScale) {
        setSliderMax(nextScale);
      } else {
        const customMax = Math.ceil(weightNum / 50000) * 50000;
        setSliderMax(customMax);
      }
    }
  }, [weightNum, sliderMax]);

  // Auto-scale the budget slider maximum if the typed budget exceeds it
  useEffect(() => {
    if (budgetNum > budgetSliderMax) {
      const nextScale = [100, 500, 1000, 5000, 10000, 50000, 100000].find(s => s >= budgetNum);
      if (nextScale) {
        setBudgetSliderMax(nextScale);
      } else {
        const customMax = Math.ceil(budgetNum / 10000) * 10000;
        setBudgetSliderMax(customMax);
      }
    }
  }, [budgetNum, budgetSliderMax]);

  // Helper to split a total gram value into kg and g inputs
  const updateInputsFromGrams = (totalGrams: number) => {
    if (totalGrams <= 0) {
      setWeightKgInput('');
      setWeightGInput('');
      return;
    }
    const kg = Math.floor(totalGrams / 1000);
    const g = parseFloat((totalGrams % 1000).toFixed(4));
    setWeightKgInput(kg > 0 ? kg.toString() : '');
    setWeightGInput(g > 0 ? g.toString() : '');
  };

  const formatWeightFriendly = (grams: number) => {
    if (grams <= 0) {
      return t.presetActive === 'প্রিসেট' ? '০ গ্রাম' : t.presetActive === 'प्रीसेट' ? '0 ग्राम' : '0 g';
    }
    const isBn = selectedLanguage === 'bn';
    const isHi = selectedLanguage === 'hi';
    const kgLabel = isBn ? 'কেজি' : isHi ? 'किग्रा' : 'kg';
    const gLabel = isBn ? 'গ্রাম' : isHi ? 'ग्राम' : 'g';

    const kg = Math.floor(grams / 1000);
    const g = Math.round((grams % 1000) * 10000) / 10000;

    if (kg > 0 && g > 0) {
      return `${kg} ${kgLabel} ${g}${gLabel}`;
    } else if (kg > 0) {
      return `${kg} ${kgLabel}`;
    } else {
      return `${g}${gLabel}`;
    }
  };

  // Helper to format slider ticks dynamically and realistically
  const formatSliderTick = (grams: number) => {
    const isBn = selectedLanguage === 'bn';
    const isHi = selectedLanguage === 'hi';
    if (grams === 0) {
      return isBn ? '0 কেজি' : isHi ? '0 किग्रा' : '0kg';
    }
    if (grams < 1000) {
      const formatted = parseFloat(grams.toFixed(2));
      return isBn ? `${formatted} গ্রাম` : isHi ? `${formatted} ग्राम` : `${formatted}g`;
    } else {
      const kg = grams / 1000;
      const formatted = kg % 1 === 0 ? kg.toFixed(0) : parseFloat(kg.toFixed(2)).toString();
      return isBn ? `${formatted} কেজি` : isHi ? `${formatted} किग्रा` : `${formatted}kg`;
    }
  };

  // Handlers
  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '' || /^\d*\.?\d*$/.test(val)) {
      setPricePerKg(val);
      setActivePresetName(''); // reset active preset since user edited
    }
  };

  const handlePriceFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (pricePerKg === '0' || pricePerKg === '0.00' || parseFloat(pricePerKg) === 0) {
      setPricePerKg('');
    } else {
      e.target.select();
    }
  };

  const handleBudgetPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '' || /^\d*\.?\d*$/.test(val)) {
      setBudgetPricePerKg(val);
      setBudgetActivePresetName('');
    }
  };

  const handleBudgetPriceFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (budgetPricePerKg === '0' || budgetPricePerKg === '0.00' || parseFloat(budgetPricePerKg) === 0) {
      setBudgetPricePerKg('');
    } else {
      e.target.select();
    }
  };

  const handleKgChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '' || /^\d*\.?\d*$/.test(val)) {
      setWeightKgInput(val);
    }
  };

  const handleKgFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (weightKgInput === '0') {
      setWeightKgInput('');
    } else {
      e.target.select();
    }
  };

  const handleKgBlur = () => {
    if (weightKgInput.trim() === '') {
      setWeightKgInput('0');
    }
  };

  const handleGChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '' || /^\d*\.?\d*$/.test(val)) {
      setWeightGInput(val);
    }
  };

  const handleGFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (weightGInput === '0') {
      setWeightGInput('');
    } else {
      e.target.select();
    }
  };

  const handleGBlur = () => {
    if (weightGInput.trim() === '') {
      setWeightGInput('0');
    }
  };

  const handleBudgetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '' || /^\d*\.?\d*$/.test(val)) {
      setBudgetInput(val);
    }
  };

  const handleBudgetFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (budgetInput === '0') {
      setBudgetInput('');
    } else {
      e.target.select();
    }
  };

  const handleWeightSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const grams = parseFloat(e.target.value) || 0;
    updateInputsFromGrams(grams);
  };

  const handleBudgetSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const amount = parseFloat(e.target.value) || 0;
    if (amount <= 0) {
      setBudgetInput('');
    } else {
      setBudgetInput(amount.toString());
    }
  };

  const handleClear = () => {
    if (budgetMode) {
      setBudgetPricePerKg('');
      setBudgetInput('');
      setBudgetActivePresetName('');
    } else {
      setPricePerKg('');
      setWeightKgInput('');
      setWeightGInput('');
      setActivePresetName('');
    }
  };

  const showToast = (msg: string) => {
    setShareNotice(msg);
    setTimeout(() => setShareNotice(null), 2600);
  };

  const handleSelectPricePreset = (price: number, itemName?: string) => {
    if (budgetMode) {
      setBudgetPricePerKg(price.toString());
      if (itemName) {
        setBudgetActivePresetName(itemName);
      }
    } else {
      setPricePerKg(price.toString());
      if (itemName) {
        setActivePresetName(itemName);
      }
    }
    if (activeTab === 'market') {
      const label = itemName ? (t.items[itemName] || itemName) : 'Preset';
      showToast(`Loaded ${label} (${selectedCurrency.symbol}${price.toFixed(2)}/kg)`);
      setActiveTab('calculator');
      if (calcMode === 'compare' || calcMode === 'converter') {
        setCalcMode('standard');
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleUseComparedPrice = (price: number) => {
    setPricePerKg(price.toString());
    setActivePresetName('Best Deal');
    setCalcMode('standard');
    showToast(`Applied ${selectedCurrency.symbol}${price.toFixed(2)}/kg to Calculator`);
  };

  const handleApplyConvertedGrams = (grams: number) => {
    updateInputsFromGrams(grams);
    setCalcMode('standard');
    showToast(`Applied ${formatWeightFriendly(grams)} to Calculator`);
  };

  const handleSaveCurrentTrip = () => {
    if (savedItems.length === 0) return;
    const totals = calculateReceiptTotals(savedItems, 0, 'percent');
    const now = new Date();
    const snapshot: SavedReceiptSnapshot = {
      id: `trip_${Date.now()}`,
      title: `Shopping Trip #${receiptHistory.length + 1}`,
      createdAt: now.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' · ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      currencyCode: selectedCurrency.code,
      currencySymbol: selectedCurrency.symbol,
      items: savedItems,
      totalWeightGrams: totals.totalWeightGrams,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      grandTotal: totals.grandTotal,
    };
    setReceiptHistory((prev) => [snapshot, ...prev]);
    showToast('Saved current receipt to history');
  };

  const handleRestoreSnapshot = (snapshot: SavedReceiptSnapshot) => {
    setSavedItems(snapshot.items);
    showToast(`Loaded "${snapshot.title}" into ledger`);
  };

  const handleDeleteSnapshot = (id: string) => {
    setReceiptHistory((prev) => prev.filter((s) => s.id !== id));
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab, settingsSubPage, showAbout]);

  const handleTabChange = (tab: AppTab) => {
    setActiveTab(tab);
    setShowAbout(false);
    setSettingsSubPage('root');
    setMenuOpen(false);
    setActiveSubmenu(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleAddWeightIncrement = (grams: number) => {
    const currentGrams = (parseFloat(weightKgInput) || 0) * 1000 + (parseFloat(weightGInput) || 0);
    const newGrams = Math.max(0, currentGrams + grams);
    updateInputsFromGrams(newGrams);
  };

  const handleSetExactWeight = (grams: number) => {
    updateInputsFromGrams(grams);
  };

  const handleSaveToLedger = (customName: string) => {
    const isCurrentValid = budgetMode ? isBudgetValid : isValid;
    if (!isCurrentValid) return;

    const currentActivePresetName = budgetMode ? budgetActivePresetName : activePresetName;
    const finalName = customName || currentActivePresetName || (t.items['Weighed Item'] || 'Weighed Item');
    const cleanId = ('calc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7)).replace(/[^a-zA-Z0-9_\-]/g, '_').substring(0, 100);

    const newItem: SavedItem = {
      id: cleanId,
      name: finalName,
      pricePerKg: budgetMode ? budgetPriceNum : priceNum,
      weightGrams: budgetMode ? budgetWeightGrams : weightNum,
      totalPrice: budgetMode ? budgetNum : totalPrice,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setSavedItems((prev) => [...prev, newItem]);

    if (user) {
      saveCalculationToFirestore(user.uid, newItem);
    }
  };

  const handleRemoveSavedItem = (id: string) => {
    if (!id) return;
    setSavedItems((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      return arr.filter((item) => item && item.id !== id);
    });

    if (user) {
      deleteCalculationFromFirestore(user.uid, id);
    }
  };

  const handleClearAllSaved = () => {
    const ids = savedItems.map(item => item.id);
    setSavedItems([]);

    if (user && ids.length > 0) {
      clearAllCalculationsFromFirestore(user.uid, ids);
    }
  };

  const handleShare = async () => {
    setMenuOpen(false);
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'HisabPro',
          text: 'HisabPro - Weight-to-Price Calculator',
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Link copied to clipboard');
      }
    } catch (error) {
      console.log('Error sharing', error);
    }
  };

  return (
    <div id="main-container" className="min-h-screen py-5 pb-24 px-4 md:py-10 md:pb-10 flex flex-col" style={{ minHeight: '100vh' }}>

      {/* Share Copied Toast */}
      <AnimatePresence>
        {shareNotice && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#1C1C1E] dark:bg-[#2C2C2E] text-white text-[13px] font-medium px-4 py-2 rounded-full shadow-lg border border-[#38383A] flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-[#34C759]" strokeWidth={2.5} />
            <span>{shareNotice}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offline Mode Banner */}
      <AnimatePresence>
        {isOffline && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-0 left-0 right-0 z-50 bg-[#FF9500] text-white text-[12px] font-semibold uppercase tracking-[0.04em] py-2 text-center shadow-md flex items-center justify-center gap-2"
          >
            <CloudOff className="w-4 h-4" strokeWidth={2} />
            <span>Offline Mode Active</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic SEO Metadata using react-helmet-async */}
      <Helmet>
        <title>{showAbout ? 'About the Developer - HisabPro' : 'HisabPro - Weight-to-Price Calculator'}</title>
        <meta
          name="description"
          content={showAbout
            ? 'Learn about Dev Surojit, the creator of HisabPro — a lightweight, elegant, and highly portable shopping & kitchen utility.'
            : 'Calculate dynamic item prices instantly based on weight in grams or kilograms. Perfect for kitchen use and smart grocery shopping. Features template presets, receipts, and multilingual support.'}
        />
        <meta name="keywords" content="hisabpro, weight to price calculator, price per kg, gram calculator, grocery cost estimator, weight calculator, shopping cost calculator, dev surojit, cooking utility, shopping ledger" />
        <link rel="canonical" href={showAbout ? 'https://ais-pre-vjuqhzsxkkl3iqs2vvi3ck-225145558881.asia-east1.run.app/about' : 'https://ais-pre-vjuqhzsxkkl3iqs2vvi3ck-225145558881.asia-east1.run.app/'} />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://ais-pre-vjuqhzsxkkl3iqs2vvi3ck-225145558881.asia-east1.run.app/" />
        <meta property="og:title" content={showAbout ? 'About the Developer - HisabPro' : 'HisabPro - Weight-to-Price Calculator'} />
        <meta
          property="og:description"
          content={showAbout
            ? 'Learn about Dev Surojit, the creator of HisabPro.'
            : 'Calculate dynamic item prices instantly based on weight in grams or kilograms. Perfect for kitchen use and smart grocery shopping.'}
        />
        <meta property="og:image" content="https://iili.io/CEHedKl.png" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://ais-pre-vjuqhzsxkkl3iqs2vvi3ck-225145558881.asia-east1.run.app/" />
        <meta name="twitter:title" content={showAbout ? 'About the Developer - HisabPro' : 'HisabPro - Weight-to-Price Calculator'} />
        <meta
          name="twitter:description"
          content={showAbout
            ? 'Learn about Dev Surojit, the creator of HisabPro.'
            : 'Calculate dynamic item prices instantly based on weight in grams or kilograms. Perfect for kitchen use and smart grocery shopping.'}
        />
        <meta name="twitter:image" content="https://iili.io/CEHedKl.png" />

        {/* Structured Data (JSON-LD) */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "HisabPro",
            "alternateName": "HisabPro Weight-to-Price Calculator",
            "url": "https://ais-pre-vjuqhzsxkkl3iqs2vvi3ck-225145558881.asia-east1.run.app/",
            "description": "HisabPro is an elegant, responsive weight-to-price calculator designed to compute shopping purchase totals based on product price per kilogram and product weight in grams or kilograms.",
            "applicationCategory": "ShoppingApplication, UtilityApplication",
            "operatingSystem": "All",
            "browserRequirements": "Requires HTML5, CSS3, and JavaScript",
            "creator": {
              "@type": "Person",
              "name": "Dev Surojit",
              "jobTitle": "App Creator",
              "image": "https://iili.io/CEHedKl.png",
              "description": "Hi! I created this app to make it easier to calculate prices based on weight for everyday shopping. I hope you find it useful!"
            },
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD"
            }
          })}
        </script>
      </Helmet>

      <AnimatePresence mode="wait">
        {showAbout ? (
          <motion.div
            key="about-view"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            id="about-container"
            className="max-w-xl mx-auto w-full flex-1 flex flex-col justify-center items-start py-4"
          >
            {/* iOS Back Navigation Link */}
            <button
              type="button"
              onClick={() => setShowAbout(false)}
              className="mb-5 flex items-center gap-1.5 min-h-[44px] px-2 text-[15px] font-medium text-[#007AFF] dark:text-[#0A84FF] hover:opacity-80 transition-opacity cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" strokeWidth={2} />
              <span>Back to Calculator</span>
            </button>

            {/* Main iOS Grouped Card */}
            <div className="w-full bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col items-center text-center">
              <h2 className="ios-heading-large text-[28px] sm:text-[30px] text-[#000000] dark:text-white mb-1">
                Dev Surojit
              </h2>
              <span className="text-[12px] font-medium tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] uppercase mb-5">
                Full-Stack Developer &amp; App Creator
              </span>

              {/* Lottie Animation */}
              <div className="w-full h-60 mb-5 flex items-center justify-center rounded-[14px] bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] overflow-hidden">
                <iframe
                  src="https://lottie.host/embed/32a23856-1692-4067-871a-79325c4b1031/CdjNWKpPiY.lottie"
                  className="w-full h-full border-none"
                  title="Developer Animation"
                  allowFullScreen
                ></iframe>
              </div>

              {/* Bio Box */}
              <div className="w-full bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[14px] p-4 mb-5 text-center">
                <p className="text-[14px] sm:text-[15px] text-[#3C3C43] dark:text-[#EBEBF5]/90 leading-[1.45]">
                  Hi! I created HisabPro to make everyday weight-to-price calculations instant and seamless. Feel free to explore my developer portfolio to view more projects!
                </p>
              </div>

              {/* iOS Grouped Clickable Row for Portfolio */}
              <a
                href="https://dev-surojit.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full mb-5 min-h-[54px] px-4 py-3 rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] bg-white dark:bg-[#2C2C2E] hover:bg-[#F2F2F7] dark:hover:bg-[#3A3A3C] transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <IosIconBadge icon={Globe} color="blue" size="sm" />
                  <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                    dev-surojit.vercel.app
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <ExternalLink className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF]" strokeWidth={2} />
                  <ChevronRight className="w-5 h-5 text-[#C7C7CC] dark:text-[#48484A]" strokeWidth={2} />
                </div>
              </a>

              {/* Primary Solid iOS Blue CTA */}
              <button
                type="button"
                onClick={() => setShowAbout(false)}
                className="w-full min-h-[46px] py-3 px-6 rounded-[12px] ios-btn-primary font-semibold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-[18px] h-[18px] text-white" strokeWidth={2} />
                <span>Go Back</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="calculator-main"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            id="content-container"
            className="max-w-6xl mx-auto w-full flex-1 flex flex-col gap-6"
          >

        {/* Two-Row Stacked Header */}
        <header className="flex flex-col gap-3.5 pb-4 border-b border-[#E5E5EA] dark:border-[#38383A]">
            {/* Top Row: Circular Logo & Large SF Pro Title on Left, Desktop Segmented Tabs, Three-Dot Menu on Far Right */}
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handleTabChange('calculator')}
              className="flex items-center gap-3 shrink-0 text-left cursor-pointer"
            >
              <img
                src="https://iili.io/C8wmhYP.png"
                alt="HisabPro Logo"
                className="w-10 h-10 sm:w-11 sm:h-11 object-cover rounded-full border border-[#E5E5EA] dark:border-[#38383A] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                referrerPolicy="no-referrer"
              />
              <h1 className="ios-heading-large text-[26px] sm:text-[30px] text-[#000000] dark:text-white leading-none whitespace-nowrap">
                {t.appName}
              </h1>
            </button>

            {/* Desktop iOS Segmented Tab Navigation */}
            <nav
              aria-label="Primary sections"
              className="hidden md:flex items-center bg-[#E5E5EA]/70 dark:bg-[#1C1C1E] p-1 rounded-[12px] border border-[#E5E5EA] dark:border-[#38383A] gap-1"
            >
              {(
                [
                  {
                    id: 'calculator' as const,
                    label: selectedLanguage === 'bn' ? 'হিসাব' : selectedLanguage === 'hi' ? 'कैलकुलेटर' : 'Calculator',
                    icon: Calculator,
                  },
                  {
                    id: 'market' as const,
                    label: selectedLanguage === 'bn' ? 'বাজার' : selectedLanguage === 'hi' ? 'बाज़ार' : 'Market',
                    icon: Store,
                  },
                  {
                    id: 'receipt' as const,
                    label: selectedLanguage === 'bn' ? 'রসিদ' : selectedLanguage === 'hi' ? 'रसीद' : 'Receipts',
                    icon: Receipt,
                    count: savedItems.length,
                  },
                  {
                    id: 'settings' as const,
                    label: selectedLanguage === 'bn' ? 'সেটিংস' : selectedLanguage === 'hi' ? 'सेटिंग्स' : 'Settings',
                    icon: Settings,
                  },
                ]
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                const IconComp = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-[9px] text-[14px] font-medium flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white dark:bg-[#2C2C2E] text-[#007AFF] dark:text-[#0A84FF] font-semibold shadow-sm'
                        : 'text-[#6B7280] dark:text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white'
                    }`}
                  >
                    <IconComp className="w-4 h-4 shrink-0" strokeWidth={2} />
                    <span>{tab.label}</span>
                    {typeof tab.count === 'number' && tab.count > 0 && (
                      <span className="ml-0.5 text-[12px] font-mono font-semibold text-[#007AFF] dark:text-[#0A84FF] tabular-nums">
                        ({tab.count})
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Far Right: Three-Dot Options Menu */}
            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(!menuOpen);
                  if (menuOpen) {
                    setActiveSubmenu(null);
                  }
                }}
                className="w-11 h-11 rounded-full border border-[#E5E5EA] dark:border-[#38383A] bg-white dark:bg-[#1C1C1E] hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] text-[#007AFF] dark:text-[#0A84FF] transition-colors flex items-center justify-center cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
                title="Settings & Options"
                aria-label="Settings and options menu"
                aria-expanded={menuOpen}
              >
                <MoreVertical className="w-5 h-5" strokeWidth={2} />
              </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -8 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[14px] shadow-2xl z-50 overflow-hidden divide-y divide-[#E5E5EA] dark:divide-[#38383A]"
                >
                  {/* Currency Selector */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveSubmenu(activeSubmenu === 'currency' ? null : 'currency')}
                      className="w-full min-h-[50px] flex items-center justify-between px-3.5 py-2.5 text-[15px] font-medium text-[#1C1C1E] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <IosIconBadge icon={Coins} color="blue" size="sm" />
                        <span className="truncate">{t.currencyLabel}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[13px] font-normal text-[#6B7280] dark:text-[#8E8E93] tabular-nums">
                          {selectedCurrency.code} ({selectedCurrency.symbol})
                        </span>
                        <ChevronRight className={`w-4 h-4 text-[#C7C7CC] dark:text-[#48484A] transition-transform duration-200 ${activeSubmenu === 'currency' ? 'rotate-90' : ''}`} strokeWidth={2} />
                      </div>
                    </button>

                    <AnimatePresence>
                      {activeSubmenu === 'currency' && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="overflow-hidden bg-[#F2F2F7]/70 dark:bg-[#2C2C2E]/60 border-t border-[#E5E5EA] dark:border-[#38383A]"
                        >
                          <div className="max-h-48 overflow-y-auto scrollbar-thin divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                            {CURRENCIES.map((curr) => {
                              const isActive = selectedCurrency.code === curr.code;
                              return (
                                <button
                                  type="button"
                                  key={curr.code}
                                  onClick={() => {
                                    setSelectedCurrency(curr);
                                    setActiveSubmenu(null);
                                    setMenuOpen(false);
                                  }}
                                  className={`w-full flex items-center justify-between px-4 py-2.5 text-[14px] transition-colors cursor-pointer ${
                                    isActive
                                      ? 'text-[#007AFF] dark:text-[#0A84FF] font-semibold'
                                      : 'text-[#3C3C43] dark:text-[#EBEBF5] hover:bg-white/60 dark:hover:bg-[#3A3A3C]/50'
                                  }`}
                                >
                                  <span className="truncate">
                                    {curr.code} ({curr.symbol}) · {curr.name}
                                  </span>
                                  {isActive && <Check className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF] shrink-0 ml-2" strokeWidth={2.5} />}
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Language Selector */}
                  <div id="language-dropdown">
                    <button
                      type="button"
                      onClick={() => setActiveSubmenu(activeSubmenu === 'language' ? null : 'language')}
                      className="w-full min-h-[50px] flex items-center justify-between px-3.5 py-2.5 text-[15px] font-medium text-[#1C1C1E] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <IosIconBadge icon={Globe} color="indigo" size="sm" />
                        <span className="truncate">{t.languageLabel}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[13px] font-normal text-[#6B7280] dark:text-[#8E8E93]">
                          {selectedLanguage.toUpperCase()}
                        </span>
                        <ChevronRight className={`w-4 h-4 text-[#C7C7CC] dark:text-[#48484A] transition-transform duration-200 ${activeSubmenu === 'language' ? 'rotate-90' : ''}`} strokeWidth={2} />
                      </div>
                    </button>

                    <AnimatePresence>
                      {activeSubmenu === 'language' && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="overflow-hidden bg-[#F2F2F7]/70 dark:bg-[#2C2C2E]/60 border-t border-[#E5E5EA] dark:border-[#38383A]"
                        >
                          <div className="max-h-48 overflow-y-auto scrollbar-thin divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                            {LANGUAGES.map((lang) => {
                              const isActive = selectedLanguage === lang.code;
                              return (
                                <button
                                  type="button"
                                  key={lang.code}
                                  onClick={() => {
                                    setSelectedLanguage(lang.code);
                                    setActiveSubmenu(null);
                                    setMenuOpen(false);
                                  }}
                                  className={`w-full flex items-center justify-between px-4 py-2.5 text-[14px] transition-colors cursor-pointer ${
                                    isActive
                                      ? 'text-[#007AFF] dark:text-[#0A84FF] font-semibold'
                                      : 'text-[#3C3C43] dark:text-[#EBEBF5] hover:bg-white/60 dark:hover:bg-[#3A3A3C]/50'
                                  }`}
                                >
                                  <span className="truncate">{lang.label}</span>
                                  {isActive && <Check className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF] shrink-0 ml-2" strokeWidth={2.5} />}
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Theme Selector */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveSubmenu(activeSubmenu === 'theme' ? null : 'theme')}
                      className="w-full min-h-[50px] flex items-center justify-between px-3.5 py-2.5 text-[15px] font-medium text-[#1C1C1E] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <IosIconBadge icon={Sun} color="orange" size="sm" />
                        <span>
                          {selectedLanguage === 'bn' ? 'থিম' : selectedLanguage === 'hi' ? 'थीम' : 'Theme'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[13px] font-normal text-[#6B7280] dark:text-[#8E8E93] capitalize">
                          {theme === 'system' ? t.themeOptions.system : theme === 'light' ? t.themeOptions.light : t.themeOptions.dark}
                        </span>
                        <ChevronRight className={`w-4 h-4 text-[#C7C7CC] dark:text-[#48484A] transition-transform duration-200 ${activeSubmenu === 'theme' ? 'rotate-90' : ''}`} strokeWidth={2} />
                      </div>
                    </button>

                    <AnimatePresence>
                      {activeSubmenu === 'theme' && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="overflow-hidden bg-[#F2F2F7]/70 dark:bg-[#2C2C2E]/60 border-t border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A]"
                        >
                          {(['system', 'light', 'dark'] as const).map((tOpt) => {
                            const isActive = theme === tOpt;
                            const label = tOpt === 'system'
                              ? t.themeOptions.system
                              : tOpt === 'light'
                              ? t.themeOptions.light
                              : t.themeOptions.dark;

                            return (
                              <button
                                type="button"
                                key={tOpt}
                                onClick={() => {
                                  setTheme(tOpt);
                                  setMenuOpen(false);
                                  setActiveSubmenu(null);
                                }}
                                className={`w-full flex items-center justify-between px-4 py-2.5 text-[14px] transition-colors cursor-pointer ${
                                  isActive
                                    ? 'text-[#007AFF] dark:text-[#0A84FF] font-semibold'
                                    : 'text-[#3C3C43] dark:text-[#EBEBF5] hover:bg-white/60 dark:hover:bg-[#3A3A3C]/50'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  {tOpt === 'system' && <Monitor className="w-4 h-4" strokeWidth={2} />}
                                  {tOpt === 'light' && <Sun className="w-4 h-4" strokeWidth={2} />}
                                  {tOpt === 'dark' && <Moon className="w-4 h-4" strokeWidth={2} />}
                                  <span>{label}</span>
                                </div>
                                {isActive && <Check className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF]" strokeWidth={2.5} />}
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Customize Receipt Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveSubmenu(null);
                      setReceiptSettingsOpen(true);
                    }}
                    className="w-full min-h-[50px] flex items-center justify-between px-3.5 py-2.5 text-[15px] font-medium text-[#1C1C1E] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <IosIconBadge icon={Receipt} color="green" size="sm" />
                      <span className="truncate">
                        {selectedLanguage === 'bn' ? 'রসিদ কাস্টমাইজ করুন' : selectedLanguage === 'hi' ? 'रसीद कस्टमाइज़ करें' : 'Customize Receipt'}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
                  </button>

                  {/* Contact Support Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveSubmenu(null);
                      setActiveTab('settings');
                      setSettingsSubPage('support');
                    }}
                    className="w-full min-h-[50px] flex items-center justify-between px-3.5 py-2.5 text-[15px] font-medium text-[#1C1C1E] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <IosIconBadge icon={Headphones} color="indigo" size="sm" />
                      <span className="truncate">
                        {selectedLanguage === 'bn' ? 'সাপোর্ট' : selectedLanguage === 'hi' ? 'सपोर्ट' : 'Contact Support'}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
                  </button>

                  {/* Formulas & User Guide Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveSubmenu(null);
                      setActiveTab('settings');
                      setSettingsSubPage('guide');
                    }}
                    className="w-full min-h-[50px] flex items-center justify-between px-3.5 py-2.5 text-[15px] font-medium text-[#1C1C1E] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <IosIconBadge icon={BookOpen} color="orange" size="sm" />
                      <span className="truncate">
                        {selectedLanguage === 'bn' ? 'ফর্মুলা গাইড' : selectedLanguage === 'hi' ? 'फ़ॉर्मूला गाइड' : 'Formulas & Guide'}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
                  </button>

                  {/* Share Button */}
                  <button
                    type="button"
                    onClick={handleShare}
                    className="w-full min-h-[50px] flex items-center justify-between px-3.5 py-2.5 text-[15px] font-medium text-[#1C1C1E] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <IosIconBadge icon={Share2} color="blue" size="sm" />
                      <span className="truncate">
                        {selectedLanguage === 'bn' ? 'শেয়ার করুন' : selectedLanguage === 'hi' ? 'शेयर करें' : 'Share App'}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
                  </button>
                </motion.div>
              )}
              </AnimatePresence>
            </div>
          </div>

          {/* Second Row: Full-Width Budget Mode Bar (visible on Calculator tab) */}
          {activeTab === 'calculator' && (
          <button
            type="button"
            role="switch"
            aria-checked={budgetMode}
            onClick={() => setBudgetMode(!budgetMode)}
            className="w-full min-h-[52px] px-4 py-2.5 rounded-[14px] bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] hover:bg-[#FFFFFF] dark:hover:bg-[#2C2C2E]/80 transition-colors flex items-center justify-between gap-3 cursor-pointer shadow-[0_1px_3px_rgba(0,0,0,0.04)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
            title={selectedLanguage === 'bn' ? 'বাজেট মোড' : selectedLanguage === 'hi' ? 'बजट मोड' : 'Budget Mode'}
          >
            <span className="flex items-center gap-3 min-w-0">
              <IosIconBadge
                icon={DollarSign}
                color={budgetMode ? 'green' : 'indigo'}
                size="sm"
              />
              <span className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white truncate">
                {selectedLanguage === 'bn' ? 'বাজেট মোড' : selectedLanguage === 'hi' ? 'बजट मोड' : 'Budget Mode'}
              </span>
            </span>

            {/* Native iOS Green Toggle Switch */}
            <span
              aria-hidden="true"
              className={`relative inline-flex h-[31px] w-[51px] shrink-0 items-center rounded-full transition-colors duration-200 ${
                budgetMode ? 'bg-[#34C759]' : 'bg-[#E5E5EA] dark:bg-[#3A3A3C]'
              }`}
            >
              <span
                className={`inline-block h-[27px] w-[27px] transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  budgetMode ? 'translate-x-[22px]' : 'translate-x-[2px]'
                }`}
              />
            </span>
          </button>
          )}
        </header>

        {/* Active View Routing */}
        {activeTab === 'market' ? (
          <div className="space-y-5">
            <div>
              <h2 className="ios-heading-large text-[28px] sm:text-[30px] text-[#000000] dark:text-white">
                {t.marketLibraryHeading}
              </h2>
              <p className="text-[14px] sm:text-[15px] text-[#6B7280] dark:text-[#8E8E93] mt-1">
                {t.marketLibrarySubheading}
              </p>
            </div>
            <QuickPresets
              currency={selectedCurrency}
              onSelectPrice={handleSelectPricePreset}
              weightKgInput={weightKgInput}
              weightGInput={weightGInput}
              onSetKgInput={setWeightKgInput}
              onSetGInput={setWeightGInput}
              t={t}
              user={user}
              activePresetName={budgetMode ? budgetActivePresetName : activePresetName}
              showWeightActions={false}
              expandedGrid={true}
            />
          </div>
        ) : activeTab === 'receipt' ? (
          <div className="space-y-6">
            <div>
              <h2 className="ios-heading-large text-[28px] sm:text-[30px] text-[#000000] dark:text-white">
                {t.ledgerHeading}
              </h2>
              <p className="text-[14px] sm:text-[15px] text-[#6B7280] dark:text-[#8E8E93] mt-1">
                {selectedLanguage === 'bn'
                  ? 'আপনার বাজারের হিসাব সংরক্ষণ, ডিসকাউন্ট এবং প্রিন্ট করুন।'
                  : selectedLanguage === 'hi'
                  ? 'अपनी रसीदें सहेजें, छूट जोड़ें और प्रिंट करें।'
                  : 'Manage active shopping totals, export thermal receipts, or restore saved trips.'}
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <ReceiptLedger
                  items={savedItems}
                  currency={selectedCurrency}
                  onRemoveItem={handleRemoveSavedItem}
                  onClearAll={handleClearAllSaved}
                  onAddItem={handleSaveToLedger}
                  currentItemReady={budgetMode ? isBudgetValid : isValid}
                  currentItemDetails={{
                    name: budgetMode ? budgetActivePresetName : activePresetName,
                    pricePerKg: budgetMode ? budgetPriceNum : priceNum,
                    weightGrams: budgetMode ? budgetWeightGrams : weightNum,
                    totalPrice: budgetMode ? budgetNum : totalPrice,
                  }}
                  t={t}
                />
              </div>
              <div className="lg:col-span-5">
                <ReceiptHistoryPanel
                  history={receiptHistory}
                  canSaveCurrent={savedItems.length > 0}
                  currentCurrency={selectedCurrency}
                  language={selectedLanguage}
                  onSaveCurrentReceipt={handleSaveCurrentTrip}
                  onRestoreSnapshot={handleRestoreSnapshot}
                  onDeleteSnapshot={handleDeleteSnapshot}
                />
              </div>
            </div>
          </div>
        ) : activeTab === 'settings' ? (
          settingsSubPage === 'support' ? (
            <SupportView
              language={selectedLanguage}
              onBack={() => setSettingsSubPage('root')}
              backLabel="Settings"
            />
          ) : settingsSubPage === 'guide' ? (
            <GuideView
              language={selectedLanguage}
              t={t}
              onBack={() => setSettingsSubPage('root')}
            />
          ) : settingsSubPage === 'about' ? (
            <div className="max-w-xl mx-auto w-full flex-1 flex flex-col justify-center items-start py-2">
              <button
                type="button"
                onClick={() => setSettingsSubPage('root')}
                className="mb-4 flex items-center gap-1.5 min-h-[44px] px-2 text-[15px] font-medium text-[#007AFF] dark:text-[#0A84FF] hover:opacity-80 transition-opacity cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" strokeWidth={2} />
                <span>Settings</span>
              </button>
              <div className="w-full bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col items-center text-center">
                <h2 className="ios-heading-large text-[28px] sm:text-[30px] text-[#000000] dark:text-white mb-1">
                  Dev Surojit
                </h2>
                <span className="text-[12px] font-medium tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] uppercase mb-5">
                  Full-Stack Developer &amp; App Creator
                </span>
                <div className="w-full bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[14px] p-4 mb-5 text-center">
                  <p className="text-[14px] sm:text-[15px] text-[#3C3C43] dark:text-[#EBEBF5]/90 leading-[1.45]">
                    Hi! I created HisabPro to make everyday weight-to-price calculations instant and seamless. Feel free to explore my developer portfolio to view more projects!
                  </p>
                </div>
                <a
                  href="https://dev-surojit.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full mb-5 min-h-[54px] px-4 py-3 rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] bg-white dark:bg-[#2C2C2E] hover:bg-[#F2F2F7] dark:hover:bg-[#3A3A3C] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <IosIconBadge icon={Globe} color="blue" size="sm" />
                    <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                      dev-surojit.vercel.app
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <ExternalLink className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF]" strokeWidth={2} />
                    <ChevronRight className="w-5 h-5 text-[#C7C7CC] dark:text-[#48484A]" strokeWidth={2} />
                  </div>
                </a>
                <button
                  type="button"
                  onClick={() => setSettingsSubPage('root')}
                  className="w-full min-h-[46px] py-3 px-6 rounded-[12px] ios-btn-primary font-semibold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-[18px] h-[18px] text-white" strokeWidth={2} />
                  <span>Back to Settings</span>
                </button>
              </div>
            </div>
          ) : (
            <SettingsView
              user={user}
              authLoading={authLoading}
              theme={theme}
              onChangeTheme={setTheme}
              selectedCurrency={selectedCurrency}
              currencies={CURRENCIES}
              onChangeCurrency={setSelectedCurrency}
              selectedLanguage={selectedLanguage}
              languages={LANGUAGES}
              onChangeLanguage={setSelectedLanguage}
              calcMode={calcMode}
              onChangeCalcMode={(mode) => {
                setCalcMode(mode);
                setActiveTab('calculator');
              }}
              t={t}
              onOpenReceiptSettings={() => setReceiptSettingsOpen(true)}
              onOpenLegal={(tab) => {
                setLegalTab(tab);
                setLegalOpen(true);
              }}
              onNavigateSubPage={setSettingsSubPage}
              onShare={handleShare}
            />
          )
        ) : (
        <>
        {/* Dashboard Grid (Calculator Tab) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* Main Calculation Column */}
          <div className="lg:col-span-7 space-y-6">

            {/* Interactive Calculator Card */}
            <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] [perspective:2000px]">
              {/* iOS Segmented Mode Switcher */}
              <div
                role="tablist"
                aria-label="Calculator modes"
                className="grid grid-cols-4 bg-[#F2F2F7] dark:bg-[#2C2C2E] p-1 rounded-[12px] border border-[#E5E5EA] dark:border-[#38383A] mb-5 gap-1"
              >
                {(
                  [
                    {
                      id: 'standard' as const,
                      label: selectedLanguage === 'bn' ? 'দাম' : selectedLanguage === 'hi' ? 'कीमत' : 'Price',
                      icon: Calculator,
                    },
                    {
                      id: 'budget' as const,
                      label: selectedLanguage === 'bn' ? 'বাজেট' : selectedLanguage === 'hi' ? 'बजट' : 'Budget',
                      icon: DollarSign,
                    },
                    {
                      id: 'compare' as const,
                      label: selectedLanguage === 'bn' ? 'তুলনা' : selectedLanguage === 'hi' ? 'तुलना' : 'Compare',
                      icon: Scale,
                    },
                    {
                      id: 'converter' as const,
                      label: selectedLanguage === 'bn' ? 'ইউনিট' : selectedLanguage === 'hi' ? 'यूनिट' : 'Units',
                      icon: ArrowLeftRight,
                    },
                  ]
                ).map((modeOpt) => {
                  const active = calcMode === modeOpt.id;
                  const IconComp = modeOpt.icon;
                  return (
                    <button
                      key={modeOpt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCalcMode(modeOpt.id)}
                      className={`min-h-[36px] px-1 sm:px-2 py-1.5 rounded-[9px] text-[12.5px] sm:text-[13px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-[#1C1C1E] text-[#007AFF] dark:text-[#0A84FF] font-semibold shadow-sm'
                          : 'text-[#6B7280] dark:text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white'
                      }`}
                    >
                      <IconComp className="hidden sm:block w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                      <span>{modeOpt.label}</span>
                    </button>
                  );
                })}
              </div>

              {calcMode === 'compare' ? (
                <CompareModePanel
                  currency={selectedCurrency}
                  language={selectedLanguage}
                  onUsePriceInCalculator={handleUseComparedPrice}
                />
              ) : calcMode === 'converter' ? (
                <UnitConverterPanel
                  language={selectedLanguage}
                  onApplyGramsToCalculator={handleApplyConvertedGrams}
                />
              ) : (
              <motion.div
                initial={false}
                animate={{ rotateY: budgetMode ? 180 : 0 }}
                transition={{ duration: 0.55, type: 'spring', stiffness: 260, damping: 22 }}
                className="relative w-full [transform-style:preserve-3d] grid"
              >

                {/* --- FRONT FACE (Standard Mode) --- */}
                <div
                  className={`col-start-1 row-start-1 w-full flex flex-col gap-5 ${budgetMode ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5E5EA] dark:border-[#38383A]">
                    <div className="flex items-center gap-3 min-w-0">
                      <IosIconBadge icon={Calculator} color="blue" size="sm" />
                      <h2 className="ios-section-title text-[16px] sm:text-[17px] text-[#1C1C1E] dark:text-white truncate">
                        {t.calcControls}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="min-h-[38px] flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] text-[14px] font-semibold ios-btn-primary text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-[16px] h-[16px] text-white" strokeWidth={2} />
                      <span>{t.clearFields}</span>
                    </button>
                  </div>

                  <div className="space-y-5">

                    {/* Price per KG Input */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <label
                          htmlFor="price-per-kg-input"
                          className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block"
                        >
                          {t.pricePerKgLabel}
                        </label>
                        {activePresetName && (
                          <span className="text-[12px] font-medium text-[#007AFF] dark:text-[#0A84FF] flex items-center gap-1 truncate">
                            <Tag className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                            <span className="truncate">{t.presetActive}: {t.items[activePresetName] || activePresetName}</span>
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <span className="text-[#6B7280] dark:text-[#8E8E93] font-medium font-mono text-[15px]">
                            {selectedCurrency.symbol}
                          </span>
                        </div>
                        <input
                          id="price-per-kg-input"
                          type="text"
                          inputMode="decimal"
                          value={pricePerKg}
                          onChange={handlePriceChange}
                          onFocus={handlePriceFocus}
                          placeholder="0.00"
                          className="w-full min-h-[48px] pl-9 pr-20 py-3 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[12px] text-[15px] font-medium text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:bg-white dark:focus:bg-[#1C1C1E] focus:ring-2 focus:ring-[#007AFF] transition-all font-mono tabular-nums"
                        />
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                          <span className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em]">
                            {t.perKgUnit}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Weight Input with Kilograms and Grams Side-by-Side */}
                    <div>
                      <div className="grid grid-cols-2 gap-3.5">
                        {/* Kilograms (kg) Input */}
                        <div>
                          <label
                            htmlFor="weight-kg-input"
                            className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-2"
                          >
                            {t.kgUnit}
                          </label>
                          <div className="relative">
                            <input
                              id="weight-kg-input"
                              type="number"
                              step="any"
                              inputMode="decimal"
                              value={weightKgInput}
                              onChange={handleKgChange}
                              onFocus={handleKgFocus}
                              onBlur={handleKgBlur}
                              placeholder="0"
                              className="w-full min-h-[48px] px-4 py-3 pr-12 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[12px] text-[15px] font-medium text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:bg-white dark:focus:bg-[#1C1C1E] focus:ring-2 focus:ring-[#007AFF] transition-all font-mono tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                              <span className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em]">
                                kg
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Grams (g) Input */}
                        <div>
                          <label
                            htmlFor="weight-g-input"
                            className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-2"
                          >
                            {t.gramsUnit}
                          </label>
                          <div className="relative">
                            <input
                              id="weight-g-input"
                              type="number"
                              step="any"
                              inputMode="decimal"
                              value={weightGInput}
                              onChange={handleGChange}
                              onFocus={handleGFocus}
                              onBlur={handleGBlur}
                              placeholder="0"
                              className="w-full min-h-[48px] px-4 py-3 pr-10 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[12px] text-[15px] font-medium text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:bg-white dark:focus:bg-[#1C1C1E] focus:ring-2 focus:ring-[#007AFF] transition-all font-mono tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                              <span className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em]">
                                g
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Combined Value Info */}
                      <div className="mt-2 flex flex-wrap justify-between items-center gap-2 text-[12px] text-[#6B7280] dark:text-[#8E8E93]">
                        <span>
                          {t.presetActive === 'প্রিসেট'
                            ? 'উভয় বাক্সের মান একত্রিত করে মোট ওজন হিসাব করা হবে'
                            : t.presetActive === 'प्रीसेट'
                            ? 'दोनों बक्सों के मानों को मिलाकर कुल वजन की गणना की जाएगी'
                            : 'Values from both fields are combined for total weight'}
                        </span>
                        {weightNum > 0 && (
                          <span className="font-mono font-medium text-[#007AFF] dark:text-[#0A84FF] tabular-nums">
                            = {weightNum}{t.presetActive === 'প্রিসেট' ? 'গ্রাম' : t.presetActive === 'प्रीसेट' ? 'ग्राम' : 'g'} ({formatWeightFriendly(weightNum)})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Dynamic Slider (0g to sliderMax) */}
                    <div className="bg-[#F2F2F7] dark:bg-[#2C2C2E] rounded-[14px] p-4 border border-[#E5E5EA] dark:border-[#38383A]">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
                        <div>
                          <span className="text-[14px] font-medium text-[#1C1C1E] dark:text-white block">
                            {t.sliderHeading}
                          </span>
                          <span className="text-[12px] text-[#6B7280] dark:text-[#8E8E93]">
                            {t.sliderSubheading}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-semibold text-[#007AFF] dark:text-[#0A84FF] font-mono tabular-nums">
                            {formatWeightFriendly(weightNum)}
                          </span>
                          <select
                            aria-label="Maximum slider scale"
                            value={sliderMax}
                            onChange={(e) => setSliderMax(Number(e.target.value))}
                            className="text-[13px] font-medium text-[#1C1C1E] dark:text-white bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] px-2.5 py-1 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#007AFF] cursor-pointer"
                          >
                            <option value={2000}>{t.presetActive === 'প্রিসেট' ? 'সর্বোচ্চ: ২ কেজি' : t.presetActive === 'प्रीसेट' ? 'अधिकतम: 2 किग्रा' : 'Max: 2 kg'}</option>
                            <option value={5000}>{t.presetActive === 'প্রিসেট' ? 'সর্বোচ্চ: ৫ কেজি' : t.presetActive === 'प्रीसेट' ? 'अधिकतम: 5 किग्रा' : 'Max: 5 kg'}</option>
                            <option value={10000}>{t.presetActive === 'প্রিসেট' ? 'সর্বোচ্চ: ১০ কেজি' : t.presetActive === 'प्रीसेट' ? 'अधिकतम: 10 किग्रा' : 'Max: 10 kg'}</option>
                            <option value={25000}>{t.presetActive === 'প্রিসেট' ? 'সর্বোচ্চ: ২৫ কেজি' : t.presetActive === 'प्रीसेट' ? 'अधिकतम: 25 किग्रा' : 'Max: 25 kg'}</option>
                            <option value={50000}>{t.presetActive === 'প্রিসেট' ? 'সর্বোচ্চ: ৫০ কেজি' : t.presetActive === 'प्रीसेट' ? 'अधिकतम: 50 किग्रा' : 'Max: 50 kg'}</option>
                            <option value={100000}>{t.presetActive === 'প্রিসেট' ? 'সর্বোচ্চ: ১০০ কেজি' : t.presetActive === 'प्रीसेट' ? 'अधिकतम: 100 किग्रा' : 'Max: 100 kg'}</option>
                            <option value={250000}>{t.presetActive === 'প্রিসেট' ? 'সর্বোচ্চ: ২৫০ কেজি' : t.presetActive === 'प्रीसेट' ? 'अधिकतम: 250 किग्रा' : 'Max: 250 kg'}</option>
                            <option value={500000}>{t.presetActive === 'প্রিসেট' ? 'সর্বোচ্চ: ৫০০ কেজি' : t.presetActive === 'प्रीसेट' ? 'अधिकतम: 500 किग्रा' : 'Max: 500 kg'}</option>
                          </select>
                        </div>
                      </div>
                      <input
                        aria-label={t.sliderHeading}
                        type="range"
                        min="0"
                        max={sliderMax}
                        step={sliderMax <= 2000 ? 5 : sliderMax <= 10000 ? 50 : sliderMax <= 50000 ? 250 : 1000}
                        value={Math.min(weightNum, sliderMax)}
                        onChange={handleWeightSliderChange}
                        className="ios-slider w-full cursor-pointer"
                      />
                      <div className="flex justify-between text-[11px] text-[#6B7280] dark:text-[#8E8E93] mt-2 font-mono tabular-nums">
                        <span>{formatSliderTick(0)}</span>
                        <span>{formatSliderTick(sliderMax * 0.25)}</span>
                        <span>{formatSliderTick(sliderMax * 0.5)}</span>
                        <span>{formatSliderTick(sliderMax * 0.75)}</span>
                        <span>{formatSliderTick(sliderMax)}</span>
                      </div>
                    </div>

                    {/* Primary Display Output Card (iOS Blue Anchor) */}
                    <div className="bg-[#007AFF] dark:bg-[#0A84FF] text-white rounded-[16px] p-5 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <span className="text-white/85 text-[12px] font-medium uppercase tracking-[0.04em] block mb-1">
                            {t.calculatedPriceLabel}
                          </span>
                          <div className="flex items-baseline gap-2">
                            <span className="text-[32px] sm:text-[38px] font-bold font-mono tracking-[-0.02em] leading-none tabular-nums">
                              {selectedCurrency.symbol}
                              {isValid ? totalPrice.toFixed(2) : '0.00'}
                            </span>
                            {isValid && (
                              <span className="text-white/80 text-[13px] font-medium font-mono">
                                {selectedCurrency.code}
                              </span>
                            )}
                          </div>
                        </div>

                        {isValid ? (
                          <div className="text-left sm:text-right bg-white/15 rounded-[12px] p-3 border border-white/20">
                            <div className="text-[12px] font-medium text-white/85">
                              {t.formulaReference}
                            </div>
                            <div className="text-[13px] font-mono font-semibold text-white mt-0.5 tabular-nums">
                              ({priceNum.toFixed(2)} / 1000) × {weightNum}{t.presetActive === 'প্রিসেট' ? 'গ্রাম' : t.presetActive === 'प्रीसेट' ? 'ग्राम' : 'g'}
                            </div>
                          </div>
                        ) : (
                          <div className="text-[13px] text-white/90 leading-[1.45] max-w-xs">
                            {t.enterDetailsPrompt}
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                </div>

                {/* --- BACK FACE (Budget Mode) --- */}
                <div
                  className={`col-start-1 row-start-1 w-full flex flex-col gap-5 ${!budgetMode ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                >
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5E5EA] dark:border-[#38383A]">
                    <div className="flex items-center gap-3 min-w-0">
                      <IosIconBadge icon={DollarSign} color="green" size="sm" />
                      <h2 className="ios-section-title text-[16px] sm:text-[17px] text-[#1C1C1E] dark:text-white truncate">
                        {selectedLanguage === 'bn' ? 'বাজেট মোড' : selectedLanguage === 'hi' ? 'बजट मोड' : 'Budget Mode'}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="min-h-[38px] flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] text-[14px] font-semibold ios-btn-primary text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-[16px] h-[16px] text-white" strokeWidth={2} />
                      <span>{t.clearFields}</span>
                    </button>
                  </div>

                  <div className="space-y-5">
                    {/* Price per KG Input */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <label
                          htmlFor="budget-price-per-kg-input"
                          className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block"
                        >
                          {t.pricePerKgLabel}
                        </label>
                        {budgetActivePresetName && (
                          <span className="text-[12px] font-medium text-[#007AFF] dark:text-[#0A84FF] flex items-center gap-1 truncate">
                            <Tag className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                            <span className="truncate">{t.presetActive}: {t.items[budgetActivePresetName] || budgetActivePresetName}</span>
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <span className="text-[#6B7280] dark:text-[#8E8E93] font-medium font-mono text-[15px]">
                            {selectedCurrency.symbol}
                          </span>
                        </div>
                        <input
                          id="budget-price-per-kg-input"
                          type="text"
                          inputMode="decimal"
                          value={budgetPricePerKg}
                          onChange={handleBudgetPriceChange}
                          onFocus={handleBudgetPriceFocus}
                          placeholder="0.00"
                          className="w-full min-h-[48px] pl-9 pr-20 py-3 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[12px] text-[15px] font-medium text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:bg-white dark:focus:bg-[#1C1C1E] focus:ring-2 focus:ring-[#007AFF] transition-all font-mono tabular-nums"
                        />
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                          <span className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em]">
                            {t.perKgUnit}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Budget Amount Input */}
                    <div>
                      <label
                        htmlFor="budget-amount-input"
                        className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-2"
                      >
                        {selectedLanguage === 'bn' ? 'আপনার বাজেট' : selectedLanguage === 'hi' ? 'आपका बजट' : 'Your Budget'}
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <span className="text-[#6B7280] dark:text-[#8E8E93] font-medium font-mono text-[15px]">
                            {selectedCurrency.symbol}
                          </span>
                        </div>
                        <input
                          id="budget-amount-input"
                          type="text"
                          inputMode="decimal"
                          value={budgetInput}
                          onChange={handleBudgetChange}
                          onFocus={handleBudgetFocus}
                          placeholder="0.00"
                          className="w-full min-h-[48px] pl-9 pr-4 py-3 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[12px] text-[15px] font-medium text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:bg-white dark:focus:bg-[#1C1C1E] focus:ring-2 focus:ring-[#007AFF] transition-all font-mono tabular-nums"
                        />
                      </div>
                    </div>

                    {/* Budget Slider */}
                    <div className="bg-[#F2F2F7] dark:bg-[#2C2C2E] rounded-[14px] p-4 border border-[#E5E5EA] dark:border-[#38383A]">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
                        <span className="text-[14px] font-medium text-[#1C1C1E] dark:text-white block">
                          {selectedLanguage === 'bn' ? 'বাজেট সামঞ্জস্য করুন' : selectedLanguage === 'hi' ? 'बजट समायोजित करें' : 'Fine-tune Budget'}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-semibold text-[#007AFF] dark:text-[#0A84FF] font-mono tabular-nums">
                            {selectedCurrency.symbol}{budgetNum.toFixed(0)}
                          </span>
                          <select
                            aria-label="Maximum budget scale"
                            value={budgetSliderMax}
                            onChange={(e) => setBudgetSliderMax(Number(e.target.value))}
                            className="text-[13px] font-medium text-[#1C1C1E] dark:text-white bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] px-2.5 py-1 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#007AFF] cursor-pointer"
                          >
                            <option value={100}>Max: {selectedCurrency.symbol}100</option>
                            <option value={500}>Max: {selectedCurrency.symbol}500</option>
                            <option value={1000}>Max: {selectedCurrency.symbol}1,000</option>
                            <option value={5000}>Max: {selectedCurrency.symbol}5,000</option>
                            <option value={10000}>Max: {selectedCurrency.symbol}10,000</option>
                            <option value={50000}>Max: {selectedCurrency.symbol}50,000</option>
                            <option value={100000}>Max: {selectedCurrency.symbol}100,000</option>
                          </select>
                        </div>
                      </div>
                      <input
                        aria-label="Fine-tune Budget"
                        type="range"
                        min="0"
                        max={budgetSliderMax}
                        step={budgetSliderMax <= 100 ? 1 : budgetSliderMax <= 1000 ? 5 : budgetSliderMax <= 5000 ? 50 : budgetSliderMax <= 10000 ? 100 : 500}
                        value={Math.min(budgetNum, budgetSliderMax)}
                        onChange={handleBudgetSliderChange}
                        className="ios-slider w-full cursor-pointer"
                      />
                      <div className="flex justify-between text-[11px] text-[#6B7280] dark:text-[#8E8E93] mt-2 font-mono tabular-nums">
                        <span>{selectedCurrency.symbol}0</span>
                        <span>{selectedCurrency.symbol}{budgetSliderMax * 0.25}</span>
                        <span>{selectedCurrency.symbol}{budgetSliderMax * 0.5}</span>
                        <span>{selectedCurrency.symbol}{budgetSliderMax * 0.75}</span>
                        <span>{selectedCurrency.symbol}{budgetSliderMax}</span>
                      </div>
                    </div>

                    {/* Budget Output Banner */}
                    <div className="bg-[#007AFF] dark:bg-[#0A84FF] text-white rounded-[16px] p-5 sm:p-6">
                      <div className="mb-3">
                        <span className="text-[12px] font-medium text-white/85 uppercase tracking-[0.04em] block">
                          {selectedLanguage === 'bn' ? 'আপনি পাবেন' : selectedLanguage === 'hi' ? 'आपको मिलेगा' : 'You will get'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3.5">
                        <div>
                          <label className="text-[12px] font-medium text-white/85 uppercase tracking-[0.04em] block mb-1.5">
                            {t.kgUnit}
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              readOnly
                              value={isBudgetValid ? Math.floor(budgetWeightGrams / 1000) : '0'}
                              className="w-full min-h-[46px] px-4 py-2.5 bg-white/15 border border-white/25 rounded-[12px] text-[18px] font-bold text-white focus:outline-none font-mono tabular-nums"
                            />
                            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                              <span className="text-[12px] font-medium text-white/75 uppercase">kg</span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="text-[12px] font-medium text-white/85 uppercase tracking-[0.04em] block mb-1.5">
                            {t.gramsUnit}
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              readOnly
                              value={isBudgetValid ? Math.floor(budgetWeightGrams % 1000) : '0'}
                              className="w-full min-h-[46px] px-4 py-2.5 bg-white/15 border border-white/25 rounded-[12px] text-[18px] font-bold text-white focus:outline-none font-mono tabular-nums"
                            />
                            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                              <span className="text-[12px] font-medium text-white/75 uppercase">g</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap justify-between items-center gap-2 text-[12px] text-white/85">
                        <span>
                          {selectedLanguage === 'bn' ? 'হিসাব:' : selectedLanguage === 'hi' ? 'गणना:' : 'Calculation:'}
                        </span>
                        {isBudgetValid ? (
                          <span className="font-mono font-medium text-white bg-white/15 border border-white/20 px-2.5 py-0.5 rounded-[8px] tabular-nums">
                            {budgetNum.toFixed(2)} ÷ ({budgetPriceNum.toFixed(2)} / 1000) = {budgetWeightGrams.toFixed(0)}g
                          </span>
                        ) : (
                          <span>
                            {selectedLanguage === 'bn' ? 'মূল্য এবং আপনার বাজেট লিখুন' : selectedLanguage === 'hi' ? 'मूल्य और अपना बजट दर्ज करें' : 'Enter price and your budget'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

              </motion.div>
              )}
            </div>

            {/* Price Breakdown Component */}
            {(calcMode === 'standard' || calcMode === 'budget') && (
              <PriceBreakdown
                pricePerKg={budgetMode ? budgetPriceNum : priceNum}
                currency={selectedCurrency}
                t={t}
              />
            )}

          </div>

          {/* Presets Sidebar */}
          <div className="lg:col-span-5 space-y-6">
            <QuickPresets
              currency={selectedCurrency}
              onSelectPrice={handleSelectPricePreset}
              weightKgInput={weightKgInput}
              weightGInput={weightGInput}
              onSetKgInput={setWeightKgInput}
              onSetGInput={setWeightGInput}
              t={t}
              user={user}
              activePresetName={budgetMode ? budgetActivePresetName : activePresetName}
            />
          </div>

        </div>

        {/* Shopping Receipt Ledger */}
        <ReceiptLedger
          items={savedItems}
          currency={selectedCurrency}
          onRemoveItem={handleRemoveSavedItem}
          onClearAll={handleClearAllSaved}
          onAddItem={handleSaveToLedger}
          currentItemReady={budgetMode ? isBudgetValid : isValid}
          currentItemDetails={{
            name: budgetMode ? budgetActivePresetName : activePresetName,
            pricePerKg: budgetMode ? budgetPriceNum : priceNum,
            weightGrams: budgetMode ? budgetWeightGrams : weightNum,
            totalPrice: budgetMode ? budgetNum : totalPrice,
          }}
          t={t}
        />
        </>
        )}

        {/* Footer */}
        <footer id="app-footer" className="mt-auto pt-6 border-t border-[#E5E5EA] dark:border-[#38383A] text-center flex flex-col items-center justify-between gap-2.5 text-[12px] text-[#6B7280] dark:text-[#8E8E93] font-normal pb-4">
          <p>© 2026 {t.appName} · Kitchen &amp; Shopping Price Utility</p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[13px] font-medium">
            <button
              type="button"
              onClick={() => {
                setLegalTab('terms');
                setLegalOpen(true);
              }}
              className="text-[#007AFF] dark:text-[#0A84FF] hover:underline transition-colors cursor-pointer whitespace-nowrap"
            >
              {selectedLanguage === 'bn' ? 'ব্যবহারের শর্তাবলী' : selectedLanguage === 'hi' ? 'सेवा की शर्तें' : 'Terms of Service'}
            </button>
            <span className="text-[#C7C7CC] dark:text-[#48484A] select-none" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                setLegalTab('privacy');
                setLegalOpen(true);
              }}
              className="text-[#007AFF] dark:text-[#0A84FF] hover:underline transition-colors cursor-pointer whitespace-nowrap"
            >
              {selectedLanguage === 'bn' ? 'গোপনীয়তা নীতি' : selectedLanguage === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}
            </button>
            <span className="text-[#C7C7CC] dark:text-[#48484A] select-none" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                setLegalTab('cookies');
                setLegalOpen(true);
              }}
              className="text-[#007AFF] dark:text-[#0A84FF] hover:underline transition-colors cursor-pointer whitespace-nowrap"
            >
              {selectedLanguage === 'bn' ? 'কুকি নীতি' : selectedLanguage === 'hi' ? 'कुकी नीति' : 'Cookie Policy'}
            </button>
            <span className="text-[#C7C7CC] dark:text-[#48484A] select-none" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                setActiveTab('settings');
                setSettingsSubPage('support');
              }}
              className="text-[#007AFF] dark:text-[#0A84FF] hover:underline transition-colors cursor-pointer whitespace-nowrap"
            >
              {selectedLanguage === 'bn' ? 'সাপোর্ট' : selectedLanguage === 'hi' ? 'सपोर्ट' : 'Contact Support'}
            </button>
            <span className="text-[#C7C7CC] dark:text-[#48484A] select-none" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setShowAbout(true)}
              className="text-[#007AFF] dark:text-[#0A84FF] hover:underline transition-colors cursor-pointer whitespace-nowrap"
            >
              {selectedLanguage === 'bn' ? 'ডেভেলপার সম্পর্কে' : selectedLanguage === 'hi' ? 'डेवलपर के बारे में' : 'About the Developer'}
            </button>
          </div>
        </footer>

          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Floating Apple iOS Dock */}
      {!showAbout && (
        <nav
          aria-label="Mobile Tab Bar"
          className="md:hidden fixed bottom-3 left-3 right-3 z-40 max-w-[400px] mx-auto rounded-[28px] bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-2xl backdrop-saturate-150 border border-black/[0.08] dark:border-white/[0.14] shadow-[0_12px_32px_rgba(0,0,0,0.12),0_2px_6px_rgba(0,0,0,0.06)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)] p-1.5"
          style={{ paddingBottom: 'max(6px, env(safe-area-inset-bottom))' }}
        >
          <div className="grid grid-cols-4 items-center gap-1">
            {(
              [
                {
                  id: 'calculator' as const,
                  label: selectedLanguage === 'bn' ? 'হিসাব' : selectedLanguage === 'hi' ? 'कैलकुलेटर' : 'Calculator',
                  icon: Calculator,
                  activeSquircle: 'bg-[#007AFF] dark:bg-[#0A84FF] shadow-[0_3px_10px_rgba(0,122,255,0.35)]',
                },
                {
                  id: 'market' as const,
                  label: selectedLanguage === 'bn' ? 'বাজার' : selectedLanguage === 'hi' ? 'बाज़ार' : 'Market',
                  icon: Store,
                  activeSquircle: 'bg-[#34C759] shadow-[0_3px_10px_rgba(52,199,89,0.35)]',
                },
                {
                  id: 'receipt' as const,
                  label: selectedLanguage === 'bn' ? 'রসিদ' : selectedLanguage === 'hi' ? 'रसीद' : 'Receipts',
                  icon: Receipt,
                  badge: savedItems.length,
                  activeSquircle: 'bg-[#FF9500] shadow-[0_3px_10px_rgba(255,149,0,0.35)]',
                },
                {
                  id: 'settings' as const,
                  label: selectedLanguage === 'bn' ? 'সেটিংস' : selectedLanguage === 'hi' ? 'सेटिंग्स' : 'Settings',
                  icon: Settings,
                  activeSquircle: 'bg-[#5856D6] shadow-[0_3px_10px_rgba(88,86,214,0.35)]',
                },
              ]
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              const IconComp = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`relative min-h-[54px] py-1 px-1 flex flex-col items-center justify-center gap-1 rounded-[22px] transition-all duration-200 active:scale-95 cursor-pointer ${
                    isActive
                      ? 'bg-black/[0.06] dark:bg-white/[0.12] text-[#1C1C1E] dark:text-white'
                      : 'text-[#6B7280] dark:text-[#8E8E93] hover:bg-black/[0.03] dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <div
                    className={`relative w-[32px] h-[32px] rounded-[10px] flex items-center justify-center transition-all duration-200 ${
                      isActive
                        ? `${tab.activeSquircle} text-white scale-[1.03]`
                        : 'bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#6B7280] dark:text-[#AEAEB2] border border-black/[0.05] dark:border-white/[0.08]'
                    }`}
                  >
                    <IconComp className="w-[17px] h-[17px]" strokeWidth={isActive ? 2.15 : 1.85} />
                    {typeof tab.badge === 'number' && tab.badge > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#FF3B30] text-white text-[10px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white dark:ring-[#1C1C1E] shadow-sm">
                        {tab.badge}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[10.5px] leading-none tracking-[-0.01em] ${
                      isActive
                        ? 'font-semibold text-[#1C1C1E] dark:text-white'
                        : 'font-medium text-[#6B7280] dark:text-[#8E8E93]'
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Legal & Privacy Center Modal */}
      <AnimatePresence>
        {legalOpen && (
          <LegalModal
            isOpen={legalOpen}
            onClose={() => setLegalOpen(false)}
            initialTab={legalTab}
            language={selectedLanguage}
          />
        )}
      </AnimatePresence>
      <ReceiptSettingsModal
        isOpen={receiptSettingsOpen}
        onClose={() => setReceiptSettingsOpen(false)}
        language={selectedLanguage}
      />
    </div>
  );
}
