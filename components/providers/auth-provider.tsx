"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/auth";
import { getAuthErrorMessage, logout } from "@/services/auth/auth-service";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);

type AuthProviderProps = {
  children: React.ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const unsubscribe = onAuthStateChanged(
        getFirebaseAuth(),
        (nextUser) => {
          setUser(nextUser);
          setError(null);
          setIsLoading(false);
        },
        (authError) => {
          setUser(null);
          setError(getAuthErrorMessage(authError));
          setIsLoading(false);
        },
      );

      return unsubscribe;
    } catch (authError) {
      queueMicrotask(() => {
        setUser(null);
        setError(getAuthErrorMessage(authError));
        setIsLoading(false);
      });
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const handleLogout = useCallback(async () => {
    setError(null);

    try {
      await logout();
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
      throw authError;
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      error,
      clearError,
      logout: handleLogout,
    }),
    [clearError, error, handleLogout, isLoading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
