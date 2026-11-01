import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { AuthContextType, AuthSessionUser, TokenEntry } from '../types/auth';
import {
  loadTokenDatabase,
  validateToken,
  getStoredSession,
  persistSession,
  clearStoredSession,
  DEFAULT_TOKENS,
} from '../services/tokenAuth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthSessionUser | null>(() => getStoredSession());
  const [loading, setLoading] = useState<boolean>(true);
  const [tokens, setTokens] = useState<TokenEntry[]>(DEFAULT_TOKENS);

  const reloadTokens = useCallback(async () => {
    try {
      const loaded = await loadTokenDatabase();
      setTokens(loaded);

      // Re-validate existing session against latest tokens list
      const current = getStoredSession();
      if (current) {
        const stillValid = loaded.find(
          (t) => t.token.trim().toUpperCase() === current.token.trim().toUpperCase() && t.active
        );
        if (!stillValid) {
          clearStoredSession();
          setUser(null);
        } else {
          setUser(current);
        }
      }
    } catch {
      // Keep fallback
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      try {
        const loaded = await loadTokenDatabase();
        if (!isMounted) return;
        setTokens(loaded);

        const current = getStoredSession();
        if (current) {
          const match = loaded.find(
            (t) => t.token.trim().toUpperCase() === current.token.trim().toUpperCase()
          );
          if (match && match.active) {
            setUser(current);
          } else {
            clearStoredSession();
            setUser(null);
          }
        }
      } catch {
        // Fallback already assigned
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
  }, []);

  const loginWithToken = useCallback(
    async (secretToken: string): Promise<{ success: boolean; error?: string }> => {
      // Fetch latest tokens if possible before verifying
      let activeTokens = tokens;
      try {
        const refreshed = await loadTokenDatabase();
        setTokens(refreshed);
        activeTokens = refreshed;
      } catch {
        // Use current tokens state
      }

      const result = validateToken(secretToken, activeTokens);
      if (!result.valid || !result.user) {
        return {
          success: false,
          error: result.error || 'অকার্যকর অ্যাক্সেস টোকেন!',
        };
      }

      persistSession(result.user);
      setUser(result.user);
      return { success: true };
    },
    [tokens]
  );

  const logout = useCallback(() => {
    clearStoredSession();
    setUser(null);
  }, []);

  const isAuthenticated = Boolean(user && user.active);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        loading,
        loginWithToken,
        logout,
        availableTokens: tokens,
        reloadTokens,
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
