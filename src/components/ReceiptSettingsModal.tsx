import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Save,
  Receipt,
  Store,
  User as UserIcon,
  Phone,
  Mail,
  MessageCircle,
  Share2,
  RotateCcw,
} from 'lucide-react';
import { LanguageCode } from '../translations';
import IosIconBadge from './IosIconBadge';

interface ReceiptSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: LanguageCode;
}

function IosSwitch({
  id,
  checked,
  onChange,
  label,
}: {
  id: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3 px-4 min-h-[48px]">
      <label
        htmlFor={id}
        className="text-[15px] font-normal text-[#1C1C1E] dark:text-white cursor-pointer flex-1 leading-[1.4]"
      >
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-[31px] w-[51px] shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] ${
          checked ? 'bg-[#34C759]' : 'bg-[#E5E5EA] dark:bg-[#3A3A3C]'
        }`}
      >
        <span
          className={`inline-block h-[27px] w-[27px] transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-[22px]' : 'translate-x-[2px]'
          }`}
        />
      </button>
    </div>
  );
}

export default function ReceiptSettingsModal({ isOpen, onClose, language }: ReceiptSettingsModalProps) {
  const [shopName, setShopName] = useState('');
  const [shopNameFontSize, setShopNameFontSize] = useState('18px');
  const [shopNameFontStyle, setShopNameFontStyle] = useState('bold');
  const [shopNameColor, setShopNameColor] = useState('#000000');

  const [ownerName, setOwnerName] = useState('');
  const [ownerNameFontSize, setOwnerNameFontSize] = useState('11px');
  const [ownerNameFontStyle, setOwnerNameFontStyle] = useState('normal');
  const [ownerNameColor, setOwnerNameColor] = useState('#475569');
  const [showOwnerLabel, setShowOwnerLabel] = useState(false);
  const [showSubtitle, setShowSubtitle] = useState(true);
  const [mobileNumber, setMobileNumber] = useState('');
  const [showMobile, setShowMobile] = useState(false);
  const [gmailId, setGmailId] = useState('');
  const [showGmail, setShowGmail] = useState(false);
  const [facebook, setFacebook] = useState('');
  const [showFacebook, setShowFacebook] = useState(false);
  const [instagram, setInstagram] = useState('');
  const [showInstagram, setShowInstagram] = useState(false);
  const [youtube, setYoutube] = useState('');
  const [showYoutube, setShowYoutube] = useState(false);
  const [whatsapp, setWhatsapp] = useState('');
  const [showWhatsapp, setShowWhatsapp] = useState(false);
  const [xTwitter, setXTwitter] = useState('');
  const [showXTwitter, setShowXTwitter] = useState(false);
  const [telegram, setTelegram] = useState('');
  const [showTelegram, setShowTelegram] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShopName(localStorage.getItem('receipt_shop_name') || '');
      setShopNameFontSize(localStorage.getItem('receipt_shop_name_font_size') || '18px');
      setShopNameFontStyle(localStorage.getItem('receipt_shop_name_font_style') || 'bold');
      setShopNameColor(localStorage.getItem('receipt_shop_name_color') || '#000000');

      setOwnerName(localStorage.getItem('receipt_owner_name') || '');
      setOwnerNameFontSize(localStorage.getItem('receipt_owner_name_font_size') || '11px');
      setOwnerNameFontStyle(localStorage.getItem('receipt_owner_name_font_style') || 'normal');
      setOwnerNameColor(localStorage.getItem('receipt_owner_name_color') || '#475569');

      const savedShowLabel = localStorage.getItem('receipt_show_owner_label');
      setShowOwnerLabel(savedShowLabel === 'true');
      const savedShowSubtitle = localStorage.getItem('receipt_show_subtitle');
      setShowSubtitle(savedShowSubtitle !== 'false');
      setMobileNumber(localStorage.getItem('receipt_mobile_number') || '');
      setShowMobile(localStorage.getItem('receipt_show_mobile') === 'true');
      setGmailId(localStorage.getItem('receipt_gmail_id') || '');
      setShowGmail(localStorage.getItem('receipt_show_gmail') === 'true');
      setFacebook(localStorage.getItem('receipt_facebook') || '');
      setShowFacebook(localStorage.getItem('receipt_show_facebook') === 'true');
      setInstagram(localStorage.getItem('receipt_instagram') || '');
      setShowInstagram(localStorage.getItem('receipt_show_instagram') === 'true');
      setYoutube(localStorage.getItem('receipt_youtube') || '');
      setShowYoutube(localStorage.getItem('receipt_show_youtube') === 'true');
      setWhatsapp(localStorage.getItem('receipt_whatsapp') || '');
      setShowWhatsapp(localStorage.getItem('receipt_show_whatsapp') === 'true');
      setXTwitter(localStorage.getItem('receipt_xtwitter') || '');
      setShowXTwitter(localStorage.getItem('receipt_show_xtwitter') === 'true');
      setTelegram(localStorage.getItem('receipt_telegram') || '');
      setShowTelegram(localStorage.getItem('receipt_show_telegram') === 'true');
      setShowResetConfirm(false);
    }
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem('receipt_shop_name', shopName);
    localStorage.setItem('receipt_shop_name_font_size', shopNameFontSize);
    localStorage.setItem('receipt_shop_name_font_style', shopNameFontStyle);
    localStorage.setItem('receipt_shop_name_color', shopNameColor);

    localStorage.setItem('receipt_owner_name', ownerName);
    localStorage.setItem('receipt_owner_name_font_size', ownerNameFontSize);
    localStorage.setItem('receipt_owner_name_font_style', ownerNameFontStyle);
    localStorage.setItem('receipt_owner_name_color', ownerNameColor);

    localStorage.setItem('receipt_show_owner_label', showOwnerLabel.toString());
    localStorage.setItem('receipt_show_subtitle', showSubtitle.toString());
    localStorage.setItem('receipt_mobile_number', mobileNumber);
    localStorage.setItem('receipt_show_mobile', showMobile.toString());
    localStorage.setItem('receipt_gmail_id', gmailId);
    localStorage.setItem('receipt_show_gmail', showGmail.toString());
    localStorage.setItem('receipt_facebook', facebook);
    localStorage.setItem('receipt_show_facebook', showFacebook.toString());
    localStorage.setItem('receipt_instagram', instagram);
    localStorage.setItem('receipt_show_instagram', showInstagram.toString());
    localStorage.setItem('receipt_youtube', youtube);
    localStorage.setItem('receipt_show_youtube', showYoutube.toString());
    localStorage.setItem('receipt_whatsapp', whatsapp);
    localStorage.setItem('receipt_show_whatsapp', showWhatsapp.toString());
    localStorage.setItem('receipt_xtwitter', xTwitter);
    localStorage.setItem('receipt_show_xtwitter', showXTwitter.toString());
    localStorage.setItem('receipt_telegram', telegram);
    localStorage.setItem('receipt_show_telegram', showTelegram.toString());
    onClose();
  };

  const handleResetAll = () => {
    localStorage.removeItem('receipt_shop_name');
    localStorage.removeItem('receipt_shop_name_font_size');
    localStorage.removeItem('receipt_shop_name_font_style');
    localStorage.removeItem('receipt_shop_name_color');
    localStorage.removeItem('receipt_owner_name');
    localStorage.removeItem('receipt_owner_name_font_size');
    localStorage.removeItem('receipt_owner_name_font_style');
    localStorage.removeItem('receipt_owner_name_color');
    localStorage.removeItem('receipt_show_owner_label');
    localStorage.removeItem('receipt_show_subtitle');
    localStorage.removeItem('receipt_mobile_number');
    localStorage.removeItem('receipt_show_mobile');
    localStorage.removeItem('receipt_gmail_id');
    localStorage.removeItem('receipt_show_gmail');
    localStorage.removeItem('receipt_facebook');
    localStorage.removeItem('receipt_show_facebook');
    localStorage.removeItem('receipt_instagram');
    localStorage.removeItem('receipt_show_instagram');
    localStorage.removeItem('receipt_youtube');
    localStorage.removeItem('receipt_show_youtube');
    localStorage.removeItem('receipt_whatsapp');
    localStorage.removeItem('receipt_show_whatsapp');
    localStorage.removeItem('receipt_xtwitter');
    localStorage.removeItem('receipt_show_xtwitter');
    localStorage.removeItem('receipt_telegram');
    localStorage.removeItem('receipt_show_telegram');

    setShopName('');
    setShopNameFontSize('18px');
    setShopNameFontStyle('bold');
    setShopNameColor('#000000');
    setOwnerName('');
    setOwnerNameFontSize('11px');
    setOwnerNameFontStyle('normal');
    setOwnerNameColor('#475569');
    setShowOwnerLabel(false);
    setShowSubtitle(true);
    setMobileNumber('');
    setShowMobile(false);
    setGmailId('');
    setShowGmail(false);
    setFacebook('');
    setShowFacebook(false);
    setInstagram('');
    setShowInstagram(false);
    setYoutube('');
    setShowYoutube(false);
    setWhatsapp('');
    setShowWhatsapp(false);
    setXTwitter('');
    setShowXTwitter(false);
    setTelegram('');
    setShowTelegram(false);
  };

  const dict: Record<string, {
    title: string;
    shopName: string;
    ownerName: string;
    showOwnerLabel: string;
    showSubtitle: string;
    resetAll: string;
    confirmReset: string;
    cancel: string;
    fontSize: string;
    fontStyle: string;
    fontColor: string;
    normal: string;
    bold: string;
    italic: string;
    save: string;
    shopNamePlaceholder: string;
    ownerNamePlaceholder: string;
    mobileNumber: string;
    mobileNumberPlaceholder: string;
    showMobile: string;
    gmailId: string;
    gmailIdPlaceholder: string;
    showGmail: string;
    contactDetails: string;
    socialMedia: string;
    facebook: string;
    showFacebook: string;
    instagram: string;
    showInstagram: string;
    youtube: string;
    showYoutube: string;
    whatsapp: string;
    showWhatsapp: string;
    xTwitter: string;
    showXTwitter: string;
    telegram: string;
    showTelegram: string;
  }> = {
    en: {
      title: 'Customize Receipt',
      shopName: 'Shop Name',
      ownerName: 'Owner Name',
      showOwnerLabel: "Show 'Owner Name:' label",
      showSubtitle: 'Show Subtitle',
      resetAll: 'Reset All',
      confirmReset: 'Confirm Reset',
      cancel: 'Cancel',
      fontSize: 'Font Size',
      fontStyle: 'Font Style',
      fontColor: 'Color',
      normal: 'Normal',
      bold: 'Bold',
      italic: 'Italic',
      save: 'Save Changes',
      shopNamePlaceholder: 'Enter shop name (e.g., BazarMate)',
      ownerNamePlaceholder: 'Enter owner name (e.g., Market Weigher)',
      mobileNumber: 'Mobile Number',
      mobileNumberPlaceholder: 'Enter mobile number',
      showMobile: 'Show Mobile Number on receipt',
      gmailId: 'Gmail ID',
      gmailIdPlaceholder: 'Enter Gmail ID',
      showGmail: 'Show Gmail ID on receipt',
      contactDetails: 'Contact Information',
      socialMedia: 'Social Media',
      facebook: 'Facebook',
      showFacebook: 'Show Facebook on receipt',
      instagram: 'Instagram',
      showInstagram: 'Show Instagram on receipt',
      youtube: 'YouTube',
      showYoutube: 'Show YouTube on receipt',
      whatsapp: 'WhatsApp',
      showWhatsapp: 'Show WhatsApp on receipt',
      xTwitter: 'X (Twitter)',
      showXTwitter: 'Show X on receipt',
      telegram: 'Telegram',
      showTelegram: 'Show Telegram on receipt',
    },
    bn: {
      title: 'রসিদ কাস্টমাইজ করুন',
      shopName: 'দোকানের নাম',
      ownerName: 'মালিকের নাম',
      showOwnerLabel: "'মালিকের নাম:' লেবেল দেখান",
      showSubtitle: 'সাবটাইটেল দেখান',
      resetAll: 'সব রিসেট করুন',
      confirmReset: 'নিশ্চিত করুন',
      cancel: 'বাতিল',
      fontSize: 'ফন্টের আকার',
      fontStyle: 'ফন্টের ধরন',
      fontColor: 'রঙ',
      normal: 'সাধারণ',
      bold: 'বোল্ড',
      italic: 'ইটালিক',
      save: 'সংরক্ষণ করুন',
      shopNamePlaceholder: 'দোকানের নাম লিখুন',
      ownerNamePlaceholder: 'মালিকের নাম লিখুন',
      mobileNumber: 'মোবাইল নম্বর',
      mobileNumberPlaceholder: 'মোবাইল নম্বর লিখুন',
      showMobile: 'রসিদে মোবাইল নম্বর দেখান',
      gmailId: 'জিমেইল আইডি',
      gmailIdPlaceholder: 'জিমেইল আইডি লিখুন',
      showGmail: 'রসিদে জিমেইল আইডি দেখান',
      contactDetails: 'যোগাযোগের তথ্য',
      socialMedia: 'সোশ্যাল মিডিয়া',
      facebook: 'ফেইসবুক',
      showFacebook: 'রসিদে ফেইসবুক দেখান',
      instagram: 'ইন্সটাগ্রাম',
      showInstagram: 'রসিদে ইন্সটাগ্রাম দেখান',
      youtube: 'ইউটিউব',
      showYoutube: 'রসিদে ইউটিউব দেখান',
      whatsapp: 'হোয়াটসঅ্যাপ',
      showWhatsapp: 'রসিদে হোয়াটসঅ্যাপ দেখান',
      xTwitter: 'এক্স (X)',
      showXTwitter: 'রসিদে এক্স দেখান',
      telegram: 'টেলিগ্রাম',
      showTelegram: 'রসিদে টেলিগ্রাম দেখান',
    },
    hi: {
      title: 'रसीद कस्टमाइज़ करें',
      shopName: 'दुकान का नाम',
      ownerName: 'मालिक का नाम',
      showOwnerLabel: "'मालिक का नाम:' लेबल दिखाएं",
      showSubtitle: 'उपशीर्षक दिखाएं',
      resetAll: 'सभी रीसेट करें',
      confirmReset: 'पुष्टि करें',
      cancel: 'रद्द करें',
      fontSize: 'फ़ॉन्ट आकार',
      fontStyle: 'फ़ॉन्ट शैली',
      fontColor: 'रंग',
      normal: 'सामान्य',
      bold: 'बोल्ड',
      italic: 'इटैलिक',
      save: 'सहेजें',
      shopNamePlaceholder: 'दुकान का नाम दर्ज करें',
      ownerNamePlaceholder: 'मालिक का नाम दर्ज करें',
      mobileNumber: 'मोबाइल नंबर',
      mobileNumberPlaceholder: 'मोबाइल नंबर दर्ज करें',
      showMobile: 'रसीद पर मोबाइल नंबर दिखाएं',
      gmailId: 'जीमेल आईडी',
      gmailIdPlaceholder: 'जीमेल आईडी दर्ज करें',
      showGmail: 'रसीद पर जीमेल आईडी दिखाएं',
      contactDetails: 'संपर्क जानकारी',
      socialMedia: 'सोशल मीडिया',
      facebook: 'फेसबुक',
      showFacebook: 'रसीद पर फेसबुक दिखाएं',
      instagram: 'इंस्टाग्राम',
      showInstagram: 'रसीद पर इंस्टाग्राम दिखाएं',
      youtube: 'यूट्यूब',
      showYoutube: 'रसीद पर यूट्यूब दिखाएं',
      whatsapp: 'व्हाट्सएप',
      showWhatsapp: 'रसीद पर व्हाट्सएप दिखाएं',
      xTwitter: 'एक्स (X)',
      showXTwitter: 'रसीद पर एक्स दिखाएं',
      telegram: 'टेलीग्राम',
      showTelegram: 'रसीद पर टेलीग्राम दिखाएं',
    },
  };

  const t = dict[language] || dict.en;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/45 dark:bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="receipt-settings-title"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-md bg-[#F2F2F7] dark:bg-[#000000] rounded-[20px] shadow-2xl overflow-hidden flex flex-col border border-[#E5E5EA] dark:border-[#38383A] max-h-[88vh]"
          >
            {/* Header */}
            <div className="px-4 sm:px-5 py-3.5 bg-white dark:bg-[#1C1C1E] border-b border-[#E5E5EA] dark:border-[#38383A] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <IosIconBadge icon={Receipt} color="orange" size="sm" />
                <h2
                  id="receipt-settings-title"
                  className="ios-section-title text-[17px] text-[#000000] dark:text-white truncate"
                >
                  {t.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C] text-[#3C3C43] dark:text-[#EBEBF5] transition-colors flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
                aria-label={t.cancel}
              >
                <X className="w-5 h-5" strokeWidth={2} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-4 sm:p-5 space-y-5 overflow-y-auto scrollbar-thin flex-1">
              {/* Reset Toolbar */}
              <div className="flex items-center justify-between px-1">
                <span className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93]">
                  {t.shopName}
                </span>
                {showResetConfirm ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowResetConfirm(false)}
                      className="text-[13px] font-medium text-[#6B7280] dark:text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white px-2.5 py-1 cursor-pointer"
                    >
                      {t.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleResetAll();
                        setShowResetConfirm(false);
                      }}
                      className="text-[13px] font-semibold text-white bg-[#FF3B30] hover:bg-[#E0352B] px-3 py-1 rounded-[8px] cursor-pointer transition-colors"
                    >
                      {t.confirmReset}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(true)}
                    className="flex items-center gap-1 text-[13px] font-medium text-[#FF3B30] hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>{t.resetAll}</span>
                  </button>
                )}
              </div>

              {/* Group 1: Shop Name */}
              <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A] -mt-3">
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <IosIconBadge icon={Store} color="blue" size="sm" />
                    <label
                      htmlFor="receipt-shop-name-input"
                      className="ios-section-title text-[15px] text-[#1C1C1E] dark:text-white"
                    >
                      {t.shopName}
                    </label>
                  </div>
                  <input
                    id="receipt-shop-name-input"
                    type="text"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder={t.shopNamePlaceholder}
                    className="w-full px-3.5 py-2.5 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[15px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all"
                  />
                </div>

                <div className="p-4 grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] block">
                      {t.fontSize}
                    </label>
                    <select
                      value={shopNameFontSize}
                      onChange={(e) => setShopNameFontSize(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF] cursor-pointer"
                    >
                      {['12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px'].map((sz) => (
                        <option key={sz} value={sz}>{sz}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] block">
                      {t.fontStyle}
                    </label>
                    <select
                      value={shopNameFontStyle}
                      onChange={(e) => setShopNameFontStyle(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF] cursor-pointer"
                    >
                      <option value="normal">{t.normal}</option>
                      <option value="bold">{t.bold}</option>
                      <option value="italic">{t.italic}</option>
                      <option value="italic bold">{t.bold} + {t.italic}</option>
                    </select>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <span className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] block">
                    {t.fontColor}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      '#000000', '#475569', '#EF4444', '#F97316', '#F59E0B',
                      '#10B981', '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899',
                      '#059669', '#2563EB', '#4F46E5', '#D97706', '#DC2626',
                    ].map((color) => (
                      <button
                        type="button"
                        key={color}
                        onClick={() => setShopNameColor(color)}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                          shopNameColor === color
                            ? 'border-[#007AFF] scale-110 ring-2 ring-[#007AFF]/30'
                            : 'border-[#E5E5EA] dark:border-[#38383A]'
                        }`}
                        style={{ backgroundColor: color }}
                        aria-label={`Select color ${color}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Group 2: Owner Name */}
              <div>
                <div className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] px-1 mb-1.5">
                  {t.ownerName}
                </div>
                <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                  <div className="p-4 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <IosIconBadge icon={UserIcon} color="indigo" size="sm" />
                      <label
                        htmlFor="receipt-owner-name-input"
                        className="ios-section-title text-[15px] text-[#1C1C1E] dark:text-white"
                      >
                        {t.ownerName}
                      </label>
                    </div>
                    <input
                      id="receipt-owner-name-input"
                      type="text"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder={t.ownerNamePlaceholder}
                      className="w-full px-3.5 py-2.5 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[15px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all"
                    />
                  </div>

                  <div className="p-4 grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] block">
                        {t.fontSize}
                      </label>
                      <select
                        value={ownerNameFontSize}
                        onChange={(e) => setOwnerNameFontSize(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF] cursor-pointer"
                      >
                        {['10px', '12px', '14px', '16px', '18px', '20px', '24px'].map((sz) => (
                          <option key={sz} value={sz}>{sz}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] block">
                        {t.fontStyle}
                      </label>
                      <select
                        value={ownerNameFontStyle}
                        onChange={(e) => setOwnerNameFontStyle(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF] cursor-pointer"
                      >
                        <option value="normal">{t.normal}</option>
                        <option value="bold">{t.bold}</option>
                        <option value="italic">{t.italic}</option>
                        <option value="italic bold">{t.bold} + {t.italic}</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <span className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] block">
                      {t.fontColor}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        '#000000', '#475569', '#64748B', '#94A3B8',
                        '#EF4444', '#F97316', '#F59E0B',
                        '#10B981', '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899',
                        '#059669', '#2563EB', '#4F46E5',
                      ].map((color) => (
                        <button
                          type="button"
                          key={color}
                          onClick={() => setOwnerNameColor(color)}
                          className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                            ownerNameColor === color
                              ? 'border-[#007AFF] scale-110 ring-2 ring-[#007AFF]/30'
                              : 'border-[#E5E5EA] dark:border-[#38383A]'
                          }`}
                          style={{ backgroundColor: color }}
                          aria-label={`Select color ${color}`}
                        />
                      ))}
                    </div>
                  </div>

                  <IosSwitch
                    id="showOwnerLabel"
                    checked={showOwnerLabel}
                    onChange={setShowOwnerLabel}
                    label={t.showOwnerLabel}
                  />
                  <IosSwitch
                    id="showSubtitle"
                    checked={showSubtitle}
                    onChange={setShowSubtitle}
                    label={t.showSubtitle}
                  />
                </div>
              </div>

              {/* Group 3: Contact Info */}
              <div>
                <div className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] px-1 mb-1.5">
                  {t.contactDetails}
                </div>
                <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <IosIconBadge icon={Phone} color="blue" size="sm" />
                      <label className="ios-section-title text-[15px] text-[#1C1C1E] dark:text-white">
                        {t.mobileNumber}
                      </label>
                    </div>
                    <input
                      type="text"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder={t.mobileNumberPlaceholder}
                      className="w-full px-3.5 py-2.5 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[15px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
                    />
                  </div>
                  <IosSwitch
                    id="showMobile"
                    checked={showMobile}
                    onChange={setShowMobile}
                    label={t.showMobile}
                  />

                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <IosIconBadge icon={Mail} color="indigo" size="sm" />
                      <label className="ios-section-title text-[15px] text-[#1C1C1E] dark:text-white">
                        {t.gmailId}
                      </label>
                    </div>
                    <input
                      type="email"
                      value={gmailId}
                      onChange={(e) => setGmailId(e.target.value)}
                      placeholder={t.gmailIdPlaceholder}
                      className="w-full px-3.5 py-2.5 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[15px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
                    />
                  </div>
                  <IosSwitch
                    id="showGmail"
                    checked={showGmail}
                    onChange={setShowGmail}
                    label={t.showGmail}
                  />
                </div>
              </div>

              {/* Group 4: Social Media */}
              <div>
                <div className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] px-1 mb-1.5">
                  {t.socialMedia}
                </div>
                <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                  {[
                    {
                      id: 'Facebook',
                      label: t.facebook,
                      toggleLabel: t.showFacebook,
                      val: facebook,
                      setVal: setFacebook,
                      show: showFacebook,
                      setShow: setShowFacebook,
                      placeholder: 'facebook.com/yourpage',
                      color: 'blue' as const,
                      icon: Share2,
                    },
                    {
                      id: 'Instagram',
                      label: t.instagram,
                      toggleLabel: t.showInstagram,
                      val: instagram,
                      setVal: setInstagram,
                      show: showInstagram,
                      setShow: setShowInstagram,
                      placeholder: '@yourhandle',
                      color: 'indigo' as const,
                      icon: Share2,
                    },
                    {
                      id: 'YouTube',
                      label: t.youtube,
                      toggleLabel: t.showYoutube,
                      val: youtube,
                      setVal: setYoutube,
                      show: showYoutube,
                      setShow: setShowYoutube,
                      placeholder: 'youtube.com/@yourchannel',
                      color: 'red' as const,
                      icon: Share2,
                    },
                    {
                      id: 'WhatsApp',
                      label: t.whatsapp,
                      toggleLabel: t.showWhatsapp,
                      val: whatsapp,
                      setVal: setWhatsapp,
                      show: showWhatsapp,
                      setShow: setShowWhatsapp,
                      placeholder: 'Your WhatsApp Number/Link',
                      color: 'green' as const,
                      icon: MessageCircle,
                    },
                    {
                      id: 'XTwitter',
                      label: t.xTwitter,
                      toggleLabel: t.showXTwitter,
                      val: xTwitter,
                      setVal: setXTwitter,
                      show: showXTwitter,
                      setShow: setShowXTwitter,
                      placeholder: '@yourhandle',
                      color: 'gray' as const,
                      icon: Share2,
                    },
                    {
                      id: 'Telegram',
                      label: t.telegram,
                      toggleLabel: t.showTelegram,
                      val: telegram,
                      setVal: setTelegram,
                      show: showTelegram,
                      setShow: setShowTelegram,
                      placeholder: '@yourhandle or t.me/link',
                      color: 'blue' as const,
                      icon: MessageCircle,
                    },
                  ].map((social) => (
                    <div key={social.id} className="divide-y divide-[#E5E5EA] dark:divide-[#38383A]">
                      <div className="p-4 space-y-2.5">
                        <div className="flex items-center gap-2.5">
                          <IosIconBadge icon={social.icon} color={social.color} size="sm" />
                          <label className="ios-section-title text-[15px] text-[#1C1C1E] dark:text-white">
                            {social.label}
                          </label>
                        </div>
                        <input
                          type="text"
                          value={social.val}
                          onChange={(e) => social.setVal(e.target.value)}
                          placeholder={social.placeholder}
                          className="w-full px-3.5 py-2.5 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[15px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
                        />
                      </div>
                      <IosSwitch
                        id={`show${social.id}`}
                        checked={social.show}
                        onChange={social.setShow}
                        label={social.toggleLabel}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer with solid iOS Blue Save CTA and plain white icon */}
            <div className="px-4 sm:px-5 py-3.5 bg-white dark:bg-[#1C1C1E] border-t border-[#E5E5EA] dark:border-[#38383A] shrink-0">
              <button
                type="button"
                onClick={handleSave}
                className="w-full min-h-[46px] ios-btn-primary rounded-[12px] text-[15px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-[18px] h-[18px] text-white" strokeWidth={2} />
                <span>{t.save}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
