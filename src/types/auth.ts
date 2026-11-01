export interface TokenEntry {
  token: string;
  user: string;
  active: boolean;
  role?: string;
}

export interface TokenDatabase {
  tokens: TokenEntry[];
}

export interface AuthSessionUser {
  token: string;
  user: string;
  active: boolean;
  loginAt: string;
  uid: string;
}

export interface AuthValidationResult {
  valid: boolean;
  user?: AuthSessionUser;
  error?: string;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  user: AuthSessionUser | null;
  loading: boolean;
  loginWithToken: (secretToken: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  availableTokens: TokenEntry[];
  reloadTokens: () => Promise<void>;
}
