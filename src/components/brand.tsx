"use client";

import Link from "next/link";
import { Atom, BookOpen, FlaskConical, Languages, Leaf, Moon, Sigma, Sun } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="11" fill="var(--primary)" />
      <path d="M11 26.5V14.5a2 2 0 0 1 2-2h6.5a5.5 5.5 0 0 1 0 11H15" stroke="var(--primary-ink)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="28.5" cy="27.5" r="2.6" fill="#34c48f" />
    </svg>
  );
}

export function Logo({ href = "/", compact, className }: { href?: string; compact?: boolean; className?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)} aria-label="Prostuti">
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-[17px] font-bold tracking-tight text-ink">PROSTUTI</span>
          <span className="mt-0.5 text-[10.5px] font-medium text-muted">প্রস্তুতি</span>
        </span>
      )}
    </Link>
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);
  const dark = theme === "dark";
  return (
    <button
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "লাইট মোড" : "ডার্ক মোড"}
      title={dark ? "Light mode" : "Dark mode"}
      className={cn("inline-flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-ink", className)}
    >
      {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );
}

export function LangSwitch({ className }: { className?: string }) {
  const lang = useStore((s) => s.lang);
  const setLang = useStore((s) => s.setLang);
  return (
    <div className={cn("inline-flex h-8 items-center rounded-lg border border-line bg-surface-2 p-0.5 text-xs font-semibold", className)} role="group" aria-label="Language">
      {(["bn", "en"] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cn("h-full rounded-md px-2.5 transition-colors", lang === l ? "bg-surface text-ink shadow-card" : "text-muted hover:text-ink")}
        >
          {l === "bn" ? "বাং" : "EN"}
        </button>
      ))}
    </div>
  );
}

const ICONS = { atom: Atom, flask: FlaskConical, sigma: Sigma, leaf: Leaf, book: BookOpen, languages: Languages };

export function SubjectIcon({ icon, color, size = 40, className }: { icon: string; color: string; size?: number; className?: string }) {
  const I = ICONS[icon as keyof typeof ICONS] ?? BookOpen;
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-xl", className)}
      style={{ width: size, height: size, color, background: `color-mix(in oklab, ${color} 13%, transparent)` }}
    >
      <I style={{ width: size * 0.5, height: size * 0.5 }} strokeWidth={1.9} />
    </span>
  );
}
