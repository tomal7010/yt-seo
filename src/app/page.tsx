'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { hydrateAuthThunk } from '@/store/slices/authSlice';
import { isValidSessionProof } from '@/services/tokenAuth';
import { TokenGateway } from '@/components/auth/TokenGateway';

export default function RootGatewayPage(): React.JSX.Element {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, user, loading, expiredNotice, isHydrated } = useAppSelector(
    (state) => state.auth
  );
  const [isMounted, setIsMounted] = useState<boolean>(false);

  useEffect(() => {
    setIsMounted(true);
    dispatch(hydrateAuthThunk());
  }, [dispatch]);

  // If already authenticated with a valid token, redirect to /dashboard
  useEffect(() => {
    if (isMounted && isHydrated && !loading && isAuthenticated && isValidSessionProof(user)) {
      router.replace('/dashboard');
    }
  }, [isMounted, isHydrated, isAuthenticated, user, loading, router]);

  // Consistently render identical loading state during SSR and initial hydration
  if (!isMounted || !isHydrated || loading) {
    return (
      <div className="min-h-screen bg-slate-100/80 dark:bg-[#070A11] flex items-center justify-center transition-colors">
        <div className="flex flex-col items-center gap-4 text-cyan-600 dark:text-cyan-400">
          <Loader2 className="w-9 h-9 animate-spin text-cyan-600 dark:text-cyan-400" />
          <p className="text-xs font-mono text-slate-600 dark:text-slate-400 tracking-wider">
            ড্যাশবোর্ড নিরাপত্তা যাচাই করা হচ্ছে...
          </p>
        </div>
      </div>
    );
  }

  // If authenticated and valid, show redirecting state while Next.js router transitions
  if (isAuthenticated && isValidSessionProof(user)) {
    return (
      <div className="min-h-screen bg-slate-100/80 dark:bg-[#070A11] flex items-center justify-center transition-colors">
        <div className="flex flex-col items-center gap-4 text-cyan-600 dark:text-cyan-400">
          <Loader2 className="w-9 h-9 animate-spin text-cyan-600 dark:text-cyan-400" />
          <p className="text-xs font-mono text-slate-600 dark:text-slate-400 tracking-wider">
            ড্যাশবোর্ড নিরাপত্তা যাচাই করা হচ্ছে...
          </p>
        </div>
      </div>
    );
  }

  return (
    <TokenGateway
      onSuccess={() => router.replace('/dashboard')}
      blockedNotice={expiredNotice}
    />
  );
}
