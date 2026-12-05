'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { hydrateAuthThunk } from '@/store/slices/authSlice';
import { isValidSessionProof } from '@/services/tokenAuth';
import { TokenGateway } from '@/components/auth/TokenGateway';

function getSafeRedirectPath(rawRedirect: string | null): string {
  if (!rawRedirect) return '/';
  const trimmed = rawRedirect.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/login')) {
    return '/';
  }
  return trimmed;
}

function LoginGatewayContent(): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  const { isAuthenticated, user, loading, expiredNotice, isHydrated } = useAppSelector(
    (state) => state.auth
  );
  const [isMounted, setIsMounted] = useState<boolean>(false);

  const targetRedirect = getSafeRedirectPath(searchParams.get('redirect'));

  useEffect(() => {
    setIsMounted(true);
    router.prefetch('/');
    router.prefetch(targetRedirect);
    void dispatch(hydrateAuthThunk());
  }, [dispatch, router, targetRedirect]);

  // If already authenticated with a valid token, redirect immediately to target
  useEffect(() => {
    if (isMounted && isHydrated && !loading && isAuthenticated && isValidSessionProof(user)) {
      router.replace(targetRedirect);
    }
  }, [isMounted, isHydrated, isAuthenticated, user, loading, router, targetRedirect]);

  return (
    <TokenGateway
      onSuccess={() => router.replace(targetRedirect)}
      blockedNotice={expiredNotice}
    />
  );
}

export default function LoginPage(): React.JSX.Element {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-100/80 dark:bg-[#070A11] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin" />
        </div>
      }
    >
      <LoginGatewayContent />
    </Suspense>
  );
}
