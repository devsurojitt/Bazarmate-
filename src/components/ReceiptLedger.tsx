/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { createPortal } from 'react-dom';
import { SavedItem, Currency } from '../types';
import { TranslationSchema } from '../translations';
import { Trash2, ShoppingCart, Plus, ClipboardCheck, Clipboard, Receipt, Download, Printer, Edit, Check } from 'lucide-react';
import IosIconBadge from './IosIconBadge';

interface ReceiptLedgerProps {
  items: SavedItem[];
  currency: Currency;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  onAddItem: (name: string) => void;
  currentItemReady: boolean;
  currentItemDetails: {
    name: string;
    pricePerKg: number;
    weightGrams: number;
    totalPrice: number;
  };
  t: TranslationSchema;
}

const localizeDigits = (numStr: string | number, isBn: boolean, isHi: boolean): string => {
  const str = String(numStr);
  if (!isBn && !isHi) return str;

  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const hiDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  
  const digits = isBn ? bnDigits : hiDigits;
  
  return str.split('').map(char => {
    const code = char.charCodeAt(0);
    if (code >= 48 && code <= 57) {
      return digits[code - 48];
    }
    return char;
  }).join('');
};

const getFormattedDate = (date: Date, isBn: boolean, isHi: boolean): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return localizeDigits(`${day}/${month}/${year}`, isBn, isHi);
};

const getFormattedDateTime = (date: Date, isBn: boolean, isHi: boolean): string => {
  const dStr = getFormattedDate(date, isBn, isHi);
  const hours = localizeDigits(String(date.getHours()).padStart(2, '0'), isBn, isHi);
  const minutes = localizeDigits(String(date.getMinutes()).padStart(2, '0'), isBn, isHi);
  const seconds = localizeDigits(String(date.getSeconds()).padStart(2, '0'), isBn, isHi);
  const dateLabel = isBn ? 'তারিখ' : isHi ? 'दिनांक' : 'Date';
  const timeLabel = isBn ? 'সময়' : isHi ? 'समय' : 'Time';
  return `${dateLabel}: ${dStr} ${timeLabel}: ${hours}:${minutes}:${seconds}`;
};

const extractHandle = (urlOrHandle: string | null): string => {
  if (!urlOrHandle) return '';
  let clean = urlOrHandle.trim();
  clean = clean.split('?')[0];
  if (clean.endsWith('/')) clean = clean.slice(0, -1);
  if (clean.includes('/')) {
    const parts = clean.split('/');
    clean = parts[parts.length - 1];
  }
  return clean;
};

const socialIcons = {
  facebook: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
  instagram: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#fd5949" /><stop offset="50%" stop-color="#d6249f" /><stop offset="100%" stop-color="#285AEB" /></linearGradient></defs><path fill="url(#ig-grad)" d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>',
  youtube: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="#FF0000"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
  whatsapp: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
  xTwitter: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="#000000"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
  telegram: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="#229ED9"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.176 8.544l-1.802 8.49c-.135.61-.497.758-1.002.476l-2.774-2.046-1.34 1.288c-.147.147-.272.272-.558.272l.2-2.82 5.132-4.636c.224-.2-.05-.312-.347-.112l-6.342 3.992-2.735-.853c-.595-.187-.607-.597.124-.883l10.672-4.116c.493-.183.927.112.772.948z"/></svg>'
};

const getVisualWidth = (str: string, isBn: boolean = false, isHi: boolean = false): number => {
  // Normalize string and strip Unicode combining marks (vowels, viramas, accents)
  const normalized = str.normalize('NFD');
  const withoutMarks = normalized.replace(/\p{M}/gu, '');
  
  if (!isBn && !isHi) {
    return withoutMarks.length;
  }
  
  let width = 0;
  for (let i = 0; i < withoutMarks.length; i++) {
    const code = withoutMarks.charCodeAt(i);
    // Bengali range: 0x0980 to 0x09FF
    // Devanagari (Hindi) range: 0x0900 to 0x097F
    if ((code >= 0x0900 && code <= 0x097F) || (code >= 0x0980 && code <= 0x09FF)) {
      // Indic base characters/digits are double-width (2 monospace columns)
      width += 2;
    } else {
      width += 1;
    }
  }
  return width;
};

const padStringEnd = (str: string, targetWidth: number, isBn: boolean = false, isHi: boolean = false, padChar: string = ' '): string => {
  const currentWidth = getVisualWidth(str, isBn, isHi);
  if (currentWidth >= targetWidth) return str;
  return str + padChar.repeat(targetWidth - currentWidth);
};

