"use client";

import { motion } from "framer-motion";
import { BookOpen, CheckCircle2, Circle, Flame, Home, ClipboardCheck, Sparkles, Target, Clock } from "lucide-react";
import { LogoMark } from "@/components/brand";

const MISSION = [
  { t: "নিউটনের গতিসূত্র: পাঠ ও উদাহরণ", s: "পদার্থবিজ্ঞান · ৪৫ মি", done: true },
  { t: "কোয়ান্টাম সংখ্যা — ২০টি MCQ", s: "রসায়ন · ৩০ মি", done: false },
  { t: "অন্তরীকরণ: শৃঙ্খল নিয়ম", s: "উচ্চতর গণিত · ৪০ মি", done: false },
];
const WEEK = [62, 48, 80, 55, 92, 70, 85];

/** A static, faithful miniature of the real student dashboard for the landing hero. */
export function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="overflow-hidden rounded-2xl border border-line bg-surface shadow-float"
      >
        {/* window chrome */}
        <div className="flex items-center gap-1.5 border-b border-line bg-surface-2 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-[#f2718a]/70" />
          <span className="size-2.5 rounded-full bg-[#f0a845]/70" />
          <span className="size-2.5 rounded-full bg-[#34c48f]/70" />
          <span className="ml-3 truncate rounded-md bg-surface px-2.5 py-0.5 text-[10.5px] text-subtle">prostuti.app/dashboard</span>
        </div>
        <div className="flex">
          <div className="hidden w-12 shrink-0 flex-col items-center gap-3 border-r border-line py-4 sm:flex">
            <LogoMark size={24} />
            {[Home, BookOpen, ClipboardCheck, Target, Sparkles].map((I, i) => (
              <span key={i} className={`flex size-8 items-center justify-center rounded-lg ${i === 0 ? "bg-primary-soft text-primary" : "text-subtle"}`}>
                <I className="size-4" />
              </span>
            ))}
          </div>
          <div className="min-w-0 flex-1 p-4 sm:p-5">
            <p className="text-[15px] font-bold text-ink">শুভ সকাল, কামরুল! 👋</p>
            <p className="text-[11.5px] text-muted">আজকের প্রস্তুতি শুরু হোক নতুন উদ্যমে।</p>
            <div className="mt-3.5 grid grid-cols-3 gap-2">
              {[
                { l: "স্ট্রিক", v: "২৫ দিন", I: Flame, c: "text-warning bg-warning-soft" },
                { l: "নির্ভুলতা", v: "৭৪%", I: Target, c: "text-success bg-success-soft" },
                { l: "আজ পড়েছি", v: "১ ঘ ৩০ মি", I: Clock, c: "text-primary bg-primary-soft" },
              ].map((s) => (
                <div key={s.l} className="rounded-xl border border-line p-2.5">
                  <span className={`flex size-6 items-center justify-center rounded-md ${s.c}`}>
                    <s.I className="size-3.5" />
                  </span>
                  <p className="mt-1.5 text-[10.5px] text-muted">{s.l}</p>
                  <p className="text-[13px] font-bold text-ink">{s.v}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-[1.25fr_1fr]">
              <div className="rounded-xl border border-line p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[11.5px] font-semibold text-ink">আজকের স্টাডি মিশন</p>
                  <span className="text-[10px] text-muted">১/৩</span>
                </div>
                <div className="space-y-2">
                  {MISSION.map((m) => (
                    <div key={m.t} className="flex items-start gap-2">
                      {m.done ? <CheckCircle2 className="mt-px size-3.5 shrink-0 text-success" /> : <Circle className="mt-px size-3.5 shrink-0 text-line-strong" />}
                      <div className="min-w-0">
                        <p className={`truncate text-[10.5px] font-medium ${m.done ? "text-subtle line-through" : "text-ink-2"}`}>{m.t}</p>
                        <p className="text-[9.5px] text-subtle">{m.s}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-line p-3">
                <p className="text-[11.5px] font-semibold text-ink">সাপ্তাহিক পড়া</p>
                <div className="mt-3 flex h-[74px] items-end gap-1.5">
                  {WEEK.map((h, i) => (
                    <motion.span
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ delay: 0.35 + i * 0.05, duration: 0.5 }}
                      className="flex-1 rounded-t-[3px]"
                      style={{ background: "var(--c1)", opacity: i === 6 ? 1 : 0.5 }}
                    />
                  ))}
                </div>
                <div className="mt-1 flex justify-between text-[8.5px] text-subtle">
                  {["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র"].map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* floating: exam result */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.45, duration: 0.45 }}
        className="absolute -bottom-6 -left-3 hidden w-52 rounded-xl border border-line bg-surface p-3 shadow-float sm:block lg:-left-10"
      >
        <p className="text-[10.5px] text-muted">মডেল টেস্ট ০১ · ফলাফল</p>
        <div className="mt-1 flex items-end justify-between">
          <p className="text-xl font-bold text-ink">৮/১০</p>
          <span className="rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-semibold text-success">+১২% উন্নতি</span>
        </div>
        <div className="mt-2 flex gap-0.5">
          {[1, 1, 1, 0, 1, 1, 0, 1, 1, 1].map((c, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${c ? "bg-success" : "bg-danger"}`} />
          ))}
        </div>
      </motion.div>

      {/* floating: AI tutor */}
      <motion.div
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.6, duration: 0.45 }}
        className="absolute -right-3 -top-6 hidden w-60 rounded-xl border border-line bg-surface p-3 shadow-float sm:block lg:-right-8"
      >
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-md bg-violet-soft text-violet">
            <Sparkles className="size-3.5" />
          </span>
          <p className="text-[11px] font-semibold text-ink">AI স্টাডি অ্যাসিস্ট্যান্ট</p>
        </div>
        <p className="mt-2 text-[10.5px] leading-relaxed text-ink-2">θ = 45° কোণে নিক্ষেপ করলে প্রক্ষেপকের পাল্লা সর্বোচ্চ হয়, কারণ sin 90° = 1।</p>
        <p className="mt-1.5 text-[9.5px] text-subtle">উৎস: পদার্থবিজ্ঞান · অধ্যায় ৩</p>
      </motion.div>
    </div>
  );
}
