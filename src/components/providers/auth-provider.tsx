"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { User } from "@/lib/types";
import {
  ApiClientError,
  clearToken,
  fetchMe,
  getToken,
  login as apiLogin,
  organiserRegister as apiOrganiserRegister,
  register as apiRegister,
  setToken,
} from "@/lib/api-client";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  authError: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  organiserRegister: (
    name: string,
    email: string,
    password: string,
    inviteCode: string,
  ) => Promise<User>;
  logout: () => void;
  refresh: () => Promise<void>;
};

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  // True only when a token exists but the session could not be verified because
  // of a transient error (network/5xx). We must NOT treat this as signed out.
  const [authError, setAuthError] = useState(false);
  const activeRef = useRef(true);

  const load = useCallback(async () => {
    if (!getToken()) {
      setAuthError(false);
      setUser(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { user: me } = await fetchMe();
        if (!activeRef.current) return;
        setUser(me);
        setAuthError(false);
        setLoading(false);
        return;
      } catch (err) {
        const isUnauthorized =
          err instanceof ApiClientError && err.status === 401;

        if (isUnauthorized) {
          // The token really is invalid/expired — sign out.
          clearToken();
          if (activeRef.current) {
            setUser(null);
            setAuthError(false);
            setLoading(false);
          }
          return;
        }

        if (attempt < 2 && activeRef.current) {
          await sleep(500 * (attempt + 1));
          continue;
        }

        // Token is likely still valid; the server just couldn't be reached.
        // Keep the session and surface a retry instead of logging the user out.
        if (activeRef.current) {
          setUser(null);
          setAuthError(true);
          setLoading(false);
        }
        return;
      }
    }
  }, []);

  useEffect(() => {
    activeRef.current = true;
    load();
    return () => {
      activeRef.current = false;
    };
  }, [load]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await apiLogin(email, password);
    setToken(result.token);
    setUser(result.user);
    setAuthError(false);
    return result.user;
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const result = await apiRegister(name, email, password);
      setToken(result.token);
      setUser(result.user);
      setAuthError(false);
      return result.user;
    },
    [],
  );

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    setAuthError(false);
  }, []);

  const organiserRegister = useCallback(
    async (name: string, email: string, password: string, inviteCode: string) => {
      const result = await apiOrganiserRegister(
        name,
        email,
        password,
        inviteCode,
      );
      setToken(result.token);
      setUser(result.user);
      setAuthError(false);
      return result.user;
    },
    [],
  );

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,
      login,
      register,
      organiserRegister,
      logout,
      refresh,
    }),
    [
      user,
      loading,
      authError,
      login,
      register,
      organiserRegister,
      logout,
      refresh,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}