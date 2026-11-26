'use client';

import React, { useState } from 'react';
import {
  X,
  MessageCircle,
  Send,
  CreditCard,
  Copy,
  Check,
  Sparkles,
  PhoneCall,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import type { PlanDetails, SubscriptionCtaConfig } from '@/types';

export type { PlanDetails };

interface SubscriptionOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPlan: PlanDetails | null;
  onSelectPlan?: (plan: PlanDetails) => void;
  allPlans?: PlanDetails[];
  ctaConfig?: SubscriptionCtaConfig;
}

export const SubscriptionOrderModal: React.FC<SubscriptionOrderModalProps> = ({
  isOpen,
  onClose,
  selectedPlan,
  onSelectPlan,
  allPlans,
  ctaConfig: ctaProp,
}) => {
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const reduxCtaConfig = useAppSelector((state) => state.plan.ctaConfig);
  const cta = ctaProp || reduxCtaConfig;

  if (!isOpen || !selectedPlan) return null;

  // Contact configurations from MongoDB dynamic settings
  const whatsappNumber = cta.whatsappNumber || '+8801303502443';
  const telegramUsername = (
    selectedPlan.telegramUsername ||
    cta.telegramUsername ||
    'bbt_support'
  ).replace(/^@/, '');
  const bkashNumber = cta.bkashNumber || '01303502443';

  const whatsappMessage = encodeURIComponent(
    `Hello! I would like to buy/renew the "${selectedPlan.name}" (${selectedPlan.priceBDT} / ${selectedPlan.priceUSD}) on BBT Youtube SEO. Please provide payment details and send my access token.`
  );

  const whatsappUrl =
    selectedPlan.ctaLink ||
    selectedPlan.contactUrl ||
    cta.whatsappUrl ||
    `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${whatsappMessage}`;

  const telegramUrl =
    selectedPlan.telegramUrl ||
    cta.telegramUrl ||
    `https://t.me/${telegramUsername}`;

  const handleCopy = (text: string, type: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-[95vw] sm:w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-colors duration-250">
        {/* Glow Header Accent */}
        <div className="h-1 bg-linear-to-r from-cyan-500 via-blue-500 to-indigo-500" />

        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-50 border border-cyan-200 dark:bg-cyan-500/15 dark:border-cyan-400/40 flex items-center justify-center text-cyan-700 dark:text-cyan-400 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span>{cta.buttonText || 'গেট সাবস্ক্রিপশন টোকেন'}</span>
                <span className="text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30">
                  {cta.badgeText || 'Instant Key Delivery'}
                </span>
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
                {cta.modalDescription || 'পছন্দের পেমেন্ট মাধ্যম বেছে নিয়ে সরাসরি টোকেন বুঝে নিন'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center p-2 rounded-lg text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto">
          {/* Plan Selector / Switcher */}
          {allPlans && allPlans.length > 1 && onSelectPlan && (
            <div className="flex overflow-x-auto no-scrollbar flex-nowrap sm:flex-wrap rounded-xl bg-slate-100 dark:bg-slate-950/80 p-1 border border-slate-200 dark:border-slate-800 gap-1 pb-1">
              {allPlans.map((p) => {
                const isActive = p.id === selectedPlan.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectPlan(p)}
                    className={`shrink-0 sm:flex-1 whitespace-nowrap min-h-[36px] py-2 px-3 sm:px-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      isActive
                        ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950 shadow-md font-bold'
                        : 'text-slate-700 hover:text-slate-950 hover:bg-slate-200 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-900/60'
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          )}

          {/* Selected Plan Summary Banner */}
          <div className="p-4 rounded-xl bg-linear-to-r from-cyan-50 via-blue-50 to-indigo-50 dark:from-cyan-950/40 dark:via-blue-950/30 dark:to-indigo-950/40 border border-cyan-200 dark:border-cyan-500/30 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">{selectedPlan.name}</span>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-400/30">
                  {selectedPlan.badge}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                <span>মেয়াদ: {selectedPlan.period}</span>
              </p>
            </div>
            <div className="text-right">
              <div className="text-xl font-extrabold text-cyan-700 dark:text-cyan-400 tracking-tight">
                {selectedPlan.priceBDT}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">বা {selectedPlan.priceUSD}</div>
            </div>
          </div>

          {/* Dynamic Instructions Notice if present */}
          {cta.paymentInstructions && (
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-900 dark:text-cyan-200 leading-relaxed">
              {cta.paymentInstructions}
            </div>
          )}

          {/* Quick Channels */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>ধাপ ১: সরাসরি যোগাযোগ করুন (Fastest Option)</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* WhatsApp Button */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">WhatsApp এ অর্ডার করুন</div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono">
                      {whatsappNumber}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2 py-1 rounded bg-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                  ইনস্ট্যান্ট চ্যাট ↗
                </span>
              </a>

              {/* Telegram Button */}
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 hover:bg-sky-100 dark:hover:bg-sky-900/40 border border-sky-200 dark:border-sky-500/30 text-sky-800 dark:text-sky-200 transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-600 dark:text-sky-400 group-hover:scale-105 transition-transform">
                    <Send className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">Telegram এ যোগাযোগ</div>
                    <div className="text-[11px] text-sky-700 dark:text-sky-400 font-mono">@{telegramUsername}</div>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2 py-1 rounded bg-sky-500/20 text-sky-800 dark:text-sky-300">
                  চ্যাট করুন ↗
                </span>
              </a>
            </div>
          </div>

          {/* Bangladesh Mobile Banking Payment Details */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-pink-500 dark:text-pink-400" />
                <span>বিকাশ / নগদ (Personal Send Money)</span>
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-400">বাংলাদেশ ক্রিয়েটর</span>
            </div>

            <div className="flex items-center justify-between bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-lg px-3.5 py-2.5">
              <div className="font-mono text-sm text-cyan-700 dark:text-cyan-300 font-bold tracking-wider">
                {bkashNumber}
              </div>
              <button
                type="button"
                onClick={() => handleCopy(bkashNumber, 'bkash')}
                className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
              >
                {copiedType === 'bkash' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                    <span className="text-emerald-600 dark:text-emerald-400">কপি হয়েছে!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>কপি নাম্বার</span>
                  </>
                )}
              </button>
            </div>

            <ol className="text-xs text-slate-600 dark:text-slate-400 space-y-1 list-decimal list-inside leading-relaxed">
              <li>
                উপরের নাম্বারে <strong className="text-slate-900 dark:text-slate-200">{selectedPlan.priceBDT}</strong> টাকা
                সেন্ড মানি করুন।
              </li>
              <li>রেফারেন্সে আপনার নাম বা ইমেইল লিখুন।</li>
              <li>
                পেমেন্টের TrxID এবং স্ক্রিনশট হোয়াটসঅ্যাপ বা টেলিগ্রামে পাঠান।
              </li>
              <li>৫ মিনিটের মধ্যে আপনার ব্যক্তিগত সিক্রেট অ্যাক্সেস টোকেন প্রদান করা হবে।</li>
            </ol>
          </div>

          {/* International Note */}
          <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-2 bg-slate-100 dark:bg-slate-900/40 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
            <ShieldCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
            <span>
              International Creator? We also accept PayPal, Binance USDT, and Cards. Contact us via
              WhatsApp or Telegram (@{telegramUsername}).
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-4 sm:px-6 py-3 sm:py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 transition-colors cursor-pointer border border-slate-200 dark:border-slate-700 flex items-center justify-center"
          >
            বন্ধ করুন (Close)
          </button>
        </div>
      </div>
    </div>
  );
};
