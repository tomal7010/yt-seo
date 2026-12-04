'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
    router.prefetch('/dashboard');
    router.prefetch('/youtube-seo');
    dispatch(hydrateAuthThunk());
  }, [dispatch, router]);

  // If already authenticated with a valid token, redirect immediately to /dashboard
  useEffect(() => {
    if (isMounted && isHydrated && !loading && isAuthenticated && isValidSessionProof(user)) {
      router.replace('/dashboard');
    }
  }, [isMounted, isHydrated, isAuthenticated, user, loading, router]);

  return (
    <TokenGateway
      onSuccess={() => router.replace('/dashboard')}
      blockedNotice={expiredNotice}
    />
  );
}
