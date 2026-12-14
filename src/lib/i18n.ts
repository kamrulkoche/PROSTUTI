"use client";

import { useCallback } from "react";
import { useStore } from "./store";
import { fmtDate, fmtNum, toBn } from "./utils";

/** Inline bilingual helper: t("বাংলা", "English"). Bangla is the primary language. */
export function useT() {
  const lang = useStore((s) => s.lang);
  return useCallback((bn: string, en?: string) => (lang === "en" && en ? en : bn), [lang]);
}

/** Number formatter that renders Bangla digits in Bangla mode. */
export function useN() {
  const lang = useStore((s) => s.lang);
  return useCallback((n: number | string, opts?: Intl.NumberFormatOptions) => (typeof n === "number" ? fmtNum(n, lang, opts) : lang === "bn" ? toBn(n) : n), [lang]);
}

export function useDate() {
  const lang = useStore((s) => s.lang);
  return useCallback((iso: string, withYear = true) => fmtDate(iso, lang, withYear), [lang]);
}

export function useLang() {
  return useStore((s) => s.lang);
}
