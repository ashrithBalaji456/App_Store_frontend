import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { adminApi } from '../api/adminApi';
import {
  clearStoredAuth,
  getStoredAuth,
  registerUnauthorizedHandler,
  setStoredAuth,
} from '../api/client';
import type { AdminProfileResponse } from '../types/api';

interface AuthContextValue {
  admin: AdminProfileResponse | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredAuth()));

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setAdmin(null);
    });
  }, []);

  useEffect(() => {
    const stored = getStoredAuth();
    if (!stored) {
      setIsLoading(false);
      return;
    }
    let active = true;
    adminApi
      .me()
      .then((profile) => {
        if (active) setAdmin(profile);
      })
      .catch(() => {
        if (active) {
          clearStoredAuth();
          setAdmin(null);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const resp = await adminApi.login(email, password);
    setStoredAuth(resp);
    setAdmin(resp.admin);
  }, []);

  const logout = useCallback(async () => {
    const stored = getStoredAuth();
    try {
      if (stored?.refreshToken) {
        await adminApi.logout(stored.refreshToken);
      }
    } catch {
      // Clear local state regardless of network result
    } finally {
      clearStoredAuth();
      setAdmin(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
