import React, { useState } from 'react';
import {
  Flame,
  KeyRound,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Lock,
  Sparkles,
  ShieldAlert,
  Loader2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface TokenGatewayProps {
  onSuccess: () => void;
  blockedNotice?: string | null;
}

export const TokenGateway: React.FC<TokenGatewayProps> = ({
  onSuccess,
  blockedNotice,
}) => {
  const { loginWithToken, availableTokens } = useAuth();
  const [tokenInput, setTokenInput] = useState<string>('');
  const [error, setError] = useState<string | null>(blockedNotice || null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanToken = tokenInput.trim();
    if (!cleanToken) {
      setError('অনুগ্রহ করে আপনার সিক্রেট অ্যাক্সেস টোকেন প্রদান করুন।');
      return;
    }

    setIsLoading(true);

    try {
      // Simulate micro latency for smooth authentic UI transition
      await new Promise((resolve) => setTimeout(resolve, 350));
      const res = await loginWithToken(cleanToken);

      if (res.success) {
        setIsSuccess(true);
        setTimeout(() => {
          onSuccess();
        }, 400);
      } else {
        setError(res.error || 'টোকেন যাচাইকরণ ব্যর্থ হয়েছে।');
      }
    } catch {
      setError('যাচাই করার সময় অপ্রত্যাশিত ত্রুটি ঘটেছে। পুনরায় চেষ্টা করুন।');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSample = (sampleToken: string) => {
    setTokenInput(sampleToken);
    setError(null);
  };

  return (
    <div className="relative min-h-screen bg-[#070A11] text-slate-100 flex flex-col justify-center items-center px-4 py-12 overflow-hidden selection:bg-cyan-500 selection:text-slate-950">
      {/* Background Ambience & Cyber Grid Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[450px] bg-gradient-to-tr from-cyan-600/20 via-blue-600/15 to-indigo-600/20 blur-[130px] rounded-full" />
      <div className="pointer-events-none absolute bottom-0 right-0 w-[420px] h-[350px] bg-indigo-600/10 blur-[120px] rounded-full" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />

      <div className="relative w-full max-w-lg mx-auto z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center p-3.5 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-600 shadow-xl shadow-cyan-500/20 ring-1 ring-cyan-400/40 animate-pulse">
            <Flame className="w-8 h-8 text-white fill-white/20" />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 text-xs font-semibold tracking-wide uppercase">
              <Lock className="w-3.5 h-3.5" />
              <span>Token Gateway • Gatekeeper</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Youtube <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">SEO</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
              আউটলায়ার অ্যানালিটিক্স ড্যাশবোর্ডে প্রবেশ করতে আপনার সিক্রেট অ্যাক্সেস টোকেন লিখুন।
            </p>
          </div>
        </div>

        {/* Gateway Card */}
        <div className="relative rounded-2xl bg-slate-900/80 border border-slate-800/90 shadow-2xl backdrop-blur-2xl p-6 sm:p-8 space-y-6">
          {/* Top highlight bar */}
          <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />

          {/* Feedback & Error Alert */}
          {error && (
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
                  সিক্রেট অ্যাক্সেস টোকেন (Secret Token)
                </span>
                <span className="text-[11px] text-slate-500">Token Verified</span>
              </label>

              <div className="relative flex items-center">
                <input
                  id="tokenInput"
                  type="text"
                  value={tokenInput}
                  onChange={(e) => {
                    setTokenInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="যেমন: ACCESS-0000-000"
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
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:via-blue-500 hover:to-indigo-500 text-slate-950 font-bold text-sm tracking-wide shadow-lg shadow-cyan-500/25 border border-cyan-300/30 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-cyan-500 disabled:hover:to-indigo-600 active:scale-[0.99]"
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

          {/* Quick Test Tokens Helper 
          <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5 font-medium text-slate-300">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                টেস্ট টোকেন দিয়ে পরীক্ষা করুন (tokens.json):
              </span>
              <span className="text-[10px] text-slate-500">ক্লিক করে পেস্ট করুন</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableTokens.map((item) => (
                <button
                  key={item.token}
                  type="button"
                  onClick={() => handleSelectSample(item.token)}
                  className={`group inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
                    item.active
                      ? 'bg-slate-950/80 hover:bg-slate-800/90 text-cyan-300 border-slate-700 hover:border-cyan-500/50'
                      : 'bg-rose-950/30 hover:bg-rose-900/40 text-rose-300 border-rose-800/50 line-through'
                  }`}
                  title={`${item.user} (${item.active ? 'Active' : 'Inactive/Revoked'})`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      item.active ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                    }`}
                  />
                  <span>{item.token}</span>
                  <span className="text-[10px] text-slate-400 font-sans group-hover:text-slate-300">
                    ({item.user})
                  </span>
                </button>
              ))}
            </div>
          </div>*/}
        </div>

        {/* Footer info & Security Guarantee 
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-2 text-[11px] text-slate-500 text-center sm:text-left">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-cyan-500/70" />
            <span>JSON Database Protected • Strict Route Guards</span>
          </div>
          <div>
            <span>টোকেন যুক্ত বা পরিবর্তন করতে </span>
            <code className="text-cyan-400/90 font-mono bg-slate-900 px-1 py-0.5 rounded border border-slate-800">
              tokens.json
            </code>
            <span> এডিট করুন</span>
          </div>
        </div>*/}
      </div>
    </div>
  );
};
