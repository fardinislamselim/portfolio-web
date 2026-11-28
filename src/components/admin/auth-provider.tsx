"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { AdminUser } from "@/types";
import { apiClient, ApiClientError } from "@/lib/api-client";

interface AuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = React.useState<AdminUser | null>(null);
  const [loading, setLoading] = React.useState(true);

  const loadUser = React.useCallback(async () => {
    try {
      const current = await apiClient.get<AdminUser>("/auth/me");
      setUser(current);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadUser();
  }, [loadUser]);

  const login = React.useCallback(
    async (email: string, password: string) => {
      const result = await apiClient.post<{ user: AdminUser }>("/auth/login", {
        email,
        password,
      });
      setUser(result.user);
      setLoading(false);
    },
    [],
  );

  const logout = React.useCallback(async () => {
    try {
      await apiClient.post("/auth/logout");
    } catch {
      // Clear the local state regardless of the API response.
    }
    setUser(null);
    router.replace("/admin/login");
  }, [router]);

  const value = React.useMemo(
    () => ({ user, loading, login, logout, refreshUser: loadUser }),
    [user, loading, login, logout, loadUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

export function isAuthError(error: unknown) {
  return error instanceof ApiClientError && (error.status === 401 || error.status === 403);
}
