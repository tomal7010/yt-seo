'use client';

import React, { useEffect } from 'react';
import {
  Check,
  Sparkles,
  Zap,
  Crown,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  MessageCircle,
  Send,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchSubscriptionPlans } from '@/store/slices/planSlice';
import type { PlanDetails } from '@/types';

export const SUBSCRIPTION_PLANS: PlanDetails[] = [
  {
    id: '7-days-trial',
    name: '7 Days Trial',
    badge: 'Quick Starter',
    priceBDT: '৳35',
    priceUSD: '$0.35',
    period: '7 Days Access',
    days: 7,
    order: 1,
    popular: false,
    active: true,
    contactUrl: 'https://wa.me/8801700000000?text=Hello!%20I%20want%20to%20subscribe%20to%207%20Days%20Trial',
    ctaLink: 'https://wa.me/8801700000000?text=Hello!%20I%20want%20to%20subscribe%20to%207%20Days%20Trial',
    telegramUrl: 'https://t.me/bbt_support',
    telegramUsername: 'bbt_support',
    buttonText: 'Get Subscription / Renew Now',
    features: [
      'সম্পূর্ণ VPH ও Outlier ভাইরাল রাডার',
      'বাংলা ও গ্লোবাল ট্রেন্ডিং ভিডিও সার্চ',
      'চ্যানেল গড় ভিউ ও ব্রেকআউট অ্যানালিটিক্স',
      'ট্যাগ, কিওয়ার্ড ও মেটাডাটা এক্সট্রাক্টর',
      'স্ট্যান্ডার্ড ২৪/৭ ড্যাশবোর্ড ওয়েব অ্যাক্সেস',
    ],
  },
  {
    id: '15-days-starter',
    name: '15 Days Starter',
    badge: '⭐ Most Popular',
    priceBDT: '৳70',
    priceUSD: '$0.70',
    period: '15 Days Access',
    days: 15,
    order: 2,
    popular: true,
    active: true,
    contactUrl: 'https://wa.me/8801700000000?text=Hello!%20I%20want%20to%20subscribe%20to%2015%20Days%20Starter',
    ctaLink: 'https://wa.me/8801700000000?text=Hello!%20I%20want%20to%20subscribe%20to%2015%20Days%20Starter',
    telegramUrl: 'https://t.me/bbt_support',
    telegramUsername: 'bbt_support',
    buttonText: 'Get Subscription / Renew Now',
    features: [
      '৭ দিনের ট্রায়াল প্ল্যানের সব সুবিধা',
      'High-Velocity VPH ব্রেকআউট অ্যালার্ট',
      'আনলিমিটেড সেভড আইডিয়া ও বুকমার্কস',
      'সুপারফাস্ট সার্ভারলেস ভেরিফিকেশন লেন',
      'অগ্রাধিকার ভিত্তিক ক্রিয়েটর সাপোর্ট',
    ],
  },
  {
    id: '30-days-monthly-pro',
    name: '30 Days Monthly Pro',
    badge: '👑 VIP Best Value',
    priceBDT: '৳120',
    priceUSD: '$1.20',
    period: '30 Days Access',
    days: 30,
    order: 3,
    popular: false,
    active: true,
    contactUrl: 'https://wa.me/8801700000000?text=Hello!%20I%20want%20to%20subscribe%20to%2030%20Days%20Monthly%20Pro',
    ctaLink: 'https://wa.me/8801700000000?text=Hello!%20I%20want%20to%20subscribe%20to%2030%20Days%20Monthly%20Pro',
    telegramUrl: 'https://t.me/bbt_support',
    telegramUsername: 'bbt_support',
    buttonText: 'Get Subscription / Renew Now',
    features: [
      'Starter প্ল্যানের সকল প্রিমিয়াম ফিচার',
      '৩০ দিন নিরবচ্ছিন্ন আনলিমিটেড অ্যাক্সেস',
      '১-অন-১ ইউটিউব এসইও ও ট্যাগিং স্ট্র্যাটেজি পরামর্শ',
      'ভবিষ্যতের সকল এআই টুলের আগাম বেটা অ্যাক্সেস',
      'ডিরেক্ট হোয়াটসঅ্যাপ ভিআইপি প্রায়োরিটি সাপোর্ট',
    ],
  },
];

