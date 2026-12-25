"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { fetchMe, logoutAccount, type Me } from "@/lib/auth";
import { ensureCsrf } from "@/lib/api";

type AuthState = {
  user: Me | null;
  loading: boolean;
  setUser: (user: Me | null) => void;
  reload: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    await ensureCsrf();
    const next = await fetchMe();
    setUser(next);
  }, []);

  useEffect(() => {
    reload().finally(() => setLoading(false));
  }, [reload]);

  const logout = useCallback(async () => {
    await logoutAccount();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, setUser, reload, logout }),
    [user, loading, reload, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (ctx) return ctx;
  return {
    user: null,
    loading: false,
    setUser: () => undefined,
    reload: async () => undefined,
    logout: async () => undefined,
  };
}
