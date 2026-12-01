/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { ItemPreset, Currency } from '../types';
import { TranslationSchema } from '../translations';
import { Pencil, Check, X, RotateCcw, Plus, Scale, Tag, Search } from 'lucide-react';
import IosIconBadge from './IosIconBadge';
import { User } from '../lib/firebase';
import { 
  subscribeCustomPresets, 
  subscribeCustomCategories, 
  addCustomPresetToFirestore, 
  deleteCustomPresetFromFirestore, 
  addCustomCategoryToFirestore, 
  deleteCustomCategoryFromFirestore 
} from '../lib/firestoreService';

interface QuickPresetsProps {
  currency: Currency;
  onSelectPrice: (price: number, itemName?: string) => void;
  weightKgInput: string;
  weightGInput: string;
  onSetKgInput: (val: string) => void;
  onSetGInput: (val: string) => void;
  t: TranslationSchema;
  user?: User | null;
  activePresetName?: string | null;
  showWeightActions?: boolean;
  expandedGrid?: boolean;
}

const ITEM_PRESETS: ItemPreset[] = [
  // Vegetables
  { name: 'Potato', pricePerKg: 40, category: 'Vegetables', icon: '🥔' },
  { name: 'Onion', pricePerKg: 60, category: 'Vegetables', icon: '🧅' },
  { name: 'Tomato', pricePerKg: 100, category: 'Vegetables', icon: '🍅' },
  { name: 'Pointed Gourd (Potol)', pricePerKg: 80, category: 'Vegetables', icon: '🥒' },
  { name: 'Green Chilli', pricePerKg: 150, category: 'Vegetables', icon: '🌶️' },

  // Fruits
  { name: 'Apple', pricePerKg: 220, category: 'Fruits', icon: '🍎' },
  { name: 'Banana', pricePerKg: 60, category: 'Fruits', icon: '🍌' },
  { name: 'Mango', pricePerKg: 120, category: 'Fruits', icon: '🥭' },

  // Meat
  { name: 'Chicken', pricePerKg: 240, category: 'Meat', icon: '🍗' },
  { name: 'Fish (Rohu/Catla)', pricePerKg: 320, category: 'Meat', icon: '🐟' },

  // Groceries
  { name: 'Turmeric powder', pricePerKg: 350, category: 'Groceries', icon: '🫚' },
  { name: 'Chilli powder', pricePerKg: 400, category: 'Groceries', icon: '🌶️' },
  { name: 'Mustard oil', pricePerKg: 190, category: 'Groceries', icon: '🫗' },
];

const KG_PRESETS = [
  { value: 1, labelEn: '1 kg', labelBn: '১ কেজি', labelHi: '1 किग्रा' },
  { value: 2, labelEn: '2 kg', labelBn: '২ কেজি', labelHi: '2 किग्रा' },
  { value: 3, labelEn: '3 kg', labelBn: '৩ কেজি', labelHi: '3 किग्रा' },
  { value: 4, labelEn: '4 kg', labelBn: '৪ কেজি', labelHi: '4 किग्रा' },
  { value: 5, labelEn: '5 kg', labelBn: '৫ কেজি', labelHi: '5 किग्रा' },
];

const G_PRESETS = [
  { value: 50, labelEn: '50g', labelBn: '৫০ গ্রাম', labelHi: '50 ग्राम' },
  { value: 100, labelEn: '100g', labelBn: '১০০ গ্রাম', labelHi: '100 ग्राम' },
  { value: 250, labelEn: '250g', labelBn: '২৫০ গ্রাম', labelHi: '250 ग्राम' },
  { value: 500, labelEn: '500g', labelBn: '৫০০ গ্রাম', labelHi: '500 ग्राम' },
  { value: 750, labelEn: '750g', labelBn: '৭৫০ গ্রাম', labelHi: '750 ग्राम' },
];

const CATEGORIZED_EMOJIS = [
  {
    category: 'Fruits 🍇',
    categoryBn: 'ফল 🍇',
    categoryHi: 'फल 🍇',
    emojis: ['🍎', '🍌', '🥭', '🍉', '🍇', '🍊', '🍋', '🍍', '🍑', '🍒', '🍓', '🥝', '🥥', '🍐', '🍈', '🫐', '🥑']
  },
  {
    category: 'Vegetables 🥦',
    categoryBn: 'সবজি 🥦',
    categoryHi: 'सब्जियां 🥦',
    emojis: ['🥔', '🧅', '🍅', '🥬', '🥕', '🥦', '🥒', '🌶️', '🍆', '🌽', '🍄', '🧄', '🍠', '🫛', '🎃', '🌱']
  },
  {
    category: 'Meat & Seafood 🥩',
    categoryBn: 'মাংস ও মাছ 🥩',
    categoryHi: 'मांस और मछली 🥩',
    emojis: ['🍗', '🥩', '🐟', '🦐', '🦀', '🍖', '🥓']
  },
  {
    category: 'Groceries & Dairy 🍞',
    categoryBn: 'মুদি ও ডেইরি 🍞',
    categoryHi: 'किराना और डेयरी 🍞',
    emojis: ['🧀', '🍞', '🥛', '🥚', '🌾', '🍬', '🫗', '🧂', '🥜', '🍵', '🍯', '🧈', '🫓', '🍝', '🍘', '🧼', '📦']
  }
];