interface SubscriptionPlansProps {
  onSelectPlan: (plan: PlanDetails) => void;
  className?: string;
  isCompact?: boolean;
}

export const SubscriptionPlans: React.FC<SubscriptionPlansProps> = ({
  onSelectPlan,
  className = '',
  isCompact = false,
}) => {
  const dispatch = useAppDispatch();
  const { plans, ctaConfig, loading, error } = useAppSelector((state) => state.plan);

  useEffect(() => {
    if (plans.length === 0) {
      dispatch(fetchSubscriptionPlans());
    }
  }, [dispatch, plans.length]);

  const displayPlans = plans.length > 0 ? plans : SUBSCRIPTION_PLANS;
  const isInitialLoading = loading && plans.length === 0;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Plans Section Header */}
      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-600 dark:text-cyan-400 text-xs font-semibold tracking-wide uppercase">
          <Zap className="w-3.5 h-3.5" />
          <span>{ctaConfig.badgeText || 'Subscription Plans & Pricing'}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          সাবস্ক্রিপশন প্ল্যানসমূহ বেছে নিন
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
          আপনার ইউটিউব চ্যানেলের ভিউ ও ভাইরাল ভিডিও দ্রুত আবিষ্কার করতে সেরা প্ল্যানটি সিলেক্ট করুন।
        </p>
      </div>

      {/* Error Banner with Retry */}
      {error && plans.length === 0 && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between gap-3 text-xs text-amber-700 dark:text-amber-300">
          <span>প্ল্যান লোড করতে সমস্যা হয়েছে ({error}), ডিফল্ট প্ল্যান দেখানো হচ্ছে।</span>
          <button
            type="button"
            onClick={() => dispatch(fetchSubscriptionPlans())}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-800 dark:text-amber-200 font-bold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>পুনরায় লোড করুন</span>
          </button>
        </div>
      )}

      {/* Cards Grid: Loading Skeleton vs Dynamic Plans */}
      {isInitialLoading ? (
        <div
          className={`grid gap-4 sm:gap-5 ${
            isCompact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
          }`}
        >
          {[1, 2, 3].map((skeletonIdx) => (
            <div
              key={skeletonIdx}
              className="rounded-2xl p-5 sm:p-6 bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 animate-pulse flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <div className="h-5 w-28 bg-slate-200 dark:bg-slate-800 rounded-md" />
                    <div className="h-3 w-16 bg-slate-200 dark:bg-slate-800 rounded-md" />
                  </div>
                  <div className="h-5 w-20 bg-slate-200 dark:bg-slate-800 rounded-full" />
                </div>
                <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/60 space-y-2">
                  <div className="h-7 w-24 bg-slate-200 dark:bg-slate-700 rounded-md" />
                  <div className="h-3 w-32 bg-slate-200 dark:bg-slate-700 rounded-md" />
                </div>
                <div className="space-y-2.5 pt-2">
                  {[1, 2, 3, 4, 5].map((itemIdx) => (
                    <div key={itemIdx} className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
                      <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-md w-full" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="h-11 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            </div>
          ))}
        </div>
      ) : (
        <div
          className={`grid gap-4 sm:gap-5 ${
            isCompact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
          }`}
        >
          {displayPlans.map((plan) => {
            const isMonthly = Boolean(plan.popular);
            const isYearly =
              Boolean(plan.badge?.toLowerCase().includes('vip')) ||
              Boolean(plan.name?.toLowerCase().includes('vip')) ||
              (typeof plan.days === 'number' && plan.days >= 30) ||
              plan.id.includes('30') ||
              plan.id === 'vip';

            const planTelegramUsername = (
              plan.telegramUsername ||
              ctaConfig.telegramUsername ||
              'bbt_support'
            ).replace(/^@/, '');

            const planTelegramUrl =
              plan.telegramUrl ||
              ctaConfig.telegramUrl ||
              `https://t.me/${planTelegramUsername}`;

            const whatsappNumber = ctaConfig.whatsappNumber || '+8801700000000';
            const cleanWhatsapp = whatsappNumber.replace(/[^0-9]/g, '');
            const whatsappMsg = encodeURIComponent(
              `Hello! I want to subscribe to ${plan.name} (${plan.priceBDT} / ${plan.priceUSD}) on BBT Youtube SEO. Please send details.`
            );
            const planWhatsappUrl =
              plan.ctaLink ||
              plan.contactUrl ||
              ctaConfig.whatsappUrl ||
              `https://wa.me/${cleanWhatsapp}?text=${whatsappMsg}`;

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl flex flex-col justify-between transition-all duration-300 ${
                  isMonthly
                    ? 'bg-linear-to-b from-cyan-50/90 via-white to-cyan-50/90 dark:from-slate-900/95 dark:via-cyan-950/20 dark:to-slate-900/95 border-2 border-cyan-500/60 shadow-xl shadow-cyan-500/10 dark:shadow-cyan-500/15 sm:-translate-y-1.5'
                    : isYearly
                    ? 'bg-linear-to-b from-amber-50/90 via-white to-amber-50/90 dark:from-slate-900/90 dark:via-amber-950/15 dark:to-slate-900/90 border border-amber-400 dark:border-amber-500/40 shadow-lg shadow-amber-500/10'
                    : 'bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-md hover:border-slate-300 dark:hover:border-slate-700'
                } p-5 sm:p-6 backdrop-blur-xl group`}
              >
                {/* Badge */}
                {plan.popular ? (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-linear-to-r from-cyan-500 to-blue-500 text-slate-950 font-extrabold text-[11px] shadow-md uppercase tracking-wider">
                    ⭐ Most Popular
                  </div>
                ) : isYearly ? (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-linear-to-r from-amber-500 to-yellow-500 text-slate-950 font-extrabold text-[11px] shadow-md uppercase tracking-wider">
                    👑 VIP Best Value
                  </div>
                ) : null}

                {/* Plan Header */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        {isYearly && <Crown className="w-4 h-4 text-amber-500 dark:text-amber-400" />}
                        {isMonthly && <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />}
                        {!isMonthly && !isYearly && <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                        <span>{plan.name}</span>
                      </h3>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{plan.period}</p>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        isMonthly
                          ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-400/40'
                          : isYearly
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/40'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/40'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>

                  {/* Price Display */}
                  <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                        {plan.priceBDT}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">/ {plan.period}</span>
                    </div>
                    {plan.priceUSD && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        বা {plan.priceUSD} (International)
                      </div>
                    )}
                  </div>

                  {/* Features List */}
                  <ul className="space-y-2.5 pt-2">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 leading-snug">
                        <div
                          className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${
                            isMonthly
                              ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-400'
                              : isYearly
                              ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                              : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          <Check className="w-2.5 h-2.5 stroke-3" />
                        </div>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Buttons: Main Modal Trigger + Quick WhatsApp / Telegram */}
                <div className="pt-6 space-y-2">
                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan)}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-98 ${
                      isMonthly
                        ? 'bg-linear-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 shadow-lg shadow-cyan-500/25 border border-cyan-400/40'
                        : isYearly
                        ? 'bg-linear-to-r from-amber-500 via-yellow-500 to-amber-600 hover:brightness-110 text-slate-950 shadow-lg shadow-amber-500/25 border border-amber-300/40'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span>{plan.buttonText || ctaConfig.cardButtonText || 'Get Subscription / Renew Now'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Trust Badges & Global Support Channels 
      <div className="pt-2 flex flex-col items-center gap-2.5">
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{ctaConfig.subText || ctaConfig.badgeText || 'ইন্সট্যান্ট অ্যাক্সেস টোকেন ডেলিভারি'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span>বিকাশ, নগদ, কার্ড ও পেপাল সমর্থিত</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>কোন লুকানো বা অটো-রিনিউ চার্জ নেই</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 text-xs text-slate-600 dark:text-slate-400">
          <span>সরাসরি যোগাযোগ ও সহায়তা:</span>
          <a
            href={
              ctaConfig.whatsappUrl ||
              `https://wa.me/${(ctaConfig.whatsappNumber || '+8801700000000').replace(/[^0-9]/g, '')}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 font-semibold transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>
          <span>•</span>
          <a
            href={
              ctaConfig.telegramUrl ||
              `https://t.me/${(ctaConfig.telegramUsername || 'bbt_support').replace(/^@/, '')}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:text-sky-500 font-semibold transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Telegram (@{(ctaConfig.telegramUsername || 'bbt_support').replace(/^@/, '')})</span>
          </a>
        </div>
      </div>*/}
    </div>
  );
};
