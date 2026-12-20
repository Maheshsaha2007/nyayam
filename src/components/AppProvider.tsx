"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Language, User } from "@/lib/types";

export type TextSize = "sm" | "md" | "lg";

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  user: User | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  lang: "en",
  setLang: () => {},
  textSize: "md",
  setTextSize: () => {},
  user: null,
  authLoading: true,
  refreshUser: async () => {},
  logout: async () => {},
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");
  const [textSize, setTextSizeState] = useState<TextSize>("md");
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const savedLang = window.localStorage.getItem("nyayshakti_lang");
    if (savedLang === "hi" || savedLang === "en") {
      queueMicrotask(() => setLangState(savedLang));
    }
    const savedSize = window.localStorage.getItem("nyayshakti_text_size");
    if (savedSize === "sm" || savedSize === "md" || savedSize === "lg") {
      queueMicrotask(() => setTextSizeState(savedSize));
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize;
  }, [textSize]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    window.localStorage.setItem("nyayshakti_lang", next);
  }, []);

  const setTextSize = useCallback((next: TextSize) => {
    setTextSizeState(next);
    window.localStorage.setItem("nyayshakti_text_size", next);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void refreshUser();
    });
  }, [refreshUser]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  return (
    <AppContext.Provider
      value={{ lang, setLang, textSize, setTextSize, user, authLoading, refreshUser, logout }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
