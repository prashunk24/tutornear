import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  fetchMe,
  loginApi,
  logoutApi,
  registerApi,
  TOKEN_STORAGE_KEY,
} from '../services/api';
import type { AuthUser, RegisterPayload, UserRole } from '../types/auth';

const USER_STORAGE_KEY = 'tutornear_auth_user';

interface AuthModalState {
  mode: 'login' | 'signup' | null;
  contextNote?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  dashboardPath: string;
  authModal: AuthModalState;
  openAuthModal: (mode: 'login' | 'signup', contextNote?: string) => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function getDashboardPathForRole(role?: UserRole): string {
  if (role === 'tutor') return '/tutor/dashboard';
  if (role === 'admin') return '/admin-panel';
  return '/dashboard';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));
  const [authModal, setAuthModal] = useState<AuthModalState>({ mode: null });

  const persistSession = useCallback((nextToken: string, nextUser: AuthUser) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      clearSession();
      setLoading(false);
      return;
    }
    try {
      const freshUser = await fetchMe();
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(freshUser));
      setUser(freshUser);
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await loginApi(email, password);
      persistSession(res.token, res.user);
      return res.user;
    },
    [persistSession],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const res = await registerApi(payload);
      persistSession(res.token, res.user);
      return res.user;
    },
    [persistSession],
  );

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
      // Ignore network/already-revoked errors on logout
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const openAuthModal = useCallback((mode: 'login' | 'signup', contextNote?: string) => {
    setAuthModal({ mode, contextNote });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal({ mode: null });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      login,
      register,
      logout,
      refreshUser,
      dashboardPath: getDashboardPathForRole(user?.role),
      authModal,
      openAuthModal,
      closeAuthModal,
    }),
    [user, token, loading, login, register, logout, refreshUser, authModal, openAuthModal, closeAuthModal],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
