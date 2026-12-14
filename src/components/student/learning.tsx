"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Headphones, Lock, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { useT } from "@/lib/i18n";
import type { LessonBlock } from "@/lib/types";
import { cn, fmtDuration } from "@/lib/utils";
import { useStore } from "@/lib/store";

/**
 * Stored chapter audio player UI. The demo has no client audio files yet, so playback is simulated
 * (progress advances in real time); in production the same UI streams the client-provided file.
 */
export function AudioPlayer({ title, minutes, locked }: { title: string; minutes: number; locked?: boolean }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const total = minutes * 60;
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!playing) return;
    tick.current = setInterval(() => setPos((p) => Math.min(total, p + rate)), 1000);
    return () => {
      if (tick.current) clearInterval(tick.current);
    };
  }, [playing, rate, total]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (playing && pos >= total) setPlaying(false);
  }, [pos, total, playing]);

  if (locked)
    return (
      <div className="flex items-center gap-3 rounded-xl border border-dashed border-line-strong bg-surface-2/60 p-4">
        <span className="flex size-10 items-center justify-center rounded-full bg-surface-3 text-muted"><Lock className="size-4" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-medium text-ink">{t("অধ্যায় অডিও", "Chapter audio")}</p>
          <p className="text-xs text-muted">{t("স্ট্যান্ডার্ড বা প্রিমিয়াম প্ল্যানে উপলব্ধ", "Available on Standard or Premium")}</p>
        </div>
        <Button href="/dashboard/membership" size="sm" variant="soft">{t("আপগ্রেড", "Upgrade")}</Button>
      </div>
    );

  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-3.5">
        <button
          onClick={() => { if (pos >= total) setPos(0); setPlaying(!playing); }}
          aria-label={playing ? t("বিরতি", "Pause") : t("চালান", "Play")}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-ink shadow-pop transition-transform active:scale-95"
        >
          {playing ? <Pause className="size-5" /> : <Play className="ml-0.5 size-5" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Headphones className="size-3.5 text-muted" />
            <p className="truncate text-[13.5px] font-medium text-ink">{title}</p>
          </div>
          <input
            type="range"
            min={0}
            max={total}
            value={pos}
            onChange={(e) => setPos(Number(e.target.value))}
            aria-label={t("অডিও অবস্থান", "Audio position")}
            className="mt-2 h-1.5 w-full cursor-pointer accent-[var(--primary)]"
          />
          <div className="mt-1 flex justify-between text-[11px] tabular-nums text-subtle">
            <span>{fmtDuration(pos, lang)}</span>
            <span>{fmtDuration(total, lang)}</span>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
        <div className="flex items-center gap-1">
          <button onClick={() => setPos(Math.max(0, pos - 10))} className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-ink" aria-label="-10s"><RotateCcw className="size-4" /></button>
          <button onClick={() => setPos(Math.min(total, pos + 10))} className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-ink" aria-label="+10s"><RotateCw className="size-4" /></button>
        </div>
        <div className="flex items-center gap-1">
          {[1, 1.25, 1.5].map((r) => (
            <button key={r} onClick={() => setRate(r)} className={cn("rounded-md px-2 py-1 text-[11.5px] font-semibold", rate === r ? "bg-primary-soft text-primary" : "text-muted hover:bg-surface-2")}>
              {r}x
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 text-[11px] text-subtle">{t("ডেমো: প্লেব্যাক সিমুলেটেড — প্রোডাকশনে ক্লায়েন্ট-প্রদত্ত সংরক্ষিত অডিও চলবে।", "Demo: playback is simulated — production streams the client-provided stored audio.")}</p>
    </div>
  );
}

export function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <div className="prose-lesson">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return <h2 key={i}>{b.text}</h2>;
          case "h3":
            return <h3 key={i}>{b.text}</h3>;
          case "p":
            return <p key={i}>{b.text}</p>;
          case "list":
            return (
              <ul key={i}>
                {b.items?.map((it) => <li key={it}>{it}</li>)}
              </ul>
            );
          case "formula":
            return (
              <div key={i} className="my-4 rounded-xl border border-primary-line bg-primary-soft px-5 py-3.5 text-center font-mono text-[17px] font-semibold tracking-wide text-primary">
                {b.text}
              </div>
            );
          case "example":
            return (
              <div key={i} className="my-5 rounded-xl border border-line bg-surface-2/70 p-5">
                <p className="mb-1.5 text-[13px] font-semibold uppercase tracking-wide text-success">{b.title}</p>
                {b.text?.split("\n").map((l) => <p key={l} className="!my-1 text-[15.5px] text-ink-2">{l}</p>)}
              </div>
            );
          case "note":
            return (
              <div key={i} className="my-5 rounded-xl border-l-4 border-warning bg-warning-soft px-5 py-4">
                <p className="text-[13px] font-semibold text-warning">{b.title}</p>
                <p className="!mt-1 !mb-0 text-[15px] text-ink-2">{b.text}</p>
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}

export const LESSON_TYPE: Record<string, { bn: string; en: string; tone: "primary" | "success" | "violet" | "warning" }> = {
  lesson: { bn: "লেসন", en: "Lesson", tone: "primary" },
  example: { bn: "উদাহরণ", en: "Examples", tone: "success" },
  oneshot: { bn: "One Shot", en: "One Shot", tone: "violet" },
  book: { bn: "বই", en: "Book", tone: "warning" },
};

export function LockedContent({ reason }: { reason?: string }) {
  const t = useT();
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-warning-soft text-warning"><Lock className="size-5" /></span>
      <p className="mt-4 text-lg font-semibold text-ink">{t("এই কনটেন্টটি আপনার প্ল্যানে লক করা", "This content is locked on your plan")}</p>
      <p className="mt-1.5 max-w-md text-sm text-muted">
        {reason === "oneshot"
          ? t("One Shot কনটেন্ট স্ট্যান্ডার্ড ও প্রিমিয়াম প্ল্যানে পাওয়া যায়।", "One Shot content is included in Standard and Premium.")
          : t("ফ্রি প্ল্যানে প্রতিটি বিষয়ের প্রথম ২টি অধ্যায় খোলা। সব অধ্যায়ের জন্য আপগ্রেড করুন।", "The Free plan unlocks the first 2 chapters per subject. Upgrade for all chapters.")}
      </p>
      <div className="mt-6 flex gap-2">
        <Button href="/dashboard/membership">{t("প্ল্যান দেখুন", "See plans")}</Button>
        <Button href="/dashboard/subjects" variant="outline">{t("অন্য বিষয়", "Other subjects")}</Button>
      </div>
    </div>
  );
}

export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-[13px] text-muted">
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <span className="text-line-strong">/</span>}
          {it.href ? <Link href={it.href} className="hover:text-ink">{it.label}</Link> : <span className="text-ink-2">{it.label}</span>}
        </span>
      ))}
    </nav>
  );
}
