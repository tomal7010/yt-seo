'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { isValidSessionProof } from '@/services/tokenAuth';
import { TokenGateway } from '@/components/auth/TokenGateway';

export default function RootGatewayPage(): React.JSX.Element {
  const router = useRouter();
  const { isAuthenticated, user, loading, expiredNotice } = useAuth();
  const [isMounted, setIsMounted] = useState<boolean>(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // If already authenticated with a valid token, redirect to /dashboard
  useEffect(() => {
    if (isMounted && !loading && isAuthenticated && isValidSessionProof(user)) {
      router.replace('/dashboard');
    }
  }, [isMounted, isAuthenticated, user, loading, router]);

  // Consistently render identical loading state during SSR and initial hydration
  if (loading || !isMounted) {
    return (
      <div className="min-h-screen bg-[#070A11] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-cyan-400">
          <Loader2 className="w-9 h-9 animate-spin text-cyan-400" />
          <p className="text-xs font-mono text-slate-400 tracking-wider">
            ড্যাশবোর্ড নিরাপত্তা যাচাই করা হচ্ছে...
          </p>
        </div>
      </div>
    );
  }

  // If authenticated and valid, show redirecting state while Next.js router transitions
  if (isAuthenticated && isValidSessionProof(user)) {
    return (
      <div className="min-h-screen bg-[#070A11] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-cyan-400">
          <Loader2 className="w-9 h-9 animate-spin text-cyan-400" />
          <p className="text-xs font-mono text-slate-400 tracking-wider">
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
