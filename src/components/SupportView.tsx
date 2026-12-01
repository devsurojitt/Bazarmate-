import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Phone,
  MessageCircle,
  Mail,
  Clock,
  Send,
  CheckCircle2,
  Globe,
} from 'lucide-react';
import { LanguageCode } from '../translations';
import IosIconBadge from './IosIconBadge';

interface SupportViewProps {
  language: LanguageCode;
  onBack: () => void;
  backLabel?: string;
}

export default function SupportView({
  language,
  onBack,
  backLabel = 'Settings',
}: SupportViewProps) {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('general');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isBn = language === 'bn';
  const isHi = language === 'hi';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim() || !message.trim()) {
      setFormError(
        isBn
          ? 'দয়া করে আপনার নাম এবং বার্তা লিখুন।'
          : isHi
          ? 'कृपया अपना नाम और संदेश दर्ज करें।'
          : 'Please enter both your name and message before sending.'
      );
      return;
    }
    setSubmitted(true);
    setName('');
    setMessage('');
  };

  return (
    <div className="max-w-2xl mx-auto w-full flex-1 flex flex-col gap-5 py-2">
      {/* iOS Back Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] -ml-2 px-2 flex items-center gap-1 text-[16px] font-medium text-[#007AFF] dark:text-[#0A84FF] hover:opacity-80 transition-opacity cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={2.2} />
          <span>{backLabel}</span>
        </button>
      </div>

      {/* Large Page Heading */}
      <div>
        <h2 className="ios-heading-large text-[28px] sm:text-[30px] text-[#000000] dark:text-white">
          {isBn ? 'সাপোর্টে যোগাযোগ করুন' : isHi ? 'सपोर्ट से संपर्क करें' : 'Contact Support'}
        </h2>
        <p className="text-[14px] sm:text-[15px] text-[#6B7280] dark:text-[#8E8E93] mt-1 leading-[1.45]">
          {isBn
            ? 'প্রশ্ন, পরামর্শ বা বাগ রিপোর্টের জন্য সরাসরি যোগাযোগ করুন।'
            : isHi
            ? 'सवाल, सुझाव या सहायता के लिए हमारी टीम से संपर्क करें।'
            : 'Reach out directly for help with calculations, receipts, or feature requests.'}
        </p>
      </div>

      {/* Grouped Direct Channels Card */}
      <div>
        <span className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] px-1 mb-2 block">
          {isBn ? 'যোগাযোগের মাধ্যম' : isHi ? 'संपर्क चैनल' : 'Direct Channels'}
        </span>
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] divide-y divide-[#E5E5EA] dark:divide-[#38383A] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <a
            href="mailto:surojitdas8125@gmail.com?subject=BazarMate%20Support"
            className="min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={Mail} color="indigo" size="sm" />
              <div className="min-w-0">
                <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white block truncate">
                  Email Support
                </span>
                <span className="text-[13px] text-[#6B7280] dark:text-[#8E8E93] block truncate">
                  surojitdas8125@gmail.com
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
          </a>

          <a
            href="https://dev-surojit.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F2F2F7] dark:hover:bg-[#2C2C2E] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={Globe} color="blue" size="sm" />
              <div className="min-w-0">
                <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white block truncate">
                  Developer Portal
                </span>
                <span className="text-[13px] text-[#6B7280] dark:text-[#8E8E93] block truncate">
                  dev-surojit.vercel.app
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#C7C7CC] dark:text-[#48484A] shrink-0" strokeWidth={2} />
          </a>

          <div className="min-h-[56px] px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={MessageCircle} color="green" size="sm" />
              <div className="min-w-0">
                <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white block truncate">
                  Feedback &amp; Feature Requests
                </span>
                <span className="text-[13px] text-[#6B7280] dark:text-[#8E8E93] block truncate">
                  Direct developer review via form below
                </span>
              </div>
            </div>
            <span className="text-[13px] font-medium text-[#34C759] shrink-0">Active</span>
          </div>

          <div className="min-h-[56px] px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <IosIconBadge icon={Clock} color="orange" size="sm" />
              <div className="min-w-0">
                <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white block truncate">
                  Support Hours
                </span>
                <span className="text-[13px] text-[#6B7280] dark:text-[#8E8E93] block truncate">
                  Mon – Sat · 9:00 AM – 8:00 PM IST
                </span>
              </div>
            </div>
            <span className="text-[13px] text-[#6B7280] dark:text-[#8E8E93] shrink-0 tabular-nums">
              ~24h reply
            </span>
          </div>
        </div>
      </div>

      {/* Send Message Grouped Card */}
      <div>
        <span className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] px-1 mb-2 block">
          {isBn ? 'সরাসরি বার্তা পাঠান' : isHi ? 'संदेश भेजें' : 'Send a Message'}
        </span>
        <div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] border border-[#E5E5EA] dark:border-[#38383A] p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {submitted ? (
            <div className="py-6 text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-[14px] bg-[#34C759] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-white" strokeWidth={2} />
              </div>
              <div>
                <h3 className="ios-section-title text-[17px] text-[#1C1C1E] dark:text-white">
                  {isBn ? 'বার্তা পাঠানো হয়েছে' : isHi ? 'संदेश भेजा गया' : 'Message Received'}
                </h3>
                <p className="text-[14px] text-[#6B7280] dark:text-[#8E8E93] mt-1 leading-[1.45] max-w-sm">
                  {isBn
                    ? 'আপনার মতামতের জন্য ধন্যবাদ। খুব শীঘ্রই উত্তর দেওয়া হবে।'
                    : isHi
                    ? 'आपके संदेश के लिए धन्यवाद। हम शीघ्र ही उत्तर देंगे।'
                    : 'Thank you for reaching out. Your feedback has been recorded for review.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="min-h-[42px] px-5 py-2 rounded-[10px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#007AFF] dark:text-[#0A84FF] font-semibold text-[14px] cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-[#E5E5EA] dark:border-[#38383A]">
                <IosIconBadge icon={Phone} color="blue" size="sm" />
                <h3 className="ios-section-title text-[16px] text-[#1C1C1E] dark:text-white">
                  {isBn ? 'সাপোর্ট ফর্ম' : isHi ? 'सपोर्ट फ़ॉर्म' : 'Support Request'}
                </h3>
              </div>

              {formError && (
                <div className="p-3 rounded-[10px] bg-[#FF3B30]/10 border border-[#FF3B30]/25 text-[13px] font-medium text-[#FF3B30]">
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="support-name-input"
                  className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] block mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="support-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full min-h-[44px] px-3.5 py-2 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[15px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="support-topic-select"
                  className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] block mb-1.5"
                >
                  Topic
                </label>
                <select
                  id="support-topic-select"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[15px] text-[#1C1C1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF] cursor-pointer"
                >
                  <option value="general">General Question</option>
                  <option value="bug">Report a Calculation or Display Issue</option>
                  <option value="feature">Suggest a New Feature</option>
                  <option value="receipt">Receipt &amp; Print Formatting</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="support-message-input"
                  className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#6B7280] dark:text-[#8E8E93] block mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="support-message-input"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe how we can help..."
                  className="w-full px-3.5 py-2.5 bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-[#E5E5EA] dark:border-[#38383A] rounded-[10px] text-[15px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF] resize-none leading-[1.45]"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] py-3 px-6 rounded-[12px] ios-btn-primary text-white font-semibold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-[18px] h-[18px] text-white" strokeWidth={2} />
                <span>Send Message</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
