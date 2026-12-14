const DISPLAY = new Set(["block", "inline-block", "inline", "flex", "inline-flex", "grid", "inline-grid", "table", "contents"]);

/** Joins class names. A later bare `hidden` overrides an earlier bare display utility
 *  (e.g. a component's `inline-flex` base + a caller's `hidden sm:inline-flex`). */
export function cn(...classes: (string | false | null | undefined)[]) {
  const list = classes.filter(Boolean).join(" ").split(/\s+/).filter(Boolean);
  const hiddenAt = list.lastIndexOf("hidden");
  if (hiddenAt < 0) return list.join(" ");
  return list.filter((c, i) => !(i < hiddenAt && DISPLAY.has(c))).join(" ");
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
export function toBn(input: string | number) {
  return String(input).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

export function uid(prefix = "id") {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}

/** yyyy-mm-dd in local time */
export function isoDate(d: Date = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(iso: string, days: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return isoDate(dt);
}

export function parseISO(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function daysBetween(a: string, b: string) {
  return Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / 86400000);
}

export const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
export const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const BN_WEEKDAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
export const EN_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export type Lang = "bn" | "en";

export function fmtDate(iso: string, lang: Lang = "bn", withYear = true) {
  const d = parseISO(iso);
  if (lang === "bn") return `${toBn(d.getDate())} ${BN_MONTHS[d.getMonth()]}${withYear ? ` ${toBn(d.getFullYear())}` : ""}`;
  return `${EN_MONTHS[d.getMonth()]} ${d.getDate()}${withYear ? `, ${d.getFullYear()}` : ""}`;
}

export function fmtNum(n: number, lang: Lang = "bn", opts?: Intl.NumberFormatOptions) {
  const s = new Intl.NumberFormat("en-US", opts).format(n);
  return lang === "bn" ? toBn(s) : s;
}

export function fmtDuration(totalSeconds: number, lang: Lang = "bn") {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  const str = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return lang === "bn" ? toBn(str) : str;
}

export function fmtMinutes(min: number, lang: Lang = "bn") {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (lang === "bn") return h ? `${toBn(h)} ঘ ${m ? toBn(m) + " মি" : ""}`.trim() : `${toBn(m)} মিনিট`;
  return h ? `${h}h ${m ? m + "m" : ""}`.trim() : `${m} min`;
}

export function timeAgo(isoDateTime: string, lang: Lang = "bn") {
  const diff = (Date.now() - new Date(isoDateTime).getTime()) / 1000;
  const n = (v: number) => (lang === "bn" ? toBn(v) : String(v));
  if (diff < 60) return lang === "bn" ? "এইমাত্র" : "just now";
  if (diff < 3600) return lang === "bn" ? `${n(Math.floor(diff / 60))} মিনিট আগে` : `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return lang === "bn" ? `${n(Math.floor(diff / 3600))} ঘণ্টা আগে` : `${Math.floor(diff / 3600)}h ago`;
  const days = Math.floor(diff / 86400);
  if (days < 30) return lang === "bn" ? `${n(days)} দিন আগে` : `${days}d ago`;
  return fmtDate(isoDateTime.slice(0, 10), lang);
}

export function hoursAgo(h: number) {
  return new Date(Date.now() - h * 3600 * 1000).toISOString();
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "");
}

export function pct(a: number, b: number) {
  return b === 0 ? 0 : Math.round((a / b) * 100);
}

export function shuffle<T>(arr: T[], seed?: number): T[] {
  const a = [...arr];
  let s = seed ?? Math.floor(Math.random() * 1e9);
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function greeting(lang: Lang = "bn") {
  const h = new Date().getHours();
  if (lang === "en") return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return h < 12 ? "শুভ সকাল" : h < 17 ? "শুভ দুপুর" : "শুভ সন্ধ্যা";
}

export function downloadText(filename: string, content: string, mime = "text/csv;charset=utf-8") {
  const blob = new Blob(["﻿" + content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