export default function ReceiptLedger({
  items,
  currency,
  onRemoveItem,
  onClearAll,
  onAddItem,
  currentItemReady,
  currentItemDetails,
  t,
}: ReceiptLedgerProps) {
  const [customName, setCustomName] = React.useState('');
  const [copied, setCopied] = React.useState(false);
  const [isConfirmingClear, setIsConfirmingClear] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [isAnimatingAdd, setIsAnimatingAdd] = React.useState(false);

  const [discountInput, setDiscountInput] = React.useState('');
  const [discountType, setDiscountType] = React.useState<'percent' | 'flat'>('percent');

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const effectiveEditMode = isEditMode && items.length > 0;
  const isBn = t.presetActive === 'প্রিসেট';
  const isHi = t.presetActive === 'प्रीसेट';
  
  const discountLabel = isBn ? 'ডিসকাউন্ট' : isHi ? 'छूट' : 'DISCOUNT';
  const subtotalLabel = isBn ? 'সাবটোটাল' : isHi ? 'उप-कुल' : 'SUBTOTAL';

  const defaultItemName = t.items['Weighed Item'] || 'Weighed Item';

  // Set default name when current item details change
  React.useEffect(() => {
    if (currentItemDetails.name) {
      const translatedName = t.items[currentItemDetails.name] || currentItemDetails.name;
      setCustomName(translatedName);
    } else {
      setCustomName(defaultItemName);
    }
  }, [currentItemDetails.name, currentItemDetails.pricePerKg, currentItemDetails.weightGrams, t]);

  const handleAddClick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItemReady) return;
    
    setIsAnimatingAdd(true);
    setTimeout(() => {
      setIsAnimatingAdd(false);
    }, 200);

    onAddItem(customName.trim() || defaultItemName);
  };

  const totalCost = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const totalWeight = items.reduce((sum, item) => sum + item.weightGrams, 0);

  const discountVal = parseFloat(discountInput) || 0;
  const discountAmount = discountType === 'percent'
    ? totalCost * (Math.min(discountVal, 100) / 100)
    : Math.min(discountVal, totalCost);
  const finalTotal = Math.max(0, totalCost - discountAmount);

  const formatWeight = (grams: number) => {
    if (grams <= 0) {
      return isBn ? '০ গ্রাম' : isHi ? '० ग्राम' : '0 g';
    }

    const kgLabel = isBn ? 'কেজি' : isHi ? 'किग्रा' : 'kg';
    const gLabel = isBn ? 'গ্রাম' : isHi ? 'ग्राम' : 'g';

    const roundedGrams = Math.round(grams * 100) / 100;
    const kg = Math.floor(roundedGrams / 1000);
    const g = Math.round((roundedGrams % 1000) * 100) / 100;

    const locKg = localizeDigits(kg, isBn, isHi);
    const locG = localizeDigits(g, isBn, isHi);

    if (kg > 0 && g >= 0.01) {
      return `${locKg} ${kgLabel} ${locG}${gLabel}`;
    } else if (kg > 0) {
      return `${locKg} ${kgLabel}`;
    } else {
      return `${locG}${gLabel}`;
    }
  };

  const getAlignedItemsText = (): { 
    lines: string; 
    maxTotalWidth: number; 
    labelWidth: number;
    alignedTotals: {
      totalItemsLine: string;
      combinedWeightLine: string;
      subtotalLine?: string;
      discountLine?: string;
      grandTotalLine: string;
    }
  } => {
    let maxCol2Len = 22; // min standard width
    items.forEach((item) => {
      const weightStr = formatWeight(item.weightGrams);
      const nameAndWeight = `${item.name} (${weightStr})`;
      const visualWidth = getVisualWidth(nameAndWeight, isBn, isHi);
      if (visualWidth > maxCol2Len) {
        maxCol2Len = visualWidth;
      }
    });

    let maxCol3Len = 12; // min standard width
    items.forEach((item) => {
      const priceSuffix = isBn ? '/কেজি' : isHi ? '/किग्रा' : '/kg';
      const col3Str = `@ ${currency.symbol}${localizeDigits(item.pricePerKg.toFixed(2), isBn, isHi)}${priceSuffix}`;
      const visualWidth = getVisualWidth(col3Str, isBn, isHi);
      if (visualWidth > maxCol3Len) {
        maxCol3Len = visualWidth;
      }
    });

    let lines = '';
    items.forEach((item, index) => {
      const serial = localizeDigits(String(index + 1).padStart(2, '0'), isBn, isHi);
      const weightStr = formatWeight(item.weightGrams);
      const nameAndWeight = `${item.name} (${weightStr})`;
      
      const col1 = `${serial}. `;
      const col2 = padStringEnd(nameAndWeight, maxCol2Len, isBn, isHi);
      const priceSuffix = isBn ? '/কেজি' : isHi ? '/किग्रा' : '/kg';
      const col3 = padStringEnd(`@ ${currency.symbol}${localizeDigits(item.pricePerKg.toFixed(2), isBn, isHi)}${priceSuffix}`, maxCol3Len, isBn, isHi);
      const col4 = `= ${currency.symbol}${localizeDigits(item.totalPrice.toFixed(2), isBn, isHi)}`;
      
      lines += `${col1}${col2}  ${col3}  ${col4}\n`;
    });

    // Label widths for totals alignment
    const label1 = t.totalItems.toUpperCase();
    const label2 = t.combinedWeight.toUpperCase();
    const label3 = t.grandTotal.toUpperCase();
    
    let maxLabelLen = Math.max(
      getVisualWidth(label1, isBn, isHi),
      getVisualWidth(label2, isBn, isHi),
      getVisualWidth(label3, isBn, isHi)
    );

    if (discountAmount > 0) {
      maxLabelLen = Math.max(
        maxLabelLen,
        getVisualWidth(subtotalLabel, isBn, isHi),
        getVisualWidth(discountLabel, isBn, isHi)
      );
    }

    const totalItemsLine = `${padStringEnd(label1, maxLabelLen, isBn, isHi)}: ${localizeDigits(items.length, isBn, isHi)}`;
    const combinedWeightLine = `${padStringEnd(label2, maxLabelLen, isBn, isHi)}: ${formatWeight(totalWeight)}`;
    
    let subtotalLine;
    let discountLine;
    if (discountAmount > 0) {
      subtotalLine = `${padStringEnd(subtotalLabel, maxLabelLen, isBn, isHi)}: ${currency.symbol}${localizeDigits(totalCost.toFixed(2), isBn, isHi)}`;
      discountLine = `${padStringEnd(discountLabel, maxLabelLen, isBn, isHi)}: -${currency.symbol}${localizeDigits(discountAmount.toFixed(2), isBn, isHi)}`;
    }

    const grandTotalLine = `${padStringEnd(label3, maxLabelLen, isBn, isHi)}: ${currency.symbol}${localizeDigits(finalTotal.toFixed(2), isBn, isHi)}`;

    // Calculate absolute maximum line length across all item rows
    let maxTotalWidth = 48; // minimum standard width
    items.forEach((item) => {
      const serial = isBn ? '০১. ' : isHi ? '०१. ' : '01. ';
      const col2Len = maxCol2Len;
      const sep1 = 2; // "  "
      const col3Len = maxCol3Len;
      const sep2 = 2; // "  "
      const col4Str = `= ${currency.symbol}${localizeDigits(item.totalPrice.toFixed(2), isBn, isHi)}`;
      const col4Len = getVisualWidth(col4Str, isBn, isHi);
      const rowWidth = getVisualWidth(serial, isBn, isHi) + col2Len + sep1 + col3Len + sep2 + col4Len;
      if (rowWidth > maxTotalWidth) {
        maxTotalWidth = rowWidth;
      }
    });

    const labelWidth = 4 + maxCol2Len + 2 + maxCol3Len + 2;
    return { 
      lines, 
      maxTotalWidth, 
      labelWidth,
      alignedTotals: {
        totalItemsLine,
        combinedWeightLine,
        subtotalLine,
        discountLine,
        grandTotalLine
      }
    };
  };

  const handleCopyToClipboard = () => {
    if (items.length === 0) return;
    
    const dateTimeStr = getFormattedDateTime(new Date(), isBn, isHi);
    const { lines, maxTotalWidth, alignedTotals } = getAlignedItemsText();
    const totalLineWidth = maxTotalWidth;
    const divider = '-'.repeat(totalLineWidth);
    
    const customShopName = localStorage.getItem('receipt_shop_name');
    const customOwnerName = localStorage.getItem('receipt_owner_name');
    
    const receiptTitle = customShopName || t.receiptTitle;
    const receiptOwner = customOwnerName || "HISABPRO UTILITY";
    const showOwnerLabel = localStorage.getItem('receipt_show_owner_label') === 'true';
    const ownerPrefix = showOwnerLabel ? 'Owner Name: ' : '';
    const mobileNumber = localStorage.getItem('receipt_mobile_number');
    const showMobile = localStorage.getItem('receipt_show_mobile') === 'true';
    const gmailId = localStorage.getItem('receipt_gmail_id');
    const showGmail = localStorage.getItem('receipt_show_gmail') === 'true';
    const facebook = extractHandle(localStorage.getItem('receipt_facebook'));
    const showFacebook = localStorage.getItem('receipt_show_facebook') === 'true';
    const instagram = extractHandle(localStorage.getItem('receipt_instagram'));
    const showInstagram = localStorage.getItem('receipt_show_instagram') === 'true';
    const youtube = extractHandle(localStorage.getItem('receipt_youtube'));
    const showYoutube = localStorage.getItem('receipt_show_youtube') === 'true';
    const whatsapp = extractHandle(localStorage.getItem('receipt_whatsapp'));
    const showWhatsapp = localStorage.getItem('receipt_show_whatsapp') === 'true';
    const xTwitter = extractHandle(localStorage.getItem('receipt_xtwitter'));
    const showXTwitter = localStorage.getItem('receipt_show_xtwitter') === 'true';
    const telegram = extractHandle(localStorage.getItem('receipt_telegram'));
    const showTelegram = localStorage.getItem('receipt_show_telegram') === 'true';

    const contactDetails = [];
    if (showMobile && mobileNumber) contactDetails.push(`📱 ${mobileNumber}`);
    if (showGmail && gmailId) contactDetails.push(`📧 ${gmailId}`);

    const socialDetails = [];
    if (showFacebook && facebook) socialDetails.push(`FB: ${facebook}`);
    if (showInstagram && instagram) socialDetails.push(`IG: ${instagram}`);
    if (showYoutube && youtube) socialDetails.push(`YT: ${youtube}`);
    if (showWhatsapp && whatsapp) socialDetails.push(`WA: ${whatsapp}`);
    if (showXTwitter && xTwitter) socialDetails.push(`X: ${xTwitter}`);
    if (showTelegram && telegram) socialDetails.push(`TG: ${telegram}`);

    let text = "```\n";
    text += `🧾 ${receiptTitle.toUpperCase()} RECEIPT\n`;
    text += `${ownerPrefix}${receiptOwner.toUpperCase()}\n`;
    if (contactDetails.length > 0) text += `${contactDetails.join(' | ')}\n`;
    text += `${dateTimeStr}\n`;
    text += `${divider}\n`;
    text += lines;
    text += `${divider}\n`;
    text += `${alignedTotals.totalItemsLine}\n`;
    text += `${alignedTotals.combinedWeightLine}\n`;
    
    if (alignedTotals.subtotalLine && alignedTotals.discountLine) {
      text += `${alignedTotals.subtotalLine}\n`;
      text += `${alignedTotals.discountLine}\n`;
    }
    
    text += `${divider}\n`;
    text += `${alignedTotals.grandTotalLine}\n`;
    text += `${divider}\n`;
    if (socialDetails.length > 0) {
      text += `${socialDetails.join(' | ')}\n`;
      text += `${divider}\n`;
    }
    text += `Generated with BazarMate\n`;
    text += "```";

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownloadTxt = () => {
    if (items.length === 0) return;
    
    const dateOnlyStr = getFormattedDate(new Date(), isBn, isHi);
    const dateTimeStr = getFormattedDateTime(new Date(), isBn, isHi);
    const { lines, maxTotalWidth, alignedTotals } = getAlignedItemsText();
    const totalLineWidth = maxTotalWidth;
    const divider = '-'.repeat(totalLineWidth);
    const doubleDivider = '='.repeat(totalLineWidth);
    
    const customShopName = localStorage.getItem('receipt_shop_name');
    const customOwnerName = localStorage.getItem('receipt_owner_name');

    const receiptTitle = customShopName || t.receiptTitle;
    const receiptOwner = customOwnerName || "HISABPRO UTILITY";
    const showOwnerLabel = localStorage.getItem('receipt_show_owner_label') === 'true';
    const ownerPrefix = showOwnerLabel ? 'Owner Name: ' : '';
    const mobileNumber = localStorage.getItem('receipt_mobile_number');
    const showMobile = localStorage.getItem('receipt_show_mobile') === 'true';
    const gmailId = localStorage.getItem('receipt_gmail_id');
    const showGmail = localStorage.getItem('receipt_show_gmail') === 'true';
    const facebook = extractHandle(localStorage.getItem('receipt_facebook'));
    const showFacebook = localStorage.getItem('receipt_show_facebook') === 'true';
    const instagram = extractHandle(localStorage.getItem('receipt_instagram'));
    const showInstagram = localStorage.getItem('receipt_show_instagram') === 'true';
    const youtube = extractHandle(localStorage.getItem('receipt_youtube'));
    const showYoutube = localStorage.getItem('receipt_show_youtube') === 'true';
    const whatsapp = extractHandle(localStorage.getItem('receipt_whatsapp'));
    const showWhatsapp = localStorage.getItem('receipt_show_whatsapp') === 'true';
    const xTwitter = extractHandle(localStorage.getItem('receipt_xtwitter'));
    const showXTwitter = localStorage.getItem('receipt_show_xtwitter') === 'true';
    const telegram = extractHandle(localStorage.getItem('receipt_telegram'));
    const showTelegram = localStorage.getItem('receipt_show_telegram') === 'true';

    const contactDetails = [];
    if (showMobile && mobileNumber) contactDetails.push(`📱 ${mobileNumber}`);
    if (showGmail && gmailId) contactDetails.push(`📧 ${gmailId}`);

    const socialDetails = [];
    if (showFacebook && facebook) socialDetails.push(`FB: ${facebook}`);
    if (showInstagram && instagram) socialDetails.push(`IG: ${instagram}`);
    if (showYoutube && youtube) socialDetails.push(`YT: ${youtube}`);
    if (showWhatsapp && whatsapp) socialDetails.push(`WA: ${whatsapp}`);
    if (showXTwitter && xTwitter) socialDetails.push(`X: ${xTwitter}`);
    if (showTelegram && telegram) socialDetails.push(`TG: ${telegram}`);

    const titleText = "HISABPRO";
    const subTitleText = receiptTitle.toUpperCase();
    const ownerText = `${ownerPrefix}${receiptOwner.toUpperCase()}`;
    const padTitle = Math.max(0, Math.floor((totalLineWidth - titleText.length) / 2));
    const padSub = Math.max(0, Math.floor((totalLineWidth - subTitleText.length) / 2));
    const padOwner = Math.max(0, Math.floor((totalLineWidth - ownerText.length) / 2));
    
    let text = `${doubleDivider}\n`;
    text += `${' '.repeat(padTitle)}${titleText}\n`;
    text += `${' '.repeat(padSub)}${subTitleText}\n`;
    text += `${' '.repeat(padOwner)}${ownerText}\n`;
    
    if (contactDetails.length > 0) {
      const contactText = contactDetails.join(' | ');
      const padContact = Math.max(0, Math.floor((totalLineWidth - contactText.length) / 2));
      text += `${' '.repeat(padContact)}${contactText}\n`;
    }

    text += `${doubleDivider}\n`;
    text += `${dateTimeStr}\n`;
    text += `${divider}\n`;
    text += lines;
    text += `${divider}\n`;
    text += `${alignedTotals.totalItemsLine}\n`;
    text += `${alignedTotals.combinedWeightLine}\n`;
    
    if (alignedTotals.subtotalLine && alignedTotals.discountLine) {
      text += `${alignedTotals.subtotalLine}\n`;
      text += `${alignedTotals.discountLine}\n`;
    }
    
    text += `${divider}\n`;
    text += `${alignedTotals.grandTotalLine}\n`;
    text += `${doubleDivider}\n`;

    if (socialDetails.length > 0) {
      const socialText = socialDetails.join(' | ');
      const padSocial = Math.max(0, Math.floor((totalLineWidth - socialText.length) / 2));
      text += `${' '.repeat(padSocial)}${socialText}\n`;
      text += `${doubleDivider}\n`;
    }
    
    const footerText = t.receiptFooter;
    const padFooter = Math.max(0, Math.floor((totalLineWidth - footerText.length) / 2));
    text += `${' '.repeat(padFooter)}${footerText}\n`;
    text += `${doubleDivider}\n`;

    const encoded = new TextEncoder().encode('\uFEFF' + text);
    const blob = new Blob([encoded], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handlePrint = () => {
    if (items.length === 0) return;
    
    // Generate a self-contained, auto-printing HTML receipt
    // This serves as an absolute guarantee of success even inside sandboxed iframe containers.
    const dateOnlyStr = getFormattedDate(new Date(), isBn, isHi);
    const dateTimeStr = getFormattedDateTime(new Date(), isBn, isHi);
    
    const maxPriceLen = (isBn || isHi) ? Math.max(...items.map(it => localizeDigits(it.pricePerKg.toFixed(2), isBn, isHi).length)) : 0;
    const maxTotalLen = (isBn || isHi) ? Math.max(...items.map(it => localizeDigits(it.totalPrice.toFixed(2), isBn, isHi).length)) : 0;

    const itemRowsHtml = items.map((item, index) => {
      const serial = localizeDigits(String(index + 1).padStart(2, '0'), isBn, isHi) + '.';
      const weightStr = formatWeight(item.weightGrams);
      const nameAndWeight = `${item.name} (${weightStr})`;
      const priceSuffix = isBn ? '/কেজি' : isHi ? '/किग्रा' : '/kg';
      
      let priceStr = '';
      let totalStr = '';
      if (isBn || isHi) {
        const locPrice = localizeDigits(item.pricePerKg.toFixed(2), isBn, isHi);
        const padPrice = '\u00A0'.repeat(Math.max(0, maxPriceLen - locPrice.length)) + locPrice;
        priceStr = `@\u00A0${currency.symbol}${padPrice}${priceSuffix}`;
        
        const locTotal = localizeDigits(item.totalPrice.toFixed(2), isBn, isHi);
        const padTotal = '\u00A0'.repeat(Math.max(0, maxTotalLen - locTotal.length)) + locTotal;
        totalStr = `=\u00A0${currency.symbol}${padTotal}`;
      } else {
        priceStr = `@ ${currency.symbol}${item.pricePerKg.toFixed(2)}/kg`;
        totalStr = `= ${currency.symbol}${item.totalPrice.toFixed(2)}`;
      }

      return `
        <tr style="vertical-align: top;">
          <td style="padding: 4px 0; text-align: left; font-family: 'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace; font-size: 12px; white-space: nowrap; width: 10%;">${serial}</td>
          <td style="padding: 4px 0 4px 4px; text-align: left; font-family: 'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace; font-size: 12px; word-break: break-all; width: 44%;">${nameAndWeight}</td>
          <td style="padding: 4px 0; text-align: left; font-family: 'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace; font-size: 12px; white-space: nowrap; width: 24%;">${priceStr}</td>
          <td style="padding: 4px 0; text-align: left; font-family: 'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace; font-size: 12px; white-space: nowrap; width: 22%;">${totalStr}</td>
        </tr>
      `;
    }).join('');

    const totalsTableHtml = `
      <table style="width: 100%; border-collapse: collapse; table-layout: fixed; font-family: 'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace; font-size: 12px; margin-top: 12px;">
        <tbody>
          <tr style="font-weight: bold;">
            <td style="width: 54%; text-align: left; text-transform: uppercase; padding: 4px 0;">${t.totalItems}</td>
            <td style="width: 3%; text-align: center; padding: 4px 0;">:</td>
            <td style="width: 43%; text-align: left; padding: 4px 0; padding-left: 8px;">${localizeDigits(items.length, isBn, isHi)}</td>
          </tr>
          <tr style="font-weight: bold;">
            <td style="text-align: left; text-transform: uppercase; padding: 4px 0;">${t.combinedWeight}</td>
            <td style="text-align: center; padding: 4px 0;">:</td>
            <td style="text-align: left; padding: 4px 0; padding-left: 8px;">${formatWeight(totalWeight)}</td>
          </tr>
          ${discountAmount > 0 ? `
          <tr style="font-weight: bold;">
            <td style="text-align: left; text-transform: uppercase; padding: 4px 0;">${subtotalLabel}</td>
            <td style="text-align: center; padding: 4px 0;">:</td>
            <td style="text-align: left; padding: 4px 0; padding-left: 8px;">${currency.symbol}${localizeDigits(totalCost.toFixed(2), isBn, isHi)}</td>
          </tr>
          <tr style="font-weight: bold;">
            <td style="text-align: left; text-transform: uppercase; padding: 4px 0;">${discountLabel}</td>
            <td style="text-align: center; padding: 4px 0;">:</td>
            <td style="text-align: left; padding: 4px 0; padding-left: 8px;">-${currency.symbol}${localizeDigits(discountAmount.toFixed(2), isBn, isHi)}</td>
          </tr>
          ` : ''}
          <tr style="font-weight: bold; border-top: 1px solid #000;">
            <td style="text-align: left; text-transform: uppercase; padding: 8px 0; font-size: 13px;">${t.grandTotal}</td>
            <td style="text-align: center; padding: 8px 0; font-size: 13px;">:</td>
            <td style="text-align: left; padding: 8px 0; padding-left: 8px; font-size: 13px; color: #000;">${currency.symbol}${localizeDigits(finalTotal.toFixed(2), isBn, isHi)}</td>
          </tr>
        </tbody>
      </table>
    `;
    
    const customShopName = localStorage.getItem('receipt_shop_name');
    const customShopNameFontSize = localStorage.getItem('receipt_shop_name_font_size') || '18px';
    const customShopNameFontStyle = localStorage.getItem('receipt_shop_name_font_style') || 'bold';
    const customShopNameColor = localStorage.getItem('receipt_shop_name_color') || '#000000';
    
    const customOwnerName = localStorage.getItem('receipt_owner_name');
    const customOwnerNameFontSize = localStorage.getItem('receipt_owner_name_font_size') || '11px';
    const customOwnerNameFontStyle = localStorage.getItem('receipt_owner_name_font_style') || 'normal';
    const customOwnerNameColor = localStorage.getItem('receipt_owner_name_color') || '#475569';

    const receiptTitle = customShopName || t.receiptTitle;
    const receiptOwner = customOwnerName || "HISABPRO UTILITY";
    const showOwnerLabel = localStorage.getItem('receipt_show_owner_label') === 'true';
    const showSubtitle = localStorage.getItem('receipt_show_subtitle') !== 'false';
    const ownerPrefixHTML = showOwnerLabel ? 'Owner Name: ' : '';
    
    // Parse font styles for inline CSS
    const shopFontWeight = customShopNameFontStyle.includes('bold') ? 'bold' : 'normal';
    const shopFontStyle = customShopNameFontStyle.includes('italic') ? 'italic' : 'normal';
    const ownerFontWeight = customOwnerNameFontStyle.includes('bold') ? 'bold' : 'normal';
    const ownerFontStyle = customOwnerNameFontStyle.includes('italic') ? 'italic' : 'normal';
    const mobileNumber = localStorage.getItem('receipt_mobile_number');
    const showMobile = localStorage.getItem('receipt_show_mobile') === 'true';
    const gmailId = localStorage.getItem('receipt_gmail_id');
    const showGmail = localStorage.getItem('receipt_show_gmail') === 'true';
    const facebook = extractHandle(localStorage.getItem('receipt_facebook'));
    const showFacebook = localStorage.getItem('receipt_show_facebook') === 'true';
    const instagram = extractHandle(localStorage.getItem('receipt_instagram'));
    const showInstagram = localStorage.getItem('receipt_show_instagram') === 'true';
    const youtube = extractHandle(localStorage.getItem('receipt_youtube'));
    const showYoutube = localStorage.getItem('receipt_show_youtube') === 'true';
    const whatsapp = extractHandle(localStorage.getItem('receipt_whatsapp'));
    const showWhatsapp = localStorage.getItem('receipt_show_whatsapp') === 'true';
    const xTwitter = extractHandle(localStorage.getItem('receipt_xtwitter'));
    const showXTwitter = localStorage.getItem('receipt_show_xtwitter') === 'true';
    const telegram = extractHandle(localStorage.getItem('receipt_telegram'));
    const showTelegram = localStorage.getItem('receipt_show_telegram') === 'true';

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Receipt - BazarMate</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Noto+Sans+Bengali:wght@400;700&family=Noto+Sans+Devanagari:wght@400;700&display=swap');
    
    body {
      font-family: 'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', ui-monospace, SFMono-Regular, monospace;
      padding: 20px;
      max-width: 420px;
      margin: 0 auto;
      background: #f1f5f9;
      color: #000;
      font-size: 12px;
      line-height: 1.4;
    }
    .receipt-card {
      background: #fff;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
      border: 1px solid #e2e8f0;
    }
    .text-center { text-align: center; }
    .space-y-1 > * + * { margin-top: 4px; }
    .mb-6 { margin-bottom: 24px; }
    .border-dashed { border-style: dashed; }
    .border-t { border-top-width: 1px; }
    .border-b { border-bottom-width: 1px; }
    .py-2 { padding-top: 8px; padding-bottom: 8px; }
    .my-4 { margin-top: 16px; margin-bottom: 16px; }
    .font-bold { font-weight: bold; }
    .barcode {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 40px;
      width: 180px;
      margin: 24px auto 8px auto;
      gap: 1.5px;
    }
    .barcode div {
      background: black;
      height: 100%;
    }
    .print-btn {
      display: block;
      width: 100%;
      padding: 12px;
      background: #059669;
      color: white;
      text-align: center;
      border: none;
      border-radius: 10px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      margin-bottom: 16px;
      box-shadow: 0 2px 4px rgba(5, 150, 105, 0.2);
      transition: background 0.2s;
    }
    .print-btn:hover {
      background: #047857;
    }
    .info-box {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 12px;
      background: #ecfdf5;
      color: #065f46;
      border: 1px solid #a7f3d0;
      padding: 12px;
      border-radius: 8px;
      margin-bottom: 16px;
    }
    @media print {
      .print-btn, .info-box {
        display: none !important;
      }
      body {
        padding: 0;
        margin: 0;
        background: white;
      }
      .receipt-card {
        box-shadow: none !important;
        border: none !important;
        padding: 0 !important;
        border-radius: 0 !important;
      }
    }
  </style>
</head>
<body>
  <div class="info-box">
    <strong>💡 Quick Print Tip:</strong> This helper file allows you to print securely. It will open your print menu automatically. If it doesn't open, click the button below.
  </div>
  <button class="print-btn" onclick="window.print()">🖨️ Print Receipt / Save as PDF</button>
  
  <div class="receipt-card">
    <div class="text-center space-y-1 mb-6">
      <h2 style="margin: 0; font-size: ${customShopNameFontSize}; font-weight: ${shopFontWeight}; font-style: ${shopFontStyle}; color: ${customShopNameColor}; text-transform: uppercase;">${receiptTitle}</h2>
      ${showSubtitle ? `<p style="margin: 4px 0; font-size: ${customOwnerNameFontSize}; font-weight: ${ownerFontWeight}; font-style: ${ownerFontStyle}; color: ${customOwnerNameColor}; letter-spacing: 1px;">${ownerPrefixHTML}${receiptOwner.toUpperCase()}</p>` : ''}
      ${(showMobile && mobileNumber) || (showGmail && gmailId) ? `
      <p style="margin: 4px 0; font-size: 11px; letter-spacing: 1px; display: flex; justify-content: center; align-items: center; gap: 8px;">
        ${showMobile && mobileNumber ? `<span>📱 ${mobileNumber}</span>` : ''}
        ${showMobile && mobileNumber && showGmail && gmailId ? `<span style="opacity: 0.5;">|</span>` : ''}
        ${showGmail && gmailId ? `<span>📧 ${gmailId}</span>` : ''}
      </p>
      ` : ''}
      <p style="margin: 4px 0; font-size: 11px; font-weight: bold; letter-spacing: 0.5px;">${dateTimeStr}</p>
    </div>

    <table style="width: 100%; border-collapse: collapse; table-layout: fixed; font-family: 'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace; font-size: 12px; margin: 16px 0;">
      <thead>
        <tr style="border-top: 1px dashed #000; border-bottom: 1px dashed #000; font-weight: bold;">
          <th style="padding: 8px 0; text-align: left; width: 10%; font-family: 'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace;">${t.colNo.toUpperCase()}</th>
          <th style="padding: 8px 0; text-align: left; width: 44%; font-family: 'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace;">${t.qtyWgt.toUpperCase()}</th>
          <th style="padding: 8px 0; text-align: left; width: 24%; font-family: 'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace;">${t.colPrice.toUpperCase()}</th>
          <th style="padding: 8px 0; text-align: left; width: 22%; font-family: 'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace;">${t.colTotal.toUpperCase()}</th>
        </tr>
      </thead>
      <tbody>
        ${itemRowsHtml}
      </tbody>
    </table>

    <div style="border-top: 1px dashed #000; margin: 16px 0;"></div>

    ${totalsTableHtml}
    
    <div style="border-bottom: 1px dashed #000; margin: 16px 0;"></div>

    <div class="text-center" style="margin-top: 24px;">
      <div class="barcode">
        <div style="width: 2px;"></div>
        <div style="width: 5px;"></div>
        <div style="width: 1px;"></div>
        <div style="width: 4px;"></div>
        <div style="width: 1px;"></div>
        <div style="width: 6px;"></div>
        <div style="width: 1px;"></div>
        <div style="width: 5px;"></div>
        <div style="width: 1px;"></div>
        <div style="width: 3px;"></div>
        <div style="width: 2px;"></div>
        <div style="width: 5px;"></div>
        <div style="width: 1px;"></div>
      </div>
      <p style="margin: 4px 0; font-size: 10px; letter-spacing: 0.25em;">*${new Date().getFullYear()}${items.length}999*</p>
      
      ${showFacebook || showInstagram || showYoutube || showWhatsapp || showXTwitter || showTelegram ? `
      <div style="margin: 16px 0; padding-top: 12px; border-top: 1px solid #f1f5f9; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; font-size: 10px; color: #475569;">
        ${showFacebook && facebook ? `<span style="display: flex; align-items: center; gap: 4px;">${socialIcons.facebook} ${facebook}</span>` : ''}
        ${showInstagram && instagram ? `<span style="display: flex; align-items: center; gap: 4px;">${socialIcons.instagram} ${instagram}</span>` : ''}
        ${showYoutube && youtube ? `<span style="display: flex; align-items: center; gap: 4px;">${socialIcons.youtube} ${youtube}</span>` : ''}
        ${showWhatsapp && whatsapp ? `<span style="display: flex; align-items: center; gap: 4px;">${socialIcons.whatsapp} ${whatsapp}</span>` : ''}
        ${showXTwitter && xTwitter ? `<span style="display: flex; align-items: center; gap: 4px;">${socialIcons.xTwitter} ${xTwitter}</span>` : ''}
        ${showTelegram && telegram ? `<span style="display: flex; align-items: center; gap: 4px;">${socialIcons.telegram} ${telegram}</span>` : ''}
      </div>
      ` : ''}

      <p style="margin: 12px 0 0 0; font-size: 9px; font-style: italic; color: #64748b;">${t.receiptFooter}</p>
    </div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        try {
          window.print();
        } catch (e) {
          console.error(e);
        }
      }, 400);
    };
  </script>
</body>
</html>`;

    const encoded = new TextEncoder().encode('\uFEFF' + htmlContent);
    const blob = new Blob([encoded], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col h-full justify-between">
      <div>
        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4 pb-3 border-b border-[#E5E5EA] dark:border-[#38383A]">
          <div className="flex items-center gap-3 min-w-0">
            <IosIconBadge icon={Receipt} color="orange" size="sm" />
            <h3 className="ios-section-title text-[16px] sm:text-[17px] leading-snug text-[#1C1C1E] dark:text-white">
              {t.ledgerHeading}
            </h3>
          </div>
          {items.length > 0 && (
            <div className="flex items-center gap-2 shrink-0 ml-auto">
              {!isConfirmingClear && (
                <button
                  type="button"
                  onClick={() => setIsEditMode(!effectiveEditMode)}
                  className={`flex items-center gap-1.5 min-h-[36px] px-3 rounded-[10px] text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    effectiveEditMode
                      ? 'ios-btn-primary text-white font-semibold'
                      : 'bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C] text-[#007AFF] dark:text-[#0A84FF]'
                  }`}
                  title={effectiveEditMode ? 'Exit edit mode' : 'Enter edit mode'}
                >
                  {effectiveEditMode ? (
                    <>
                      <Check className="w-4 h-4 text-white" strokeWidth={2} />
                      <span>{t.doneBtn}</span>
                    </>
                  ) : (
                    <>
                      <Edit className="w-4 h-4" strokeWidth={2} />
                      <span>{t.editBtn}</span>
                    </>
                  )}
                </button>
              )}
              {isConfirmingClear ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setIsConfirmingClear(false);
                    }}
                    className="min-h-[36px] px-3 rounded-[10px] text-[13px] font-semibold bg-[#FF3B30] hover:bg-[#E0352B] text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.confirmClearText}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsConfirmingClear(false)}
                    className="min-h-[36px] px-2.5 text-[13px] font-medium text-[#6B7280] dark:text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.cancelBtn}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsConfirmingClear(true)}
                  className="min-h-[36px] px-2.5 text-[14px] font-medium text-[#FF3B30] hover:opacity-80 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  {t.clearAll}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Add Current Calculation Form */}
        <div className="bg-[#F2F2F7] dark:bg-[#2C2C2E] rounded-[14px] p-3.5 sm:p-4 mb-5 border border-[#E5E5EA] dark:border-[#38383A]">
          <label
            htmlFor="ledger-item-name-input"
            className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] mb-2 block"
          >
            {t.saveActiveHeading}
          </label>
          <form onSubmit={handleAddClick} className="flex gap-2">
            <input
              id="ledger-item-name-input"
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder={t.itemNamePlaceholder}
              disabled={!currentItemReady}
              className="flex-1 min-w-0 min-h-[42px] px-3.5 py-2 text-[14px] sm:text-[15px] rounded-[10px] border border-[#E5E5EA] dark:border-[#38383A] bg-white dark:bg-[#1C1C1E] focus:outline-none focus:ring-2 focus:ring-[#007AFF] disabled:opacity-50 text-[#1C1C1E] dark:text-white placeholder-[#8E8E93]"
            />
            <button
              type="submit"
              disabled={!currentItemReady}
              className={`ios-btn-primary text-white font-semibold text-[14px] sm:text-[15px] px-4 min-h-[42px] rounded-[10px] flex items-center justify-center gap-1.5 transition-all disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0 ${
                isAnimatingAdd ? 'animate-btn-click' : ''
              }`}
            >
              <Plus className="w-[18px] h-[18px] text-white" strokeWidth={2} />
              <span>{t.addBtn}</span>
            </button>
          </form>
          {!currentItemReady && (
            <p className="text-[12px] text-[#6B7280] dark:text-[#8E8E93] mt-2 leading-[1.4]">
              {t.saveActivePrompt}
            </p>
          )}
        </div>

        {/* Saved List */}
        {items.length === 0 ? (
          <div className="text-center py-8 px-4 bg-[#F2F2F7]/60 dark:bg-[#2C2C2E]/40 rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A]">
            <ShoppingCart className="w-8 h-8 mx-auto mb-2.5 text-[#C7C7CC] dark:text-[#48484A]" strokeWidth={1.75} />
            <p className="text-[15px] font-medium text-[#3C3C43] dark:text-[#EBEBF5]">{t.emptyReceiptText}</p>
            <p className="text-[13px] text-[#6B7280] dark:text-[#8E8E93] mt-1 leading-[1.45]">{t.emptyReceiptSub}</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A] max-h-[260px] overflow-y-auto scrollbar-thin">
            {items.map((item, index) => {
              const serial = String(index + 1).padStart(2, '0');
              const weightStr = formatWeight(item.weightGrams);
              return (
                <div
                  key={item.id}
                  className="group flex items-center justify-between px-3.5 py-3 hover:bg-[#F2F2F7]/55 dark:hover:bg-[#2C2C2E]/55 transition-colors gap-2"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1.5 min-w-0">
                        <span className="text-[12px] font-mono font-medium text-[#6B7280] dark:text-[#8E8E93] tabular-nums shrink-0">
                          {serial}.
                        </span>
                        <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white truncate">
                          {item.name} ({weightStr})
                        </span>
                      </div>
                      <span className="text-[15px] font-semibold font-mono text-[#007AFF] dark:text-[#0A84FF] tabular-nums shrink-0">
                        {currency.symbol}{item.totalPrice.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-[13px] text-[#6B7280] dark:text-[#8E8E93] mt-0.5 pl-6 font-mono tabular-nums">
                      @ {currency.symbol}{item.pricePerKg.toFixed(2)}/kg
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onRemoveItem(item.id);
                    }}
                    className={`min-w-[36px] min-h-[36px] rounded-[8px] flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                      effectiveEditMode
                        ? 'text-[#FF3B30] dark:text-[#FF453A] bg-[#FF3B30]/12 hover:bg-[#FF3B30]/20'
                        : 'text-[#8E8E93] dark:text-[#98989D] hover:text-[#FF3B30] dark:hover:text-[#FF453A] hover:bg-[#FF3B30]/10'
                    }`}
                    title={`Remove ${item.name}`}
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Grand Totals Footer */}
      {items.length > 0 && (
        <div className="mt-5 pt-4 border-t border-[#E5E5EA] dark:border-[#38383A] space-y-3.5">
          <div className="divide-y divide-[#E5E5EA] dark:divide-[#38383A] bg-[#F2F2F7]/70 dark:bg-[#2C2C2E]/60 rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A]">
            <div className="flex justify-between items-center px-3.5 py-2.5 text-[14px]">
              <span className="text-[#6B7280] dark:text-[#8E8E93]">{t.totalItems}</span>
              <span className="font-semibold text-[#1C1C1E] dark:text-white tabular-nums">{items.length}</span>
            </div>
            <div className="flex justify-between items-center px-3.5 py-2.5 text-[14px]">
              <span className="text-[#6B7280] dark:text-[#8E8E93]">{t.combinedWeight}</span>
              <span className="font-mono font-semibold text-[#1C1C1E] dark:text-white tabular-nums">
                {formatWeight(totalWeight)}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between items-center px-3.5 py-2.5 text-[14px]">
                <span className="text-[#6B7280] dark:text-[#8E8E93]">{subtotalLabel}</span>
                <span className="font-mono font-semibold text-[#1C1C1E] dark:text-white tabular-nums">
                  {currency.symbol}{totalCost.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {/* Discount Input */}
          <div className="flex items-end gap-3 p-3.5 bg-[#F2F2F7] dark:bg-[#2C2C2E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A]">
            <div className="flex-1 min-w-0">
              <label
                htmlFor="ledger-discount-input"
                className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-1.5"
              >
                {discountLabel}
              </label>
              <input
                id="ledger-discount-input"
                type="number"
                min="0"
                step="any"
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                placeholder="0"
                className="w-full min-h-[40px] bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] py-2 px-3 text-[15px] font-medium font-mono text-[#1C1C1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF] tabular-nums"
              />
            </div>
            <div className="flex bg-[#E5E5EA]/80 dark:bg-[#1C1C1E] p-1 rounded-[10px] border border-[#E5E5EA] dark:border-[#38383A] shrink-0">
              <button
                type="button"
                onClick={() => setDiscountType('percent')}
                className={`min-h-[34px] px-3.5 text-[14px] font-semibold rounded-[8px] transition-all cursor-pointer ${
                  discountType === 'percent'
                    ? 'bg-white dark:bg-[#3A3A3C] text-[#007AFF] dark:text-[#0A84FF] shadow-xs'
                    : 'text-[#6B7280] dark:text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white'
                }`}
              >
                %
              </button>
              <button
                type="button"
                onClick={() => setDiscountType('flat')}
                className={`min-h-[34px] px-3.5 text-[14px] font-semibold rounded-[8px] transition-all cursor-pointer ${
                  discountType === 'flat'
                    ? 'bg-white dark:bg-[#3A3A3C] text-[#007AFF] dark:text-[#0A84FF] shadow-xs'
                    : 'text-[#6B7280] dark:text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white'
                }`}
              >
                {currency.symbol}
              </button>
            </div>
          </div>

          {/* Grand Total Display Banner */}
          <div className="bg-[#1C1C1E] dark:bg-[#2C2C2E] text-white rounded-[14px] p-4 flex items-center justify-between gap-3 border border-[#E5E5EA]/15 dark:border-[#38383A]">
            <div className="min-w-0">
              <span className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#8E8E93] block">
                {t.grandTotal}
              </span>
              <span className="text-[13px] text-[#EBEBF5]/85 truncate block mt-0.5 tabular-nums">
                {items.length} {isBn ? 'টি আইটেম' : isHi ? 'आइटम' : 'items'} · {formatWeight(totalWeight)}
              </span>
            </div>
            <div className="text-right shrink-0">
              {discountAmount > 0 && (
                <div className="text-[12px] text-[#34C759] font-mono tabular-nums mb-0.5">
                  -{currency.symbol}{discountAmount.toFixed(2)}
                </div>
              )}
              <span className="text-[26px] font-bold font-mono tracking-[-0.02em] text-white tabular-nums">
                {currency.symbol}{finalTotal.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleCopyToClipboard}
              className={`min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-[12px] text-[14px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                copied
                  ? 'bg-[#34C759]/12 border-[#34C759]/30 text-[#34C759] font-semibold'
                  : 'bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C] border-[#E5E5EA] dark:border-[#38383A] text-[#007AFF] dark:text-[#0A84FF]'
              }`}
              title="Copy receipt text to clipboard"
            >
              {copied ? (
                <>
                  <ClipboardCheck className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
                  <span>{t.copiedBtn}</span>
                </>
              ) : (
                <>
                  <Clipboard className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
                  <span>{t.copyBtn}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadTxt}
              className="min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-[12px] text-[14px] font-medium border bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C] border-[#E5E5EA] dark:border-[#38383A] text-[#007AFF] dark:text-[#0A84FF] transition-colors cursor-pointer whitespace-nowrap"
              title="Download receipt as a .txt file"
            >
              <Download className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
              <span>{t.downloadBtn}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-[12px] text-[14px] font-semibold ios-btn-primary text-white transition-colors cursor-pointer whitespace-nowrap"
              title="Print receipt or Save as PDF"
            >
              <Printer className="w-[18px] h-[18px] text-white shrink-0" strokeWidth={2} />
              <span>{t.printBtn}</span>
            </button>
          </div>
        </div>
      )}

      {/* Hidden Thermal Receipt for Printing (Only active under window.print) */}
      {mounted && items.length > 0 && createPortal(
        <div id="printable-receipt" className="hidden print:block font-mono text-black text-xs p-8 bg-white max-w-sm mx-auto">
          <div className="text-center space-y-1 mb-6">
            <h2 
              className="uppercase tracking-wider" 
              style={{
                fontSize: localStorage.getItem('receipt_shop_name_font_size') || '18px',
                fontWeight: (localStorage.getItem('receipt_shop_name_font_style') || 'bold').includes('bold') ? 'bold' : 'normal',
                fontStyle: (localStorage.getItem('receipt_shop_name_font_style') || 'bold').includes('italic') ? 'italic' : 'normal',
                color: localStorage.getItem('receipt_shop_name_color') || '#000000',
                margin: 0
              }}
            >
              {localStorage.getItem('receipt_shop_name') || t.receiptTitle}
            </h2>
            {localStorage.getItem('receipt_show_subtitle') !== 'false' && (
              <p 
                className="tracking-wider"
                style={{
                  fontSize: localStorage.getItem('receipt_owner_name_font_size') || '11px',
                  fontWeight: (localStorage.getItem('receipt_owner_name_font_style') || 'normal').includes('bold') ? 'bold' : 'normal',
                  fontStyle: (localStorage.getItem('receipt_owner_name_font_style') || 'normal').includes('italic') ? 'italic' : 'normal',
                  color: localStorage.getItem('receipt_owner_name_color') || '#475569',
                  margin: '4px 0'
                }}
              >
                {localStorage.getItem('receipt_show_owner_label') === 'true' ? 'Owner Name: ' : ''}
                {localStorage.getItem('receipt_owner_name')?.toUpperCase() || 'HISABPRO UTILITY'}
              </p>
            )}
            {((localStorage.getItem('receipt_show_mobile') === 'true' && localStorage.getItem('receipt_mobile_number')) || (localStorage.getItem('receipt_show_gmail') === 'true' && localStorage.getItem('receipt_gmail_id'))) && (
              <p className="text-[10px] text-slate-500 flex items-center justify-center gap-2">
                {localStorage.getItem('receipt_show_mobile') === 'true' && localStorage.getItem('receipt_mobile_number') && (
                  <span>📱 {localStorage.getItem('receipt_mobile_number')}</span>
                )}
                {localStorage.getItem('receipt_show_mobile') === 'true' && localStorage.getItem('receipt_mobile_number') && localStorage.getItem('receipt_show_gmail') === 'true' && localStorage.getItem('receipt_gmail_id') && (
                  <span className="opacity-50">|</span>
                )}
                {localStorage.getItem('receipt_show_gmail') === 'true' && localStorage.getItem('receipt_gmail_id') && (
                  <span>📧 {localStorage.getItem('receipt_gmail_id')}</span>
                )}
              </p>
            )}
            <p className="text-[11px] font-bold text-slate-800">{getFormattedDateTime(new Date(), isBn, isHi)}</p>
          </div>

          <table className="w-full border-collapse text-xs my-4" style={{ tableLayout: 'fixed', fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>
            <thead>
              <tr className="border-t border-b border-dashed border-black font-bold">
                <th className="py-2 text-left" style={{ width: '10%', fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{t.colNo.toUpperCase()}</th>
                <th className="py-2 text-left" style={{ width: '44%', fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{t.qtyWgt.toUpperCase()}</th>
                <th className="py-2 text-left" style={{ width: '24%', fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{t.colPrice.toUpperCase()}</th>
                <th className="py-2 text-left" style={{ width: '22%', fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{t.colTotal.toUpperCase()}</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const maxPriceLen = (isBn || isHi) ? Math.max(...items.map(it => localizeDigits(it.pricePerKg.toFixed(2), isBn, isHi).length)) : 0;
                const maxTotalLen = (isBn || isHi) ? Math.max(...items.map(it => localizeDigits(it.totalPrice.toFixed(2), isBn, isHi).length)) : 0;

                return items.map((item, index) => {
                  const serial = localizeDigits(String(index + 1).padStart(2, '0'), isBn, isHi) + '.';
                  const weightStr = formatWeight(item.weightGrams);
                  const nameAndWeight = `${item.name} (${weightStr})`;
                  const priceSuffix = isBn ? '/কেজি' : isHi ? '/किग्रा' : '/kg';
                  
                  let priceStr = '';
                  let totalStr = '';
                  if (isBn || isHi) {
                    const locPrice = localizeDigits(item.pricePerKg.toFixed(2), isBn, isHi);
                    const padPrice = '\u00A0'.repeat(Math.max(0, maxPriceLen - locPrice.length)) + locPrice;
                    priceStr = `@\u00A0${currency.symbol}${padPrice}${priceSuffix}`;
                    
                    const locTotal = localizeDigits(item.totalPrice.toFixed(2), isBn, isHi);
                    const padTotal = '\u00A0'.repeat(Math.max(0, maxTotalLen - locTotal.length)) + locTotal;
                    totalStr = `=\u00A0${currency.symbol}${padTotal}`;
                  } else {
                    priceStr = `@ ${currency.symbol}${item.pricePerKg.toFixed(2)}/kg`;
                    totalStr = `= ${currency.symbol}${item.totalPrice.toFixed(2)}`;
                  }
                  return (
                    <tr key={item.id} className="align-top">
                      <td className="py-1 text-left whitespace-nowrap" style={{ fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{serial}</td>
                      <td className="py-1 text-left break-all pr-2" style={{ fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{nameAndWeight}</td>
                      <td className="py-1 text-left whitespace-nowrap" style={{ fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{priceStr}</td>
                      <td className="py-1 text-left whitespace-nowrap" style={{ fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{totalStr}</td>
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>

          <div className="border-t border-dashed border-black my-4"></div>

          <table className="w-full border-collapse text-xs" style={{ tableLayout: 'fixed', fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>
            <tbody>
              <tr className="font-bold">
                <td className="py-1 text-left uppercase" style={{ width: '54%', fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{t.totalItems}</td>
                <td className="py-1 text-center font-bold" style={{ width: '3%', fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>:</td>
                <td className="py-1 text-left pl-2" style={{ width: '43%', fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{localizeDigits(items.length, isBn, isHi)}</td>
              </tr>
              <tr className="font-bold">
                <td className="py-1 text-left uppercase" style={{ fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{t.combinedWeight}</td>
                <td className="py-1 text-center font-bold" style={{ fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>:</td>
                <td className="py-1 text-left pl-2" style={{ fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{formatWeight(totalWeight)}</td>
              </tr>
              <tr className="font-bold border-t border-black">
                <td className="py-2 text-left uppercase" style={{ fontSize: '13px', fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>{t.grandTotal}</td>
                <td className="py-2 text-center font-bold" style={{ fontSize: '13px', fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>:</td>
                <td className="py-2 text-left pl-2 font-black text-black" style={{ fontSize: '13px', fontFamily: "'JetBrains Mono', 'Noto Sans Bengali', 'Noto Sans Devanagari', monospace" }}>
                  {currency.symbol}{localizeDigits(totalCost.toFixed(2), isBn, isHi)}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="border-b border-dashed border-black my-4"></div>

          {/* Mock thermal barcode for supreme realistic visual feel */}
          <div className="text-center mt-8 space-y-2">
            <div className="flex justify-center items-center h-10 w-44 mx-auto gap-[1.5px]">
              <div className="bg-black w-1 h-full" />
              <div className="bg-black w-2 h-full" />
              <div className="bg-black w-0.5 h-full" />
              <div className="bg-black w-1.5 h-full" />
              <div className="bg-black w-[1px] h-full" />
              <div className="bg-black w-3 h-full" />
              <div className="bg-black w-0.5 h-full" />
              <div className="bg-black w-2 h-full" />
              <div className="bg-black w-[1px] h-full" />
              <div className="bg-black w-1.5 h-full" />
              <div className="bg-black w-1 h-full" />
              <div className="bg-black w-2.5 h-full" />
              <div className="bg-black w-0.5 h-full" />
            </div>
            <p className="text-[10px] tracking-[0.25em] font-mono">*{new Date().getFullYear()}{items.length}999*</p>
            
            {(localStorage.getItem('receipt_show_facebook') === 'true' || 
              localStorage.getItem('receipt_show_instagram') === 'true' || 
              localStorage.getItem('receipt_show_youtube') === 'true' || 
              localStorage.getItem('receipt_show_whatsapp') === 'true' || 
              localStorage.getItem('receipt_show_xtwitter') === 'true' || 
              localStorage.getItem('receipt_show_telegram') === 'true') && (
              <div className="mt-4 pt-3 border-t border-dashed border-slate-200 flex flex-wrap justify-center gap-2 text-[10px] text-slate-600">
                {localStorage.getItem('receipt_show_facebook') === 'true' && extractHandle(localStorage.getItem('receipt_facebook')) && (
                  <span className="flex items-center gap-1">
                    <span dangerouslySetInnerHTML={{ __html: socialIcons.facebook }} /> {extractHandle(localStorage.getItem('receipt_facebook'))}
                  </span>
                )}
                {localStorage.getItem('receipt_show_instagram') === 'true' && extractHandle(localStorage.getItem('receipt_instagram')) && (
                  <span className="flex items-center gap-1">
                    <span dangerouslySetInnerHTML={{ __html: socialIcons.instagram }} /> {extractHandle(localStorage.getItem('receipt_instagram'))}
                  </span>
                )}
                {localStorage.getItem('receipt_show_youtube') === 'true' && extractHandle(localStorage.getItem('receipt_youtube')) && (
                  <span className="flex items-center gap-1">
                    <span dangerouslySetInnerHTML={{ __html: socialIcons.youtube }} /> {extractHandle(localStorage.getItem('receipt_youtube'))}
                  </span>
                )}
                {localStorage.getItem('receipt_show_whatsapp') === 'true' && extractHandle(localStorage.getItem('receipt_whatsapp')) && (
                  <span className="flex items-center gap-1">
                    <span dangerouslySetInnerHTML={{ __html: socialIcons.whatsapp }} /> {extractHandle(localStorage.getItem('receipt_whatsapp'))}
                  </span>
                )}
                {localStorage.getItem('receipt_show_xtwitter') === 'true' && extractHandle(localStorage.getItem('receipt_xtwitter')) && (
                  <span className="flex items-center gap-1">
                    <span dangerouslySetInnerHTML={{ __html: socialIcons.xTwitter }} /> {extractHandle(localStorage.getItem('receipt_xtwitter'))}
                  </span>
                )}
                {localStorage.getItem('receipt_show_telegram') === 'true' && extractHandle(localStorage.getItem('receipt_telegram')) && (
                  <span className="flex items-center gap-1">
                    <span dangerouslySetInnerHTML={{ __html: socialIcons.telegram }} /> {extractHandle(localStorage.getItem('receipt_telegram'))}
                  </span>
                )}
              </div>
            )}

            <p className="text-[9px] text-slate-500 italic mt-4">{t.receiptFooter}</p>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
