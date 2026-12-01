import React from 'react';
import { History, Trash2, RotateCcw, BookmarkPlus } from 'lucide-react';
import { SavedReceiptSnapshot, Currency } from '../types';
import { LanguageCode } from '../translations';
import IosIconBadge from './IosIconBadge';

interface ReceiptHistoryPanelProps {
  history: SavedReceiptSnapshot[];
  canSaveCurrent: boolean;
  currentCurrency: Currency;
  language: LanguageCode;
  onSaveCurrentReceipt: () => void;
  onRestoreSnapshot: (snapshot: SavedReceiptSnapshot) => void;
  onDeleteSnapshot: (id: string) => void;
}

export default function ReceiptHistoryPanel({
  history,
  canSaveCurrent,
  language,
  onSaveCurrentReceipt,
  onRestoreSnapshot,
  onDeleteSnapshot,
}: ReceiptHistoryPanelProps) {
  const isBn = language === 'bn';
  const isHi = language === 'hi';

  const formatWeight = (grams: number) => {
    if (grams >= 1000) {
      const kg = grams / 1000;
      return `${Number.isInteger(kg) ? kg : parseFloat(kg.toFixed(2))} kg`;
    }
    return `${Math.round(grams)}g`;
  };

  return (
    <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E5E5EA] dark:border-[#38383A]">
        <div className="flex items-center gap-3 min-w-0">
          <IosIconBadge icon={History} color="indigo" size="sm" />
          <div className="min-w-0">
            <h3 className="ios-section-title text-[16px] sm:text-[17px] text-[#1C1C1E] dark:text-white truncate">
              {isBn ? 'সংরক্ষিত রসিদের ইতিহাস' : isHi ? 'सहेजी गई रसीद इतिहास' : 'Saved Receipt History'}
            </h3>
            <p className="text-[12px] text-[#6B7280] dark:text-[#8E8E93] truncate">
              {isBn
                ? 'বাজারের রসিদ সংরক্ষণ করুন এবং পরে পুনরায় লোড করুন'
                : isHi
                ? 'पिछली रसीदें सहेजें और कभी भी वापस लोड करें'
                : 'Archive completed shopping trips and restore them anytime'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={!canSaveCurrent}
          onClick={onSaveCurrentReceipt}
          className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] ios-btn-primary text-white text-[13px] font-semibold flex items-center gap-1.5 disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
        >
          <BookmarkPlus className="w-4 h-4 text-white" strokeWidth={2} />
          <span>{isBn ? 'রসিদ সংরক্ষণ করুন' : isHi ? 'रसीद सहेजें' : 'Save Current Trip'}</span>
        </button>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-8 px-4 bg-[#F2F2F7]/70 dark:bg-[#2C2C2E]/50 rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A]">
          <History className="w-8 h-8 mx-auto mb-2 text-[#C7C7CC] dark:text-[#48484A]" strokeWidth={1.75} />
          <p className="text-[15px] font-medium text-[#3C3C43] dark:text-[#EBEBF5]">
            {isBn ? 'এখনো কোনো রসিদ সংরক্ষিত নেই' : isHi ? 'अभी तक कोई रसीद सहेजी नहीं गई' : 'No saved receipt history yet'}
          </p>
          <p className="text-[13px] text-[#6B7280] dark:text-[#8E8E93] mt-1">
            {isBn
              ? 'রসিদে আইটেম যোগ করে "Save Current Trip" চাপুন।'
              : isHi
              ? 'रसीद में आइटम जोड़ने के बाद "Save Current Trip" दबाएँ।'
              : 'Add items to your receipt ledger above, then tap Save Current Trip.'}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[14px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A] overflow-hidden">
          {history.map((snap) => (
            <div
              key={snap.id}
              className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F2F2F7]/50 dark:hover:bg-[#2C2C2E]/50 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                    {snap.title}
                  </span>
                  <span className="text-[12px] text-[#6B7280] dark:text-[#8E8E93] shrink-0">
                    · {snap.createdAt}
                  </span>
                </div>
                <div className="text-[13px] text-[#6B7280] dark:text-[#8E8E93] mt-0.5 font-mono tabular-nums">
                  {snap.items.length} items · {formatWeight(snap.totalWeightGrams)} ·{' '}
                  <span className="font-semibold text-[#007AFF] dark:text-[#0A84FF]">
                    {snap.currencySymbol}{snap.grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onRestoreSnapshot(snap)}
                  className="min-h-[36px] px-3 py-1.5 rounded-[10px] bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C] text-[#007AFF] dark:text-[#0A84FF] text-[13px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>{isBn ? 'লোড করুন' : isHi ? 'लोड करें' : 'Load'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSnapshot(snap.id)}
                  aria-label={`Delete saved receipt ${snap.title}`}
                  className="min-w-[36px] min-h-[36px] rounded-[10px] text-[#8E8E93] hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
