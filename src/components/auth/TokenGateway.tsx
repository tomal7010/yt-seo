'use client';

import React, { useState, useEffect } from 'react';
import {
  Flame,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Loader2,
  X,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  SubscriptionPlans,
  SUBSCRIPTION_PLANS,
} from '../subscription/SubscriptionPlans';
import {
  SubscriptionOrderModal,
  type PlanDetails,
} from '../subscription/SubscriptionOrderModal';

interface TokenGatewayProps {
  onSuccess: () => void;
  blockedNotice?: string | null;
}

export const TokenGateway: React.FC<TokenGatewayProps> = ({
  onSuccess,
  blockedNotice,
}) => {
  const { loginWithToken, clearExpiredNotice } = useAuth();
  const [tokenInput, setTokenInput] = useState<string>('');
  const [error, setError] = useState<string | null>(blockedNotice || null);
  const [isExpiredError, setIsExpiredError] = useState<boolean>(() => {
    return Boolean(
      blockedNotice &&
        (blockedNotice.toLowerCase().includes('expired') ||
          blockedNotice.includes('মেয়াদ শেষ'))
    );
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  // State for Purchase & Order Modal
  const [isOrderModalOpen, setIsOrderModalOpen] = useState<boolean>(false);
  const [selectedPlanForOrder, setSelectedPlanForOrder] = useState<PlanDetails | null>(
    SUBSCRIPTION_PLANS[1] // Default to Monthly Pro
  );

  // Sync blockedNotice changes from parent
  useEffect(() => {
    if (blockedNotice) {
      setError(blockedNotice);
      if (
        blockedNotice.toLowerCase().includes('expired') ||
        blockedNotice.includes('মেয়াদ শেষ')
      ) {
        setIsExpiredError(true);
      }
    }
  }, [blockedNotice]);

  const handleOpenOrder = (plan?: PlanDetails) => {
    if (plan) {
      setSelectedPlanForOrder(plan);
    } else {
      setSelectedPlanForOrder(SUBSCRIPTION_PLANS[1]);
    }
    setIsOrderModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsExpiredError(false);
    clearExpiredNotice();

    const cleanToken = tokenInput.trim();
    if (!cleanToken) {
      setError('অনুগ্রহ করে আপনার সিক্রেট অ্যাক্সেস টোকেন প্রদান করুন।');
      return;
    }

    setIsLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const res = await loginWithToken(cleanToken);

      if (res.success) {
        setIsSuccess(true);
        setTimeout(() => {
          onSuccess();
        }, 400);
      } else {
        if (res.expired) {
          setIsExpiredError(true);
          setError(
            res.error ||
              'Your subscription has expired. Please renew your plan to continue.'
          );
        } else {
          setIsExpiredError(false);
          setError(res.error || 'টোকেন যাচাইকরণ ব্যর্থ হয়েছে।');
        }
      }
    } catch {
      setError('যাচাই করার সময় অপ্রত্যাশিত ত্রুটি ঘটেছে। পুনরায় চেষ্টা করুন।');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#070A11] text-slate-100 flex flex-col justify-between px-4 py-8 sm:py-12 overflow-x-hidden selection:bg-cyan-500 selection:text-slate-950">
      {/* Background Ambience & Cyber Grid Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-linear-to-tr from-cyan-600/15 via-blue-600/15 to-indigo-600/15 blur-[140px] rounded-full" />
      <div className="pointer-events-none absolute bottom-10 right-10 w-[500px] h-[400px] bg-indigo-600/10 blur-[130px] rounded-full" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />

      <div className="relative w-full max-w-6xl mx-auto z-10 space-y-10 sm:space-y-12">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-linear-to-br from-cyan-500 via-blue-600 to-indigo-600 shadow-xl shadow-cyan-500/20 ring-1 ring-cyan-400/40 animate-pulse">
            <Flame className="w-8 h-8 text-white fill-white/20" />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 flex-wrap justify-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 text-xs font-semibold tracking-wide uppercase">
                <Lock className="w-3.5 h-3.5" />
                <span>Subscription Gateway • Token Gatekeeper</span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              BBT <span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-blue-400">Youtube SEO</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
              আউটলায়ার অ্যানালিটিক্স ড্যাশবোর্ডে প্রবেশ করতে আপনার সাবস্ক্রিপশন টোকেন লিখুন অথবা নতুন প্ল্যান নিন।
            </p>
          </div>
        </div>

        {/* Main Grid: Left Side Login Card | Right Side Subscription Plans */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Token Input Gateway (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative rounded-2xl bg-slate-900/85 border border-slate-800/90 shadow-2xl backdrop-blur-2xl p-6 sm:p-7 space-y-5">
              {/* Top highlight bar */}
              <div className="absolute top-0 left-6 right-6 h-[2px] bg-linear-to-r from-transparent via-cyan-500 to-transparent" />

              {/* SPECIAL ALERT: Subscription Expired — Renew Now */}
              {isExpiredError && (
                <div className="relative overflow-hidden p-4 rounded-xl bg-linear-to-r from-rose-950/70 via-amber-950/40 to-slate-900 border-2 border-rose-500/70 shadow-lg shadow-rose-500/20 text-rose-200 text-xs sm:text-sm animate-in fade-in zoom-in-95 duration-200 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400 shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-rose-200 tracking-wide uppercase text-xs">
                          Subscription Expired — Renew Now
                        </span>
                        <span className="inline-block w-2 h-2 rounded-full bg-rose-400 animate-ping" />
                      </div>
                      <p className="text-rose-200/90 leading-relaxed text-xs">
                        {error ||
                          'আপনার সাবস্ক্রিপশনের মেয়াদ শেষ হয়ে গেছে। ড্যাশবোর্ডে নিরবচ্ছিন্ন অ্যাক্সেস পেতে অবিলম্বে প্ল্যান রিনিউ করুন।'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsExpiredError(false);
                        setError(null);
                      }}
                      className="text-rose-400/80 hover:text-rose-200 p-0.5 cursor-pointer"
                      title="Dismiss"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Direct Call to Action Button */}
                  <button
                    type="button"
                    onClick={() => handleOpenOrder(SUBSCRIPTION_PLANS[1])}
                    className="w-full py-2.5 px-4 rounded-lg bg-linear-to-r from-rose-500 via-amber-500 to-rose-600 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Renew Subscription Now / এখনই নবায়ন করুন</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Standard Feedback & Error Alert (When not expired) */}
              {error && !isExpiredError && (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm animate-in fade-in duration-200">
                  <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-rose-200">অ্যাক্সেস প্রত্যাখ্যান করা হয়েছে</p>
                    <p className="mt-0.5 text-rose-300/90 leading-relaxed">{error}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setError(null)}
                    className="text-rose-400/70 hover:text-rose-300 p-0.5 cursor-pointer"
                    title="Dismiss"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {isSuccess && (
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm animate-in fade-in duration-200">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <p className="font-medium">
                    টোকেন সফলভাবে যাচাইকৃত! ড্যাশবোর্ডে রিডাইরেক্ট করা হচ্ছে...
                  </p>
                </div>
              )}

              {/* Token Submission Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="tokenInput"
                    className="flex items-center justify-between text-xs font-semibold text-slate-300 tracking-wide"
                  >
                    <span className="flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                      সিক্রেট সাবস্ক্রিপশন টোকেন
                    </span>
                    <span className="text-[11px] text-slate-500">Cryptographically Verified</span>
                  </label>

                  <div className="relative flex items-center">
                    <input
                      id="tokenInput"
                      type="text"
                      value={tokenInput}
                      onChange={(e) => {
                        setTokenInput(e.target.value);
                        if (error) setError(null);
                        if (isExpiredError) setIsExpiredError(false);
                      }}
                      placeholder="যেমন: CREATOR-PRO-2026"
                      autoFocus
                      disabled={isLoading || isSuccess}
                      className="w-full pl-4 pr-11 py-3.5 rounded-xl bg-slate-950/70 border border-slate-700/80 text-white placeholder-slate-500 text-sm font-mono tracking-wider focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all disabled:opacity-50"
                    />

                    {tokenInput && !isLoading && (
                      <button
                        type="button"
                        onClick={() => {
                          setTokenInput('');
                          setError(null);
                          setIsExpiredError(false);
                        }}
                        className="absolute right-3.5 text-slate-400 hover:text-slate-200 transition-colors p-1 cursor-pointer"
                        title="Clear"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading || isSuccess || !tokenInput.trim()}
                  className="w-full py-3.5 px-5 rounded-xl bg-linear-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:via-blue-500 hover:to-indigo-500 text-slate-950 font-bold text-sm tracking-wide shadow-lg shadow-cyan-500/25 border border-cyan-300/30 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-cyan-500 disabled:hover:to-indigo-600 active:scale-[0.99]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                      <span>যাচাই করা হচ্ছে...</span>
                    </>
                  ) : isSuccess ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-slate-950" />
                      <span>অনুমোদিত!</span>
                    </>
                  ) : (
                    <>
                      <span>ড্যাশবোর্ডে প্রবেশ করুন</span>
                      <ArrowRight className="w-4 h-4 text-slate-950 group-hover:translate-x-0.5 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              {/* Security Status Indicator */}
              <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>MongoDB Atlas Real-Time Verification • Automatic TTL Expiration</span>
              </div>
            </div>

            {/* Need a Token Callout */}
            <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 text-center space-y-2">
              <p className="text-xs text-slate-400">
                টোকেন নেই? ড্যাশবোর্ডে প্রবেশ করতে সরাসরি অ্যাডমিনের সাথে যোগাযোগ করে টোকেন নিন।
              </p>
              <button
                type="button"
                onClick={() => handleOpenOrder()}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                <span>সাবস্ক্রিপশন প্ল্যান ও পেমেন্ট বিবরণ দেখুন</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Column: Pricing & Subscription Plans Showcase (7 Cols) */}
          <div className="lg:col-span-7">
            <SubscriptionPlans onSelectPlan={(plan) => handleOpenOrder(plan)} />
          </div>
        </div>
      </div>

      {/* Subscription Purchase / Payment Instructions Modal */}
      <SubscriptionOrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        selectedPlan={selectedPlanForOrder}
        onSelectPlan={(p) => setSelectedPlanForOrder(p)}
        allPlans={SUBSCRIPTION_PLANS}
      />
    </div>
  );
};