function getIconForName(name: string): string {
  const lower = name.toLowerCase().trim();
  if (!lower) return '📦';

  const patterns = [
    // FRUITS
    { icon: '🍎', keywords: ['apple', 'aple', 'আপেল', 'সেব', 'seb', 'apple fruit'] },
    { icon: '🍌', keywords: ['banana', 'bana', 'কলা', 'কেলা', 'केला', 'kela', 'sabar', 'champa'] },
    { icon: '🥭', keywords: ['mango', 'mangoes', 'আম', 'आम', 'aam', 'am'] },
    { icon: '🍉', keywords: ['watermelon', 'water melon', 'তরমুজ', 'तरबूज', 'tormuj', 'tarbuj'] },
    { icon: '🍇', keywords: ['grape', 'grapes', 'আঙুর', 'আঙ্গুর', 'अंगूर', 'angur', 'angoor'] },
    { icon: '🍊', keywords: ['orange', 'citrus', 'mandarin', 'কমলা', 'কমলালেবু', 'संतरा', 'komla', 'santra', 'tangerine'] },
    { icon: '🍋', keywords: ['lemon', 'lime', 'লেবু', 'নীম্বু', 'नींबू', 'lebu', 'nimbu'] },
    { icon: '🍍', keywords: ['pineapple', 'pine apple', 'আনারস', 'अनानास', 'anaras', 'ananas'] },
    { icon: '🍑', keywords: ['peach', 'peaches', 'আড়ু', 'आडू', 'adu'] },
    { icon: '🍒', keywords: ['cherry', 'cherries', 'চেরি', 'चेरी', 'cheri'] },
    { icon: '🍓', keywords: ['strawberry', 'strawberries', 'স্ট্রবেরি', 'স্ট্রॉबेरी', 'strawberry'] },
    { icon: '🥝', keywords: ['kiwi', 'কিউই', 'कीवी'] },
    { icon: '🥥', keywords: ['coconut', 'নারকেল', 'নারিকেল', 'ডাব', 'नारियल', 'nariyel', 'nariyal', 'dab'] },
    { icon: '🍐', keywords: ['pear', 'pears', 'নাশপাতি', 'नाशपाती', 'naspaty', 'nashpati'] },
    { icon: '🍈', keywords: ['melon', 'cantaloupe', 'ফুটি', 'खरबूजा', 'kharduja', 'bangi'] },
    { icon: '🫐', keywords: ['blueberry', 'blueberries', 'blackberry', 'blackberries', 'জাম', 'जामुन', 'jam', 'jamun'] },
    { icon: '🥑', keywords: ['avocado', 'এভোকাডো', 'एवोकाडो'] },
    { icon: '🥭', keywords: ['papaya', 'পেঁপে', 'পপেয়া', 'पपीता', 'pepe', 'papita'] },
    { icon: '🍍', keywords: ['jackfruit', 'কাঁঠাল', 'कटहल', 'kathal'] },
    { icon: '🍎', keywords: ['pomegranate', 'ডালিম', 'বেদানা', 'অনূদ', 'anar', 'dalim'] },
    { icon: '🍓', keywords: ['litchi', 'lichi', 'লিচু', 'लीची'] },
    { icon: '🍉', keywords: ['guava', 'পেয়ারা', 'अमरूद', 'peyara', 'amrud'] },

    // VEGETABLES
    { icon: '🥔', keywords: ['potato', 'potatos', 'potatoe', 'আলু', 'গোলআলু', 'आलू', 'aalu', 'alu'] },
    { icon: '🧅', keywords: ['onion', 'onions', 'পেঁয়াজ', 'পিয়াজ', 'प्याज', 'pyaj', 'peaj', 'peyaj'] },
    { icon: '🍅', keywords: ['tomato', 'tomatoes', 'টমেটো', 'টমেটু', 'टमाटर', 'tamatar', 'tometo'] },
    { icon: '🥬', keywords: ['cabbage', 'lettuce', 'spinach', 'kale', 'শাক', 'লালশাক', 'পালংশাক', 'পুঁইশাক', 'বাঁধাকপি', 'পাতাকপি', 'কোবি', 'पत्तागोभी', 'shak', 'palong', 'kopi'] },
    { icon: '🥕', keywords: ['carrot', 'carrots', 'গাজর', 'गाजर', 'gajor', 'gajar'] },
    { icon: '🥦', keywords: ['broccoli', 'cauliflower', 'ফুলকপি', 'ব্রকলি', 'फूलगोभी', 'fulkopi'] },
    { icon: '🥒', keywords: ['cucumber', 'pointed gourd', 'potol', 'patol', 'parwal', 'পটল', 'পরবল'] },
    { icon: '🌶️', keywords: ['chili', 'chilly', 'pepper', 'chiles', 'chile', 'm মরিচ', 'লঙ্কা', 'কাঁচামরিচ', 'মরিচ', 'मिर्च', 'mirch', 'morich', 'lanka'] },
    { icon: '🍆', keywords: ['eggplant', 'brinjal', 'aubergine', 'বেগুন', 'बैंगन', 'begun', 'baingan'] },
    { icon: '🌽', keywords: ['corn', 'maize', 'sweetcorn', 'ভুট্টা', 'मक्का', 'bhutta', 'makka'] },
    { icon: '🍄', keywords: ['mushroom', 'mushrooms', 'মাশরুম', 'मशरुम', 'masrum'] },
    { icon: '🧄', keywords: ['garlic', 'রসুন', 'लहसुन', 'rosun', 'lehsun'] },
    { icon: '𫚚', keywords: ['ginger', 'turmeric', 'আদা', 'হলুদ', 'अदरक', 'हल्दी', 'ada', 'adrak', 'haldi', 'holud', 'turmeric powder'] },
    { icon: '🍠', keywords: ['sweet potato', 'মিষ্টি আলু', 'शकरकंद', 'sakarkand'] },
    { icon: '🫛', keywords: ['pea', 'peas', 'mator', 'green peas', 'মটরশুঁটি', 'মটর', 'मटर', 'motor'] },
    { icon: '🥒', keywords: ['gourd', 'bottle gourd', 'lau', 'kaddu', 'লাউ', 'কদু', 'कद्दू', 'লউ'] },
    { icon: '🥬', keywords: ['coriander', 'cilantro', 'mint', 'pudina', 'ধনেপাতা', 'পুদিনা', 'धनिया', 'पुदीना', 'dhaniya', 'dhone'] },
    { icon: '🥒', keywords: ['ladyfinger', 'okra', 'bhendi', 'bhindi', 'ঢ্যাঁড়শ', 'ঢেঁড়স', 'भिंडी', 'dheros'] },
    { icon: '🎃', keywords: ['pumpkin', 'মিষ্টি কুমড়া', 'কুমড়ো', 'कद्दू', 'kumra', 'kumro'] },
    { icon: '🥒', keywords: ['bitter gourd', 'korola', 'karela', 'করল্লা', 'করলা', 'উচ্ছে', 'करेला', 'korola', 'karela'] },
    { icon: '🌱', keywords: ['bean', 'beans', 'broad beans', 'বরবটি', 'শিম', 'সীম', 'बीन', 'sheem', 'borboti'] },

    // MEAT & SEAFOOD
    { icon: '🍗', keywords: ['chicken', 'hen', 'poultry', 'chicken wing', 'মুরগি', 'মুরগীর', 'चिकन', 'murgi', 'murgir'] },
    { icon: '🐟', keywords: ['fish', 'fishes', 'salmon', 'tuna', 'মাছ', 'ইলিশ', 'রুই', 'কাতলা', 'मछली', 'mach', 'machli', 'rui', 'ilish'] },
    { icon: '🥩', keywords: ['meat', 'beef', 'mutton', 'pork', 'steak', 'মাংস', 'গরুর মাংস', 'খাসির মাংস', 'मटन', 'मांस', 'mangso', 'manso'] },
    { icon: '🦐', keywords: ['prawn', 'lobster', 'shrimp', 'চিংড়ি', 'झींगा', 'chingri'] },
    { icon: '🦀', keywords: ['crab', 'crabs', 'কাঁকড়া', 'केकड़ा', 'kakra', 'kekra'] },
    { icon: '🍖', keywords: ['bone', 'rib', 'pork chop', 'পাজর', 'हड्डी'] },

    // GROCERIES & DAIRY & OTHERS
    { icon: '🧀', keywords: ['cheese', 'paneer', 'পনির', 'पनीर', 'ponir', 'cheese'] },
    { icon: '🍞', keywords: ['bread', 'bun', 'loaf', 'রুটি', 'পাউরুটি', 'ब्रेड', 'রॉटी', 'roti', 'pauruti'] },
    { icon: '🥛', keywords: ['milk', 'dairy', 'দুধ', 'दूध', 'dudh', 'doodh'] },
    { icon: '🥚', keywords: ['egg', 'eggs', 'ডিম', 'अंडा', 'dim', 'anda'] },
    { icon: '🌾', keywords: ['rice', 'paddy', 'wheat', 'চাল', 'ধান', 'গম', 'चावल', 'गेहूं', 'chal', 'chawal'] },
    { icon: '🍬', keywords: ['sugar', 'sweet', 'sweets', 'candy', 'চিনি', 'মিষ্টি', 'चीनी', 'मीठा', 'chini', 'misti'] },
    { icon: '🫗', keywords: ['oil', 'mustard oil', 'mustard', 'তেল', 'সরিষার তেল', 'সরিষা', 'तेल', 'tel', 'sarso', 'mustard oil'] },
    { icon: '🧂', keywords: ['salt', 'লবণ', 'নুন', 'নমক', 'नमक', 'lobun', 'namak'] },
    { icon: '🥜', keywords: ['nut', 'peanut', 'cashew', 'almond', 'বাদাম', 'চীনা বাদাম', 'काजू', 'मूंगफली', 'badam', 'nuts'] },
    { icon: '🍵', keywords: ['tea', 'coffee', 'cha', 'chai', 'চা', 'কফি', 'चाय', 'coffee'] },
    { icon: '🍯', keywords: ['honey', 'মধু', 'शहद', 'modhu', 'honey'] },
    { icon: '🧈', keywords: ['butter', 'মাখন', 'मक्खन', 'makhon', 'butter'] },
    { icon: '🫓', keywords: ['flatbread', 'roti', 'chapati', 'চাপাতি', 'चपाती'] },
    { icon: '🍝', keywords: ['pasta', 'noodle', 'noodles', 'maggie', 'পাস্তা', 'নুডলস', 'चाउमीन'] },
    { icon: '🍘', keywords: ['biscuit', 'cookies', 'biskut', 'বিস্কুট', 'बिस्कुट'] },
    { icon: '🧼', keywords: ['soap', 'detergent', 'shampoo', 'সাবান', 'साबुन', 'saban'] },
  ];

  for (const pattern of patterns) {
    if (pattern.keywords.some(kw => lower.includes(kw))) {
      return pattern.icon;
    }
  }

  return '📦';
}

