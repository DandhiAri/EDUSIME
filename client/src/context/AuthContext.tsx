// import { createContext, useContext, useEffect, useState } from "react";
// import type { User } from "@shareit/shared";
// import { getMe } from "@/api/auth";

// type AuthState = {
//   user: User | null;
//   loading: boolean;
//   setSession: (user: User, token: string) => void;
//   logout: () => void;
// };

// const AuthContext = createContext<AuthState | null>(null);

// export function AuthProvider({ children }: { children: React.ReactNode }) {
//   const [user, setUser] = useState<User | null>(null);
//   const [loading, setLoading] = useState(() =>
//     typeof window !== "undefined" && Boolean(window.localStorage.getItem("token")),
//   );

//   useEffect(() => {
//     if (!localStorage.getItem("token")) return;
//     getMe()
//       .then(setUser)
//       .catch(() => localStorage.removeItem("token"))
//       .finally(() => setLoading(false));
//   }, []);

//   const setSession = (u: User, token: string) => {
//     localStorage.setItem("token", token);
//     setUser(u);
//   };
//   const logout = () => {
//     localStorage.removeItem("token");
//     setUser(null);
//   };

//   return (
//     <AuthContext.Provider value={{ user, loading, setSession, logout }}>
//       {children}
//     </AuthContext.Provider>
//   );
// }

// // eslint-disable-next-line react-refresh/only-export-components
// export const useAuth = () => {
//   const ctx = useContext(AuthContext);
//   if (!ctx) throw new Error("useAuth harus di dalam AuthProvider");
//   return ctx;
// };

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@shareit/shared";
import { autoLogin, login as loginApi, logout as logoutApi, hasSessionHint,clearSessionHint,markSessionActive } from "@/api/auth";

interface AuthContextValue {
  user: User | null;
  initializing: boolean;
  login: (
    identifier: string,
    password: string,
    remember?: boolean,
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);
  const inFlightRef = useRef<Promise<void> | null>(null);

  const refreshSession = useCallback(async () => {
    if (!hasSessionHint()) {
      setUser(null);
      setInitializing(false);
      return;
    }
    if (inFlightRef.current) {
      return inFlightRef.current;
    }

    const task = (async () => {
      try {
        const data = await autoLogin();
        setUser(data?.user ?? null);
      } catch {
        clearSessionHint();
        setUser(null);
      } finally {
        setInitializing(false);
        inFlightRef.current = null;
      }
    })();

    inFlightRef.current = task;
    return task;
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(
    async (identifier: string, password: string, remember = true) => {
      const data = await loginApi({ email: identifier, password }, remember);
      markSessionActive(remember);
      setUser(data?.user ?? null);
      setInitializing(false);
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } finally {
      clearSessionHint();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, initializing, login, logout, refreshSession }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam AuthProvider");
  return ctx;
}
