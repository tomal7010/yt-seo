'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { AuthContextType, AuthSessionUser } from '../types/auth';
import {
  verifyToken,
  getStoredSession,
  persistSession,
  clearStoredSession,
  isValidSessionProof,
  verifySessionWithServer,
} from '../services/tokenAuth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [expiredNotice, setExpiredNotice] = useState<string | null>(null);

  const userRef = useRef<AuthSessionUser | null>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const logout = useCallback((reason?: string) => {
    clearStoredSession();
    setUser(null);
    if (reason) {
      setExpiredNotice(reason);
    }
  }, []);

  const clearExpiredNotice = useCallback(() => {
    setExpiredNotice(null);
  }, []);

  const reverifySession = useCallback(async (): Promise<boolean> => {
    const current = userRef.current;
    if (!current) return false;

    // Fast local expiration check
    if (current.expiresAt && new Date() >= new Date(current.expiresAt)) {
      logout('Token is invalid or has expired!');
      return false;
    }

    try {
      const result = await verifySessionWithServer(current);
      if (!result.valid) {
        const reason = result.message || (result.expired
          ? 'Token is invalid or has expired!'
          : 'Token is invalid or has expired!');
        logout(reason);
        return false;
      }

      if (result.user) {
        persistSession(result.user);
        setUser(result.user);
      }
      return true;
    } catch {
      return isValidSessionProof(current);
    }
  }, [logout]);

  // Initial Auth Check on app mount
  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      try {
        const current = getStoredSession();
        if (current && isValidSessionProof(current)) {
          if (isMounted) {
            setUser(current);
          }

          // Asynchronously verify with MongoDB Atlas backend
          const result = await verifySessionWithServer(current);
          if (isMounted) {
            if (!result.valid) {
              logout(
                result.message ||
                (result.expired
                  ? 'Token is invalid or has expired!'
                  : 'Token is invalid or has expired!')
              );
            } else if (result.user) {
              persistSession(result.user);
              setUser(result.user);
            }
          }
        } else {
          clearStoredSession();
          if (isMounted) {
            setUser(null);
          }
        }
      } catch {
        clearStoredSession();
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    initAuth();

    return () => {
      isMounted = false;
    };
  }, [logout]);

  // Periodic Session & Expiration Guard (Checks every 20 seconds, plus on window focus)
  useEffect(() => {
    if (!user) return;

    // Check expiration immediately on interval
    const intervalId = setInterval(() => {
      const currentUser = userRef.current;
      if (!currentUser) return;

      // 1. Fast local date expiration check
      if (currentUser.expiresAt && new Date() >= new Date(currentUser.expiresAt)) {
        logout('Token is invalid or has expired!');
        return;
      }

      // 2. Periodic background ping to MongoDB server
      reverifySession();
    }, 20000);

    const handleFocus = () => {
      const currentUser = userRef.current;
      if (currentUser) {
        if (currentUser.expiresAt && new Date() >= new Date(currentUser.expiresAt)) {
          logout('Token is invalid or has expired!');
        } else {
          reverifySession();
        }
      }
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user, logout, reverifySession]);

  const loginWithToken = useCallback(
    async (
      secretToken: string
    ): Promise<{ success: boolean; error?: string; expired?: boolean }> => {
      const result = await verifyToken(secretToken);
      if (!result.valid || !result.user) {
        if (result.expired) {
          return {
            success: false,
            expired: true,
            error:
              result.message ||
              'Token is invalid or has expired!',
          };
        }
        return {
          success: false,
          expired: false,
          error: result.error || result.message || 'অকার্যকর অ্যাক্সেস টোকেন!',
        };
      }

      persistSession(result.user);
      setUser(result.user);
      setExpiredNotice(null);
      return { success: true };
    },
    []
  );

  const isAuthenticated = Boolean(user && user.active && isValidSessionProof(user));

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        loading,
        expiredNotice,
        loginWithToken,
        logout,
        clearExpiredNotice,
        reverifySession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