function getIconForNameOld(name: string): string {
  return getIconForName(name);
}
function dummyOld() {
  const lower = '';
  const patterns = [
    { icon: '🍅', keywords: ['tomato', 'tomatoes', 'টমেটো', 'টমেটু', 'टमाटर', 'tamatar', 'tometo'] },
    { icon: '🥬', keywords: ['cabbage', 'lettuce', 'spinach', 'kale', 'শাক', 'লালশাক', 'পালংশাক', 'পুঁইশাক', 'বাঁধাকপি', 'পাতাকপি', 'कोबी', 'पत्तागोभी', 'shak', 'palong', 'kopi'] },
    { icon: '🥕', keywords: ['carrot', 'carrots', 'গাজর', 'गाजर', 'gajor', 'gajar'] },
    { icon: '🥜', keywords: ['nut', 'peanut', 'cashew', 'almond', 'বাদাম', 'চীনা বাদাম', 'काजू', 'मूंगफली', 'badam', 'nuts'] },
    { icon: '🌶️', keywords: ['chili', 'chilly', 'pepper', 'chiles', 'chile', 'm মরিচ', 'লঙ্কা', 'কাঁচামরিচ', 'মরিচ', 'मिर्च', 'mirch', 'morich', 'lanka'] },
    { icon: '🧀', keywords: ['cheese', 'paneer', 'পনির', 'पनीर', 'ponir', 'cheese'] },
    { icon: '🐟', keywords: ['fish', 'fishes', 'salmon', 'tuna', 'মাছ', 'ইলিশ', 'রুই', 'কাতলা', 'मछली', 'mach', 'machli', 'rui', 'ilish'] },
    { icon: '🍗', keywords: ['chicken', 'hen', 'poultry', 'মুরগি', 'चिकन', 'murgi'] },
    { icon: '🥩', keywords: ['meat', 'beef', 'mutton', 'pork', 'steak', 'মাংস', 'গরুর মাংস', 'খাসির মাংস', 'मटन', 'मांस', 'mangso', 'manso'] },
    { icon: '🍞', keywords: ['bread', 'bun', 'loaf', 'রুটি', 'পাউরুটি', 'ब्रेड', 'रॉटी', 'roti', 'pauruti'] },
    { icon: '🥛', keywords: ['milk', 'dairy', 'দুধ', 'दूध', 'dudh', 'doodh'] },
    { icon: '🥦', keywords: ['broccoli', 'cauliflower', 'ফুলকপি', 'ব্রকলি', 'फूलगोभी', 'fulkopi'] },
    { icon: '🍉', keywords: ['watermelon', 'তরমুজ', 'तरबूज', 'tormuj', 'tarbuj'] },
    { icon: '🍇', keywords: ['grape', 'grapes', 'আঙুর', 'আঙ্গুর', 'अंगूर', 'angur', 'angoor'] },
    { icon: '🍊', keywords: ['orange', 'citrus', 'mandarin', 'কমলা', 'কমলালেবু', 'संतरा', 'komla', 'santra'] },
    { icon: '🥚', keywords: ['egg', 'eggs', 'ডিম', 'अंडा', 'dim', 'anda'] },
    { icon: '🧄', keywords: ['garlic', 'রসুন', 'लहसुन', 'rosun', 'lehsun'] },
    { icon: '🫚', keywords: ['ginger', 'turmeric', 'আদা', 'হলুদ', 'अदरक', 'हल्दी', 'ada', 'adrak', 'haldi', 'holud', 'turmeric powder'] },
    { icon: '🥒', keywords: ['cucumber', 'pointed gourd', 'potol', 'patol', 'parwal', 'পটল', 'পরवल'] },
    { icon: '🍋', keywords: ['lemon', 'lime', 'লেবু', 'নীম্বু', 'नींबू', 'lebu', 'nimbu'] },
    { icon: '🥭', keywords: ['mango', 'mangoes', 'আম', 'आम', 'aam', 'am'] },
    { icon: '🌾', keywords: ['rice', 'paddy', 'wheat', 'চাল', 'ধান', 'গম', 'चावल', 'गेहूं', 'chal', 'chawal'] },
    { icon: '🍬', keywords: ['sugar', 'sweet', 'sweets', 'candy', 'চিনি', 'মিষ্টি', 'चीनी', 'मीठा', 'chini', 'misti'] },
    { icon: '🫗', keywords: ['oil', 'mustard oil', 'mustard', 'তেল', 'সরিষার তেল', 'সরিষা', 'तेल', 'tel', 'sarso', 'mustard oil'] },
    { icon: '🧂', keywords: ['salt', 'লবণ', 'নুন', 'नमक', 'lobun', 'namak'] },
  ];

  for (const pattern of patterns) {
    if (pattern.keywords.some(kw => lower.includes(kw))) {
      return pattern.icon;
    }
  }

  return '📦';
}

