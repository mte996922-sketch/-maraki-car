import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { am } from "./locales/am";
import { en } from "./locales/en";
import { currentUser, getDB, setUserLang, useDB, type Lang } from "./store";

const LANG_KEY = "dalagebeya.lang";

export interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  etb: (amount: number) => string;
  date: (iso?: string) => string;
}

const LocaleCtx = createContext<I18n | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const db = useDB();
  const user = currentUser(db);
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === "en" ? "en" : "am";
    } catch {
      return "am";
    }
  });

  useEffect(() => {
    if (user && user.lang !== lang) setLangState(user.lang);
  }, [user, lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* ignore blocked storage */
    }
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    const active = currentUser(getDB());
    if (active) setUserLang(active.id, next);
  }, []);

  const value = useMemo<I18n>(() => {
    const dict: Record<string, string> = lang === "am" ? am : en;
    const t = (key: string, vars?: Record<string, string | number>) => {
      const raw = dict[key] ?? key;
      if (!vars) return raw;
      return raw.replace(/\{(\w+)\}/g, (_match, token: string) => String(vars[token] ?? ""));
    };
    const etb = (amount: number) =>
      `${new Intl.NumberFormat("en-US").format(Math.round(amount))} ${lang === "am" ? "ብር" : "ETB"}`;
    const date = (iso?: string) => {
      if (!iso) return "—";
      const parsed = new Date(iso);
      if (Number.isNaN(parsed.getTime())) return "—";
      return new Intl.DateTimeFormat(lang === "am" ? "am-ET" : "en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(parsed);
    };
    return { lang, setLang, t, etb, date };
  }, [lang, setLang]);

  return <LocaleCtx.Provider value={value}>{children}</LocaleCtx.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(LocaleCtx);
  if (!ctx) throw new Error("useI18n must be used inside LocaleProvider");
  return ctx;
}

export function useT() {
  return useI18n().t;
}