export default function QuickPresets({
  currency,
  onSelectPrice,
  weightKgInput,
  weightGInput,
  onSetKgInput,
  onSetGInput,
  t,
  user,
  activePresetName,
  showWeightActions = true,
  expandedGrid = false,
}: QuickPresetsProps) {
  const [activeCategory, setActiveCategory] = React.useState<string>('All');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  
  const [customCategories, setCustomCategories] = React.useState<string[]>(() => {
    const saved = localStorage.getItem('weight_price_calculator_custom_categories');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [items, setItems] = React.useState<ItemPreset[]>(() => {
    const saved = localStorage.getItem('weight_price_calculator_presets');
    if (saved) {
      try {
        return JSON.parse(saved) as ItemPreset[];
      } catch (e) {
        // ignore
      }
    }
    return ITEM_PRESETS;
  });

  // Sync custom presets and categories from Firestore when user is signed in
  React.useEffect(() => {
    if (!user) return;

    const unsubPresets = subscribeCustomPresets(user.uid, (firestorePresets) => {
      if (firestorePresets && firestorePresets.length > 0) {
        setItems(prev => {
          const defaultMap = new Map(ITEM_PRESETS.map(i => [i.name, i]));
          firestorePresets.forEach(fp => {
            defaultMap.set(fp.name, { name: fp.name, pricePerKg: fp.pricePerKg, category: fp.category, icon: fp.icon });
          });
          return Array.from(defaultMap.values());
        });
      }
    });

    const unsubCategories = subscribeCustomCategories(user.uid, (firestoreCats) => {
      if (firestoreCats) {
        const names = firestoreCats.map(c => c.name);
        setCustomCategories(prev => Array.from(new Set([...prev, ...names])));
      }
    });

    return () => {
      unsubPresets();
      unsubCategories();
    };
  }, [user]);

  // Load last saved snapshot of categories & prices
  const [lastSavedState, setLastSavedState] = React.useState<{ items: ItemPreset[]; customCategories: string[] }>(() => {
    const savedItems = localStorage.getItem('weight_price_calculator_last_saved_presets');
    const savedCats = localStorage.getItem('weight_price_calculator_last_saved_categories');
    if (savedItems && savedCats) {
      try {
        return {
          items: JSON.parse(savedItems),
          customCategories: JSON.parse(savedCats)
        };
      } catch (e) {
        // ignore
      }
    }
    // If not found, use the current active values from localStorage (or default presets)
    const initialItems = localStorage.getItem('weight_price_calculator_presets');
    const initialCats = localStorage.getItem('weight_price_calculator_custom_categories');
    let loadedItems = ITEM_PRESETS;
    let loadedCats: string[] = [];
    if (initialItems) {
      try { loadedItems = JSON.parse(initialItems); } catch (e) {}
    }
    if (initialCats) {
      try { loadedCats = JSON.parse(initialCats); } catch (e) {}
    }
    return { items: loadedItems, customCategories: loadedCats };
  });

  // Edit History/Undo Stack for "Reset Defaults" feature
  const [history, setHistory] = React.useState<{ items: ItemPreset[]; customCategories: string[] }[]>(() => {
    const saved = localStorage.getItem('weight_price_calculator_presets_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [isEditMode, setIsEditMode] = React.useState(false);
  const [editingItemName, setEditingItemName] = React.useState<string | null>(null);
  const [editPriceValue, setEditPriceValue] = React.useState<string>('');

  // Active long press modal/popup target states
  const [categoryToRemove, setCategoryToRemove] = React.useState<string | null>(null);
  const [itemToRemove, setItemToRemove] = React.useState<ItemPreset | null>(null);

  // Custom item creator states
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [newItemName, setNewItemName] = React.useState('');
  const [newItemPrice, setNewItemPrice] = React.useState('');
  const [newItemCategory, setNewItemCategory] = React.useState('Vegetables');
  const [selectedIcon, setSelectedIcon] = React.useState('📦');
  const [selectedEmojiTab, setSelectedEmojiTab] = React.useState(0);
  const [toastMessage, setToastMessage] = React.useState<{ text: string; isError?: boolean } | null>(null);

  // Custom Category Input States
  const [showAddCategoryInput, setShowAddCategoryInput] = React.useState(false);
  const [newCategoryName, setNewCategoryName] = React.useState('');

  const AVAILABLE_ICONS = ['🍎', '🍌', '🥔', '🧅', '🍅', '🥬', '🥕', '🥜', '🌶️', '🧀', '🐟', '🍗', '🍞', '🥛', '🥦', '🍉', '🍇', '🍊', '🥩', '📦'];

  const getPresetLabel = (preset: { labelEn: string; labelBn: string; labelHi: string }) => {
    if (t.presetActive === 'প্রিসেট') return preset.labelBn;
    if (t.presetActive === 'प्रीसेट') return preset.labelHi;
    return preset.labelEn;
  };

  const handleNewItemNameChange = (name: string) => {
    setNewItemName(name);
    const predictedIcon = getIconForName(name);
    setSelectedIcon(predictedIcon);
  };

  // Helper to save current state to edit history
  const saveToHistory = (currentItems: ItemPreset[], currentCategories: string[]) => {
    setHistory(prev => {
      const updated = [...prev, { items: currentItems, customCategories: currentCategories }];
      // Cap edit history stack at 50 to prevent excessive storage or memory usage
      const trimmed = updated.slice(-50);
      localStorage.setItem('weight_price_calculator_presets_history', JSON.stringify(trimmed));
      return trimmed;
    });
  };

  const handleSavePrice = (itemName: string, newPrice: number) => {
    saveToHistory(items, customCategories);
    const updated = items.map(item =>
      item.name === itemName ? { ...item, pricePerKg: newPrice } : item
    );
    setItems(updated);
    localStorage.setItem('weight_price_calculator_presets', JSON.stringify(updated));
    setEditingItemName(null);
  };

  // 'Restore Last Saved' option: Reverts all configuration changes and prices to the state they were in the last time the user successfully saved and closed the edit mode
  const handleRestoreLastSaved = () => {
    setItems(lastSavedState.items);
    localStorage.setItem('weight_price_calculator_presets', JSON.stringify(lastSavedState.items));

    setCustomCategories(lastSavedState.customCategories);
    localStorage.setItem('weight_price_calculator_custom_categories', JSON.stringify(lastSavedState.customCategories));

    const defaultCats = ['Vegetables', 'Fruits', 'Meat', 'Groceries'];
    const allowedCats = [...defaultCats, ...lastSavedState.customCategories];
    if (!allowedCats.includes(activeCategory)) {
      setActiveCategory('All');
    }

    setEditingItemName(null);
    setToastMessage({
      text: t.presetActive === 'প্রিসেট' 
        ? 'সর্বশেষ সংরক্ষিত অবস্থায় ফিরিয়ে আনা হয়েছে!' 
        : t.presetActive === 'प्रीसेट' 
        ? 'अंतिम सहेजी गई स्थिति पुनर्स्थापित की गई!' 
        : 'Restored to the last saved configuration!'
    });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDoneEditMode = () => {
    setIsEditMode(false);
    setEditingItemName(null);
    // Save snapshot of current state
    const snapshot = { items, customCategories };
    setLastSavedState(snapshot);
    localStorage.setItem('weight_price_calculator_last_saved_presets', JSON.stringify(items));
    localStorage.setItem('weight_price_calculator_last_saved_categories', JSON.stringify(customCategories));

    setToastMessage({
      text: t.presetActive === 'প্রিসেট' ? 'সম্পাদনা সফলভাবে সংরক্ষিত হয়েছে!' : t.presetActive === 'प्रीसेट' ? 'संपादन सफलतापूर्वक सहेज लिया गया!' : 'Edits successfully saved!'
    });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // "Reset All" option: restores the entire application to its initial factory default state where all price fields are set to zero
  const handleResetAll = () => {
    setHistory([]);
    localStorage.removeItem('weight_price_calculator_presets_history');

    const clearedPresets = ITEM_PRESETS.map(item => ({ ...item, pricePerKg: 0 }));
    setItems(clearedPresets);
    localStorage.setItem('weight_price_calculator_presets', JSON.stringify(clearedPresets));

    setCustomCategories([]);
    localStorage.removeItem('weight_price_calculator_custom_categories');

    // Zero out the inputs in the main calculator
    onSelectPrice(0, '');
    onSetKgInput('0');
    onSetGInput('0');

    setEditingItemName(null);
    setIsEditMode(false);
    setActiveCategory('All');

    setToastMessage({
      text: t.presetActive === 'প্রিসেট' ? 'সম্পূর্ণ অ্যাপ্লিকেশন রিসেট এবং সকল মূল্য ০ করা হয়েছে!' : t.presetActive === 'प्रीसेट' ? 'संपूर्ण एप्लिकेशन रीसेट और सभी कीमतें शून्य कर दी गई हैं!' : 'Application fully reset! All prices set to 0.'
    });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAddCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const defaultCats = ['Vegetables', 'Fruits', 'Meat', 'Groceries'];
    if (defaultCats.includes(trimmed) || customCategories.includes(trimmed)) {
      setToastMessage({
        text: t.presetActive === 'প্রিসেট' ? 'এই শ্রেণীটি ইতোমধ্যে আছে!' : t.presetActive === 'प्रीसेट' ? 'यह श्रेणी पहले से मौजूद है!' : 'Category already exists!',
        isError: true
      });
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }
    saveToHistory(items, customCategories);
    const updated = [...customCategories, trimmed];
    setCustomCategories(updated);
    localStorage.setItem('weight_price_calculator_custom_categories', JSON.stringify(updated));

    if (user) {
      addCustomCategoryToFirestore(user.uid, trimmed);
    }

    setActiveCategory(trimmed);
    setNewCategoryName('');
    setShowAddCategoryInput(false);
    setToastMessage({
      text: t.presetActive === 'প্রিসেট' ? 'শ্রেণী সফলভাবে যুক্ত করা হয়েছে!' : t.presetActive === 'प्रीसेट' ? 'श्रेणी सफलतापूर्वक जोड़ी गई!' : 'Category added successfully!'
    });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDeleteCategory = (catToDelete: string) => {
    saveToHistory(items, customCategories);
    const updatedCats = customCategories.filter(cat => cat !== catToDelete);
    setCustomCategories(updatedCats);
    localStorage.setItem('weight_price_calculator_custom_categories', JSON.stringify(updatedCats));

    if (user) {
      deleteCustomCategoryFromFirestore(user.uid, catToDelete);
    }
    
    // Also remove items belonging to this deleted custom category
    const updatedItems = items.filter(item => item.category !== catToDelete);
    setItems(updatedItems);
    localStorage.setItem('weight_price_calculator_presets', JSON.stringify(updatedItems));

    if (activeCategory === catToDelete) {
      setActiveCategory('All');
    }
    setToastMessage({
      text: t.presetActive === 'প্রিসেট' ? 'শ্রেণী মুছে ফেলা হয়েছে!' : t.presetActive === 'प्रीसेट' ? 'श्रेणी हटा दी गई है!' : 'Category deleted successfully!'
    });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRemoveItem = (itemName: string) => {
    saveToHistory(items, customCategories);
    const updated = items.filter(item => item.name !== itemName);
    setItems(updated);
    localStorage.setItem('weight_price_calculator_presets', JSON.stringify(updated));

    if (user) {
      deleteCustomPresetFromFirestore(user.uid, itemName);
    }

    setToastMessage({
      text: t.presetActive === 'প্রিসেট' ? 'আইটেম মুছে ফেলা হয়েছে!' : t.presetActive === 'प्रीसेट' ? 'आइटम हटा दिया गया है!' : 'Item removed successfully!'
    });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const categories = [
    'All',
    'Vegetables',
    'Fruits',
    'Meat',
    'Groceries',
    ...customCategories
  ];

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || isNaN(parseFloat(newItemPrice)) || parseFloat(newItemPrice) < 0) {
      setToastMessage({ text: t.validationErrorToast, isError: true });
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }

    saveToHistory(items, customCategories);

    const finalCategory = newItemCategory;

    const newItem: ItemPreset = {
      name: newItemName.trim(),
      pricePerKg: parseFloat(newItemPrice),
      category: finalCategory,
      icon: selectedIcon
    };

    const updatedItems = [...items, newItem];
    setItems(updatedItems);
    localStorage.setItem('weight_price_calculator_presets', JSON.stringify(updatedItems));

    if (user) {
      addCustomPresetToFirestore(user.uid, newItem);
    }

    // Reset fields
    setNewItemName('');
    setNewItemPrice('');
    setNewItemCategory('Vegetables');
    setToastMessage({ text: t.addSuccessToast });
    setTimeout(() => setToastMessage(null), 3000);
    setShowAddForm(false);
  };

  const filteredItems = items.filter((item) => {
    const matchesCat = activeCategory === 'All' || item.category === activeCategory;
    if (!matchesCat) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const localized = (t.items[item.name] || '').toLowerCase();
    return item.name.toLowerCase().includes(q) || localized.includes(q);
  });

  // Highly robust custom long-press binder
  const longPressTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const isLongPressRef = React.useRef(false);

  const bindLongPress = (onLongPress: () => void, onClick: () => void) => {
    const start = (e: React.MouseEvent | React.TouchEvent) => {
      isLongPressRef.current = false;
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = setTimeout(() => {
        isLongPressRef.current = true;
        onLongPress();
      }, 1000); // Slightly extended duration to ensure deliberate long press (1000ms)
    };

    const stop = () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
    };

    const triggerClick = (e: React.MouseEvent) => {
      stop();
      if (isLongPressRef.current) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      onClick();
    };

    const triggerTouchEnd = (e: React.TouchEvent) => {
      stop();
    };

    return {
      onMouseDown: start,
      onTouchStart: start,
      onMouseUp: stop,
      onMouseLeave: stop,
      onTouchEnd: triggerTouchEnd,
      onClick: triggerClick,
      onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    };
  };

  // Check if button is selected
  const parsedKg = parseFloat(weightKgInput) || 0;
  const parsedG = parseFloat(weightGInput) || 0;

  const handleKgClick = (value: number) => {
    if (parsedKg === value) {
      // Toggle off
      onSetKgInput('');
    } else {
      onSetKgInput(value.toString());
    }
  };

  const handleGClick = (value: number) => {
    if (parsedG === value) {
      // Toggle off
      onSetGInput('');
    } else {
      onSetGInput(value.toString());
    }
  };

  return (
    <div className="space-y-6">
      {/* Weight Quick Actions */}
      {showWeightActions && (
      <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-3 mb-4">
          <IosIconBadge icon={Scale} color="blue" size="sm" />
          <h3 className="ios-section-title text-[16px] sm:text-[17px] text-[#1C1C1E] dark:text-white">
            {t.weightQuickHeading}
          </h3>
        </div>

        <div className="space-y-4">
          {/* Kilogram row */}
          <div>
            <div className="text-[12px] text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] font-medium mb-2">
              {t.kgUnit}
            </div>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {KG_PRESETS.map((preset) => {
                const isSelected = parsedKg === preset.value;
                return (
                  <button
                    type="button"
                    key={preset.value}
                    onClick={() => handleKgClick(preset.value)}
                    className={`min-h-[42px] py-2 px-1 text-[13px] sm:text-[14px] font-medium rounded-[10px] border transition-colors cursor-pointer text-center whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#007AFF] dark:bg-[#0A84FF] border-transparent text-white font-semibold'
                        : 'bg-[#F2F2F7] dark:bg-[#2C2C2E] border-[#E5E5EA] dark:border-[#38383A] text-[#1C1C1E] dark:text-white hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C]'
                    }`}
                  >
                    {getPresetLabel(preset)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gram row */}
          <div>
            <div className="text-[12px] text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] font-medium mb-2">
              {t.gramsUnit}
            </div>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {G_PRESETS.map((preset) => {
                const isSelected = parsedG === preset.value;
                return (
                  <button
                    type="button"
                    key={preset.value}
                    onClick={() => handleGClick(preset.value)}
                    className={`min-h-[42px] py-2 px-1 text-[13px] sm:text-[14px] font-medium rounded-[10px] border transition-colors cursor-pointer text-center whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#007AFF] dark:bg-[#0A84FF] border-transparent text-white font-semibold'
                        : 'bg-[#F2F2F7] dark:bg-[#2C2C2E] border-[#E5E5EA] dark:border-[#38383A] text-[#1C1C1E] dark:text-white hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C]'
                    }`}
                  >
                    {getPresetLabel(preset)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Market Price Library */}
      <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <IosIconBadge icon={Tag} color="green" size="sm" />
            <div className="min-w-0">
              <h3 className="ios-section-title text-[16px] sm:text-[17px] text-[#1C1C1E] dark:text-white truncate">
                {t.marketLibraryHeading}
              </h3>
              {isEditMode && (
                <p className="text-[12px] font-medium text-[#FF9500]">
                  Edit Mode Active
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {isEditMode ? (
              <>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="min-h-[34px] text-[12px] bg-[#FF9500]/12 text-[#FF9500] hover:bg-[#FF9500]/20 px-2.5 py-1 rounded-[8px] font-semibold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  title="Reset the entire app to factory defaults with all prices set to zero"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Reset All</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestoreLastSaved}
                  className="min-h-[34px] text-[12px] bg-[#FF3B30]/12 text-[#FF3B30] hover:bg-[#FF3B30]/20 px-2.5 py-1 rounded-[8px] font-semibold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  title="Revert configuration and prices back to the state of the last saved edit"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Restore</span>
                </button>
                <button
                  type="button"
                  onClick={handleDoneEditMode}
                  className="min-h-[34px] text-[13px] ios-btn-primary text-white px-3 py-1 rounded-[8px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Done
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditMode(true)}
                className="min-h-[36px] text-[13px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#007AFF] dark:text-[#0A84FF] hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C] border border-[#E5E5EA] dark:border-[#38383A] px-3 py-1.5 rounded-[10px] font-medium transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                title="Edit item prices"
              >
                <Pencil className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Edit Prices</span>
              </button>
            )}
          </div>
        </div>

        {/* Tip / Guide for Long Press in Edit Mode */}
        {isEditMode && (
          <div className="text-[13px] text-[#3C3C43] dark:text-[#EBEBF5] bg-[#FF9500]/10 rounded-[12px] p-3 mb-3.5 border border-[#FF9500]/25 leading-[1.4]">
            <span className="font-semibold text-[#FF9500]">Tip: </span>
            <span>
              {t.presetActive === 'প্রিসেট'
                ? 'যেকোনো কাস্টম শ্রেণী বা কাস্টম আইটেম মুছে ফেলার জন্য তার ওপর দীর্ঘক্ষণ চাপ দিয়ে ধরে রাখুন (Long Press)।'
                : t.presetActive === 'प्रीसेट'
                ? 'किसी भी कस्टम श्रेणी या आइटम को हटाने के लिए उस पर थोड़ी देर दबाकर रखें (Long Press)।'
                : 'Long press any custom category or any item to delete it from the library.'}
            </span>
          </div>
        )}

        {/* iOS Search Bar */}
        <div className="relative mb-3">
          <Search
            className="w-4 h-4 text-[#8E8E93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={2}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              t.presetActive === 'প্রিসেট'
                ? 'বাজারের আইটেম খুঁজুন...'
                : t.presetActive === 'प्रीसेट'
                ? 'आइटम खोजें...'
                : 'Search items (e.g. Potato, Fish, Apple)...'
            }
            aria-label="Search market items"
            className="w-full min-h-[40px] pl-9 pr-9 py-2 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[14px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#C7C7CC] dark:bg-[#48484A] text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Category Selector */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {categories.map((cat) => {
            const isCustom = customCategories.includes(cat);
            const longPressHandlers = bindLongPress(
              () => {
                if (!isEditMode) {
                  setToastMessage({
                    text: t.presetActive === 'প্রিসেট'
                      ? 'শ্রেণী মুছে ফেলার জন্য দয়া করে "Edit Prices" মোডে প্রবেশ করুন।'
                      : t.presetActive === 'प्रीसेट'
                      ? 'श्रेणी को हटाने के लिए कृपया "Edit Prices" मोड में प्रवेश करें।'
                      : 'Please enter "Edit Prices" mode to delete categories.',
                  });
                  setTimeout(() => setToastMessage(null), 3000);
                  return;
                }
                if (isCustom) {
                  setCategoryToRemove(cat);
                } else {
                  setToastMessage({
                    text: t.presetActive === 'প্রিসেট'
                      ? 'ডিফল্ট শ্রেণী মুছে ফেলা যাবে না!'
                      : t.presetActive === 'प्रीसेट'
                      ? 'डिफ़ॉल्ट श्रेणी को हटाया नहीं जा सकता!'
                      : 'Default categories cannot be removed!',
                  });
                  setTimeout(() => setToastMessage(null), 3000);
                }
              },
              () => {
                setActiveCategory(cat);
              }
            );

            return (
              <button
                type="button"
                key={cat}
                {...longPressHandlers}
                className={`min-h-[34px] flex items-center gap-1 text-[13px] px-3 py-1.5 rounded-[10px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 select-none ${
                  activeCategory === cat
                    ? 'bg-[#007AFF] dark:bg-[#0A84FF] text-white font-semibold'
                    : 'bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#3C3C43] dark:text-[#EBEBF5] hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C]'
                }`}
              >
                <span>{t.categories[cat as keyof typeof t.categories] || cat}</span>
              </button>
            );
          })}

          {/* Add Category Trigger */}
          {showAddCategoryInput ? (
            <div className="flex items-center gap-1 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] px-2 py-1 shrink-0">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder={t.presetActive === 'প্রিসেট' ? 'নতুন শ্রেণী...' : t.presetActive === 'प्रीसेट' ? 'नई श्रेणी...' : 'New category...'}
                className="bg-transparent text-[13px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none w-24 px-1"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddCategory();
                  } else if (e.key === 'Escape') {
                    setShowAddCategoryInput(false);
                    setNewCategoryName('');
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddCategory}
                className="w-7 h-7 ios-btn-primary text-white rounded-[7px] cursor-pointer flex items-center justify-center"
                aria-label="Confirm category"
              >
                <Check className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddCategoryInput(false);
                  setNewCategoryName('');
                }}
                className="w-7 h-7 bg-[#E5E5EA] dark:bg-[#3A3A3C] text-[#3C3C43] dark:text-white rounded-[7px] cursor-pointer flex items-center justify-center"
                aria-label="Cancel category"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddCategoryInput(true)}
              className="min-h-[34px] text-[13px] px-3 py-1.5 rounded-[10px] font-medium bg-[#007AFF]/10 dark:bg-[#0A84FF]/20 text-[#007AFF] dark:text-[#0A84FF] hover:bg-[#007AFF]/15 transition-colors cursor-pointer flex items-center gap-1 shrink-0 whitespace-nowrap"
              title="Add a custom category"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>{t.categoryLabel || 'Category'}</span>
            </button>
          )}
        </div>

        {/* Item Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-8 px-4 rounded-[12px] bg-[#F2F2F7]/70 dark:bg-[#2C2C2E]/50 border border-[#E5E5EA] dark:border-[#38383A]">
            <p className="text-[14px] font-medium text-[#3C3C43] dark:text-[#EBEBF5]">
              No matching items found
            </p>
            <p className="text-[12px] text-[#6B7280] dark:text-[#8E8E93] mt-1">
              Try clearing your search or adding a custom item below.
            </p>
          </div>
        ) : (
        <div
          className={`grid gap-2 ${
            expandedGrid
              ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
              : 'grid-cols-2 xs:grid-cols-3 sm:grid-cols-2 xl:grid-cols-3 max-h-[240px] overflow-y-auto pr-1 scrollbar-thin'
          }`}
        >
          {filteredItems.map((item) => {
            const displayName = t.items[item.name] || item.name;
            const isEditingThis = editingItemName === item.name;

            if (isEditingThis) {
              return (
                <div
                  key={item.name}
                  className="p-2.5 rounded-[12px] border border-[#FF9500] bg-[#FF9500]/10 text-left flex flex-col justify-between min-h-[76px]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="text-base">{item.icon}</span>
                    <span className="text-[12px] font-semibold text-[#1C1C1E] dark:text-white truncate">{displayName}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-[13px] font-medium text-[#6B7280] dark:text-[#8E8E93] font-mono">{currency.symbol}</span>
                    <input
                      type="number"
                      value={editPriceValue}
                      onChange={(e) => setEditPriceValue(e.target.value)}
                      onFocus={(e) => e.target.select()}
                      inputMode="decimal"
                      className="w-16 px-1.5 py-0.5 text-[13px] font-mono font-semibold bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[6px] focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#1C1C1E] dark:text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      placeholder="0.00"
                      step="any"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const newPrice = parseFloat(editPriceValue);
                          if (!isNaN(newPrice) && newPrice >= 0) {
                            handleSavePrice(item.name, newPrice);
                          }
                        } else if (e.key === 'Escape') {
                          setEditingItemName(null);
                        }
                      }}
                    />
                    <div className="flex items-center gap-1 ml-auto">
                      <button
                        type="button"
                        onClick={() => {
                          const newPrice = parseFloat(editPriceValue);
                          if (!isNaN(newPrice) && newPrice >= 0) {
                            handleSavePrice(item.name, newPrice);
                          }
                        }}
                        className="w-6 h-6 bg-[#34C759] hover:bg-[#2EB350] text-white rounded-[6px] cursor-pointer flex items-center justify-center"
                        title="Save price"
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={2} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingItemName(null)}
                        className="w-6 h-6 bg-[#E5E5EA] dark:bg-[#3A3A3C] text-[#3C3C43] dark:text-white rounded-[6px] cursor-pointer flex items-center justify-center"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            const longPressHandlers = bindLongPress(
              () => {
                if (!isEditMode) {
                  setToastMessage({
                    text: t.presetActive === 'প্রিসেট'
                      ? 'আইটেম মুছে ফেলার জন্য দয়া করে "Edit Prices" মোডে প্রবেশ করুন।'
                      : t.presetActive === 'प्रीसेट'
                      ? 'आइटम को हटाने के लिए कृपया "Edit Prices" मोड में प्रवेश करें।'
                      : 'Please enter "Edit Prices" mode to delete items.',
                  });
                  setTimeout(() => setToastMessage(null), 3000);
                  return;
                }
                setItemToRemove(item);
              },
              () => {
                if (isEditMode) {
                  setEditingItemName(item.name);
                  setEditPriceValue(item.pricePerKg.toString());
                } else {
                  onSelectPrice(item.pricePerKg, item.name);
                }
              }
            );

            const isItemSelected = !!activePresetName && activePresetName === item.name;

            return (
              <div
                key={item.name}
                {...longPressHandlers}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isEditMode) {
                      setEditingItemName(item.name);
                      setEditPriceValue(item.pricePerKg.toString());
                    } else {
                      onSelectPrice(item.pricePerKg, item.name);
                    }
                  }
                }}
                role="button"
                tabIndex={0}
                className={`group p-2.5 rounded-[12px] border transition-colors text-left flex flex-col justify-between min-h-[76px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] select-none ${
                  isItemSelected
                    ? 'border-[#007AFF] dark:border-[#0A84FF] bg-[#007AFF]/10 dark:bg-[#0A84FF]/18 ring-1 ring-[#007AFF]/35'
                    : isEditMode
                    ? 'border-[#FF9500]/45 bg-[#FF9500]/8 hover:bg-[#FF9500]/14'
                    : 'border-[#E5E5EA] dark:border-[#38383A] bg-[#F2F2F7]/65 dark:bg-[#2C2C2E]/65 hover:bg-white dark:hover:bg-[#2C2C2E]'
                }`}
              >
                <div className="flex items-center gap-1.5 w-full min-w-0">
                  <span className="text-base shrink-0">{item.icon}</span>
                  <span className="text-[13px] sm:text-[14px] font-medium text-[#1C1C1E] dark:text-white truncate flex-1">
                    {displayName}
                  </span>
                  {isEditMode && (
                    <Pencil className="w-3 h-3 text-[#FF9500] shrink-0" strokeWidth={2} />
                  )}
                </div>
                <div className="text-right w-full mt-1">
                  <span className="text-[14px] font-mono font-semibold text-[#1C1C1E] dark:text-white tabular-nums">
                    {currency.symbol}
                    {item.pricePerKg.toFixed(2)}
                  </span>
                  <span className="text-[11px] text-[#6B7280] dark:text-[#8E8E93] block">
                    {t.perKgUnit}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        )}

        {/* Add Custom Item Section */}
        <div className="mt-3.5">
          {!showAddForm ? (
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="w-full min-h-[42px] py-2.5 px-4 text-[14px] font-medium rounded-[12px] border border-dashed border-[#C7C7CC] dark:border-[#48484A] text-[#007AFF] dark:text-[#0A84FF] hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
              <span>{t.addCustomItemHeading}</span>
            </button>
          ) : (
            <form onSubmit={handleAddItem} className="space-y-3 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] p-4 rounded-[14px]">
              <div className="flex items-center justify-between">
                <h4 className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em]">
                  {t.addCustomItemHeading}
                </h4>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-[13px] font-medium text-[#007AFF] dark:text-[#0A84FF] hover:opacity-80 transition-opacity cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
              </div>

              {/* Item Name */}
              <div>
                <label className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-1">
                  {t.itemNameLabel}
                </label>
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => handleNewItemNameChange(e.target.value)}
                  placeholder="e.g. Garlic, Green Chiles"
                  required
                  className="w-full px-3.5 py-2 text-[14px] rounded-[10px] border border-[#E5E5EA] dark:border-[#38383A] bg-white dark:bg-[#1C1C1E] focus:outline-none focus:ring-2 focus:ring-[#007AFF] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93]"
                />
              </div>

              {/* Price & Category Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-1">
                    {t.pricePerKgShort} ({currency.symbol})
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    onFocus={(e) => e.target.select()}
                    inputMode="decimal"
                    placeholder="0.00"
                    required
                    className="w-full px-3.5 py-2 text-[14px] rounded-[10px] border border-[#E5E5EA] dark:border-[#38383A] bg-white dark:bg-[#1C1C1E] focus:outline-none focus:ring-2 focus:ring-[#007AFF] text-[#1C1C1E] dark:text-white font-mono placeholder-[#8E8E93]"
                  />
                </div>

                <div>
                  <label className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-1">
                    {t.categoryLabel}
                  </label>
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value)}
                    className="w-full px-3 py-2 text-[14px] rounded-[10px] border border-[#E5E5EA] dark:border-[#38383A] bg-white dark:bg-[#1C1C1E] focus:outline-none focus:ring-2 focus:ring-[#007AFF] text-[#1C1C1E] dark:text-white cursor-pointer"
                  >
                    {categories.filter((cat) => cat !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {t.categories[cat as keyof typeof t.categories] || cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Icon / Emoji Selection */}
              <div className="space-y-2 border border-[#E5E5EA] dark:border-[#38383A] p-3 rounded-[12px] bg-white dark:bg-[#1C1C1E]">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block">
                    {t.selectIconLabel}
                  </label>
                  {newItemName && selectedIcon === getIconForName(newItemName) && (
                    <span className="text-[11px] text-[#34C759] font-medium">
                      {t.presetActive === 'প্রিসেট' ? 'স্বয়ংক্রিয় প্রস্তাবিত' : t.presetActive === 'प्रीसेट' ? 'स्वचालित सुझाव' : 'Auto Suggested'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 bg-[#F2F2F7] dark:bg-[#2C2C2E] p-2.5 rounded-[10px] border border-[#E5E5EA] dark:border-[#38383A]">
                  <div className="w-11 h-11 rounded-[10px] bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#38383A] flex items-center justify-center text-2xl shrink-0">
                    {selectedIcon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-medium text-[#6B7280] dark:text-[#8E8E93] uppercase tracking-[0.04em] block mb-0.5">
                      {t.presetActive === 'প্রিসেট' ? 'কাস্টম ইমোজি' : t.presetActive === 'प्रीसेट' ? 'कस्टम इमोजी' : 'Custom Emoji'}
                    </span>
                    <input
                      type="text"
                      maxLength={4}
                      value={selectedIcon === '📦' ? '' : selectedIcon}
                      onChange={(e) => {
                        const val = e.target.value.trim();
                        if (val) {
                          setSelectedIcon(val);
                        } else {
                          setSelectedIcon('📦');
                        }
                      }}
                      placeholder="e.g. 🥝, 🥥, 🥗"
                      className="w-full px-2.5 py-1 text-[13px] rounded-[8px] border border-[#E5E5EA] dark:border-[#38383A] bg-white dark:bg-[#1C1C1E] focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93]"
                    />
                  </div>
                </div>

                {/* Tabbed Emoji Library */}
                <div className="flex border-b border-[#E5E5EA] dark:border-[#38383A] overflow-x-auto scrollbar-none gap-1">
                  {CATEGORIZED_EMOJIS.map((catObj, idx) => {
                    const tabLabel = t.presetActive === 'প্রিসেট'
                      ? catObj.categoryBn
                      : t.presetActive === 'प्रीसेट'
                      ? catObj.categoryHi
                      : catObj.category;
                    return (
                      <button
                        key={catObj.category}
                        type="button"
                        onClick={() => setSelectedEmojiTab(idx)}
                        className={`py-1.5 px-2.5 text-[11px] font-semibold transition-colors border-b-2 whitespace-nowrap cursor-pointer ${
                          selectedEmojiTab === idx
                            ? 'border-[#007AFF] text-[#007AFF] dark:text-[#0A84FF]'
                            : 'border-transparent text-[#6B7280] dark:text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white'
                        }`}
                      >
                        {tabLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-8 gap-1 p-1 max-h-[108px] overflow-y-auto">
                  {CATEGORIZED_EMOJIS[selectedEmojiTab].emojis.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setSelectedIcon(emoji)}
                      className={`w-7 h-7 flex items-center justify-center rounded-[7px] text-sm hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer ${
                        selectedIcon === emoji ? 'bg-[#007AFF]/15 ring-1 ring-[#007AFF]' : ''
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[42px] ios-btn-primary text-white font-semibold text-[14px] py-2 rounded-[10px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-[18px] h-[18px] text-white" strokeWidth={2} />
                <span>{t.addBtn} {t.presetActive === 'প্রিসেট' ? 'আইটেম' : t.presetActive === 'प्रीसेट' ? 'आइटम' : 'Item'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Toast notification inside card */}
        {toastMessage && (
          <div className={`mt-3 p-3 rounded-[12px] text-[13px] font-medium text-center border ${
            toastMessage.isError
              ? 'bg-[#FF3B30]/10 text-[#FF3B30] border-[#FF3B30]/25'
              : 'bg-[#34C759]/10 text-[#34C759] border-[#34C759]/25'
          }`}>
            {toastMessage.text}
          </div>
        )}
      </div>

      {/* Remove Category Confirmation Modal */}
      {categoryToRemove && (
        <div className="fixed inset-0 bg-black/45 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] max-w-sm w-full p-6 shadow-2xl border border-[#E5E5EA] dark:border-[#38383A]">
            <h4 className="ios-section-title text-[17px] text-[#1C1C1E] dark:text-white mb-2">
              {t.presetActive === 'প্রিসেট' ? 'শ্রেণীটি মুছে ফেলতে চান?' : t.presetActive === 'प्रीसेट' ? 'श्रेणी हटाना चाहते हैं?' : 'Remove Category?'}
            </h4>
            <p className="text-[14px] text-[#6B7280] dark:text-[#8E8E93] mb-5 leading-[1.45]">
              {t.presetActive === 'প্রিসেট'
                ? `আপনি কি নিশ্চিত যে "${categoryToRemove}" শ্রেণীটি মুছে ফেলতে চান? এটি এর অন্তর্ভুক্ত সকল আইটেমও মুছে ফেলবে।`
                : t.presetActive === 'प्रीसेट'
                ? `क्या आप निश्चित रूप से "${categoryToRemove}" श्रेणी को हटाना चाहते हैं? यह इसके सभी आइटम भी हटा देगा।`
                : `Are you sure you want to delete the custom category "${categoryToRemove}"? This will also remove all items within this category.`}
            </p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setCategoryToRemove(null)}
                className="min-h-[40px] px-4 py-2 text-[14px] font-medium text-[#007AFF] dark:text-[#0A84FF] hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] rounded-[10px] transition-colors cursor-pointer"
              >
                {t.presetActive === 'প্রিসেট' ? 'বাতিল' : t.presetActive === 'प्रीसेट' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDeleteCategory(categoryToRemove);
                  setCategoryToRemove(null);
                }}
                className="min-h-[40px] px-4 py-2 text-[14px] font-semibold text-white bg-[#FF3B30] hover:bg-[#E0352B] rounded-[10px] transition-colors cursor-pointer"
              >
                {t.presetActive === 'প্রিসেট' ? 'মুছে ফেলুন' : t.presetActive === 'प्रीसेट' ? 'हटाएं' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Item Confirmation Modal */}
      {itemToRemove && (
        <div className="fixed inset-0 bg-black/45 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] max-w-sm w-full p-6 shadow-2xl border border-[#E5E5EA] dark:border-[#38383A]">
            <h4 className="ios-section-title text-[17px] text-[#1C1C1E] dark:text-white mb-2">
              {t.presetActive === 'প্রিসেট' ? 'আইটেমটি মুছে ফেলতে চান?' : t.presetActive === 'प्रीसेट' ? 'आइटम हटाना चाहते हैं?' : 'Remove Item?'}
            </h4>
            <p className="text-[14px] text-[#6B7280] dark:text-[#8E8E93] mb-5 leading-[1.45]">
              {t.presetActive === 'প্রিসেট'
                ? `আপনি কি নিশ্চিত যে "${itemToRemove.name}" আইটেমটি মুছে ফেলতে চান?`
                : t.presetActive === 'प्रीसेट'
                ? `क्या आप निश्चित रूप से "${itemToRemove.name}" आइटम को हटाना चाहते हैं?`
                : `Are you sure you want to remove "${itemToRemove.name}" from your presets?`}
            </p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setItemToRemove(null)}
                className="min-h-[40px] px-4 py-2 text-[14px] font-medium text-[#007AFF] dark:text-[#0A84FF] hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] rounded-[10px] transition-colors cursor-pointer"
              >
                {t.presetActive === 'প্রিসেট' ? 'বাতিল' : t.presetActive === 'प्रीसेट' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  handleRemoveItem(itemToRemove.name);
                  setItemToRemove(null);
                }}
                className="min-h-[40px] px-4 py-2 text-[14px] font-semibold text-white bg-[#FF3B30] hover:bg-[#E0352B] rounded-[10px] transition-colors cursor-pointer"
              >
                {t.presetActive === 'প্রিসেট' ? 'মুছে ফেলুন' : t.presetActive === 'प्रीसेट' ? 'हटाएं' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
