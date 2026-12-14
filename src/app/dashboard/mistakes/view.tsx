"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Brain, Calculator, CheckCircle2, Eye, Filter, MousePointerClick, PlayCircle, RotateCcw, Search, XCircle, Zap } from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select, Tabs } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import type { ErrorType, Mistake, MistakeStatus } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";

const ERROR_META: Record<ErrorType, { bn: string; en: string; icon: typeof Brain; cls: string; hintBn: string; hintEn: string }> = {
  conceptual: { bn: "ধারণাগত ভুল", en: "Conceptual", icon: Brain, cls: "bg-violet-soft text-violet", hintBn: "মূল ধারণা আবার পড়ুন", hintEn: "Re-read the core concept" },
  calculation: { bn: "হিসাবের ভুল", en: "Calculation", icon: Calculator, cls: "bg-info-soft text-info", hintBn: "ধাপে ধাপে হিসাব অনুশীলন করুন", hintEn: "Practise step-by-step working" },
  memory: { bn: "মনে রাখার ভুল", en: "Memory", icon: Zap, cls: "bg-warning-soft text-warning", hintBn: "নিয়মিত রিভিশন করুন", hintEn: "Revise regularly" },
  careless: { bn: "অসাবধানতার ভুল", en: "Careless", icon: MousePointerClick, cls: "bg-danger-soft text-danger", hintBn: "প্রশ্ন ধীরে পড়ুন", hintEn: "Read questions slowly" },
};
const STATUS_META: Record<MistakeStatus, { bn: string; en: string; tone: "danger" | "warning" | "success" }> = {
  new: { bn: "নতুন", en: "New", tone: "danger" },
  revising: { bn: "রিভিশন চলছে", en: "Revising", tone: "warning" },
  understood: { bn: "বুঝেছি", en: "Understood", tone: "success" },
};
const L = ["ক", "খ", "গ", "ঘ"];

export default function MistakesView() {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const router = useRouter();
  const lang = useStore((s) => s.lang);
  const mistakes = useStore((s) => s.mistakes);
  const questions = useStore((s) => s.questions);
  const subjects = useStore((s) => s.subjects);
  const chapters = useStore((s) => s.chapters);
  const topics = useStore((s) => s.topics);
  const { setMistakeType, setMistakeStatus, recordRetry, startExam } = useStore.getState();

  const [status, setStatus] = useState<"all" | MistakeStatus>("all");
  const [subj, setSubj] = useState("all");
  const [chap, setChap] = useState("all");
  const [topic, setTopic] = useState("all");
  const [etype, setEtype] = useState<"all" | ErrorType>("all");
  const [q, setQ] = useState("");
  const [retry, setRetry] = useState<Mistake | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const rows = useMemo(
    () =>
      mistakes
        .map((m) => ({ m, q: questions.find((x) => x.id === m.questionId) }))
        .filter((r): r is { m: Mistake; q: NonNullable<typeof r.q> } => !!r.q)
        .filter(
          ({ m, q: qq }) =>
            (status === "all" || m.status === status) &&
            (subj === "all" || qq.subjectId === subj) &&
            (chap === "all" || qq.chapterId === chap) &&
            (topic === "all" || qq.topicId === topic) &&
            (etype === "all" || m.errorType === etype) &&
            qq.text.toLowerCase().includes(q.toLowerCase()),
        ),
    [mistakes, questions, status, subj, chap, topic, etype, q],
  );

  const counts = (s: MistakeStatus) => mistakes.filter((m) => m.status === s).length;
  const typeCounts = (Object.keys(ERROR_META) as ErrorType[]).map((k) => ({ k, c: mistakes.filter((m) => m.errorType === k && m.status !== "understood").length }));
  const retryQ = retry ? questions.find((x) => x.id === retry.questionId) : null;
  const retryChecked = !!retry && (mistakes.find((x) => x.id === retry.id)?.retries ?? 0) > retry.retries;

  function practiceAll() {
    const ids = rows.filter((r) => r.m.status !== "understood").map((r) => r.q.id).slice(0, 20);
    if (!ids.length) return toast(t("অনুশীলনের জন্য কোনো ভুল প্রশ্ন নেই", "No mistakes to practise"), { tone: "info" });
    const r = startExam({ subjectId: rows[0].q.subjectId, chapterId: "all", topicId: "all", difficulty: "all", count: ids.length, durationMin: Math.max(5, Math.ceil(ids.length * 1.2)), title: t("Mistake Book রিভিশন টেস্ট", "Mistake Book revision test"), fromMistakes: true }, ids);
    if (!r.ok) return toast(r.error === "limit" ? t("আজকের পরীক্ষার সীমা শেষ", "Daily exam limit reached") : t("প্রশ্ন পাওয়া যায়নি", "No questions"), { tone: "warning" });
    router.push(`/dashboard/exams/${r.id}`);
  }

  function checkRetry() {
    if (!retry || !retryQ || pick === null) return;
    const ok = pick === retryQ.answer;
    recordRetry(retry.id, ok);
    toast(ok ? t("সঠিক! 🎉 এবার ‘বুঝেছি’ চিহ্নিত করতে পারেন।", "Correct! 🎉 You can mark it understood.") : t("এখনো ভুল — ব্যাখ্যাটি আবার পড়ুন।", "Still wrong — read the explanation again."), { tone: ok ? "success" : "warning" });
  }

  return (
    <div>
      <PageHeader
        title="Mistake Book"
        subtitle={t("পরীক্ষার ভুল প্রশ্ন স্বয়ংক্রিয়ভাবে এখানে জমা হয় — কারণ চিহ্নিত করুন, আবার চেষ্টা করুন, রিভিশন ট্র্যাক করুন।", "Wrong exam answers are saved here automatically — tag the cause, retry and track revision.")}
        actions={<Button icon={<PlayCircle className="size-4" />} onClick={practiceAll}>{t("ভুলগুলো দিয়ে পরীক্ষা", "Practise as exam")}</Button>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {typeCounts.map(({ k, c }) => {
          const M = ERROR_META[k];
          const I = M.icon;
          return (
            <button key={k} onClick={() => setEtype(etype === k ? "all" : k)} aria-pressed={etype === k} className={cn("rounded-2xl border bg-surface p-4 text-left transition-all hover:shadow-pop", etype === k ? "border-primary ring-1 ring-primary" : "border-line")}>
              <div className="flex items-center justify-between">
                <span className={cn("flex size-9 items-center justify-center rounded-xl", M.cls)}><I className="size-4.5" /></span>
                <span className="text-2xl font-bold text-ink">{n(c)}</span>
              </div>
              <p className="mt-2.5 text-[13.5px] font-semibold text-ink">{t(M.bn, M.en)}</p>
              <p className="text-[12px] text-muted">{t(M.hintBn, M.hintEn)}</p>
            </button>
          );
        })}
      </div>

      <Tabs
        className="mt-6"
        value={status}
        onChange={setStatus}
        options={[
          { value: "all", label: t("সব", "All"), count: mistakes.length },
          { value: "new", label: t("নতুন", "New"), count: counts("new") },
          { value: "revising", label: t("রিভিশন চলছে", "Revising"), count: counts("revising") },
          { value: "understood", label: t("বুঝেছি", "Understood"), count: counts("understood") },
        ]}
      />
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_170px_200px_200px]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("প্রশ্ন খুঁজুন", "Search questions")} className="pl-9" aria-label="Search" />
        </div>
        <Select value={subj} onChange={(e) => { setSubj(e.target.value); setChap("all"); setTopic("all"); }} aria-label="Subject">
          <option value="all">{t("সব বিষয়", "All subjects")}</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
        <Select value={chap} onChange={(e) => { setChap(e.target.value); setTopic("all"); }} aria-label="Chapter" disabled={subj === "all"}>
          <option value="all">{t("সব অধ্যায়", "All chapters")}</option>
          {chapters.filter((c) => c.subjectId === subj).map((c) => <option key={c.id} value={c.id}>{c.order}. {c.name}</option>)}
        </Select>
        <Select value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Topic" disabled={chap === "all"}>
          <option value="all">{t("সব টপিক", "All topics")}</option>
          {topics.filter((x) => x.chapterId === chap).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </Select>
      </div>
      {(etype !== "all" || subj !== "all" || q) && (
        <div className="mt-3 flex items-center gap-2 text-[13px] text-muted">
          <Filter className="size-3.5" /> {t(`${n(rows.length)}টি ফলাফল`, `${rows.length} results`)}
          <button className="font-medium text-primary hover:underline" onClick={() => { setEtype("all"); setSubj("all"); setChap("all"); setTopic("all"); setQ(""); }}>{t("ফিল্টার মুছুন", "Clear filters")}</button>
        </div>
      )}

      <div className="mt-4 space-y-3">
        {rows.map(({ m, q: qq }) => {
          const s = subjects.find((x) => x.id === qq.subjectId);
          const show = revealed.has(m.id);
          return (
            <Card key={m.id} className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12.5px] font-semibold" style={{ color: s?.color }}>{s?.name}</span>
                <span className="text-[12px] text-subtle">· {topics.find((x) => x.id === qq.topicId)?.name}</span>
                <span className="text-[12px] text-subtle">· {timeAgo(m.addedAt, lang)}</span>
                <span className="ml-auto"><Badge tone={STATUS_META[m.status].tone} dot>{t(STATUS_META[m.status].bn, STATUS_META[m.status].en)}</Badge></span>
              </div>
              <p className="mt-2.5 text-[15.5px] font-medium leading-relaxed text-ink">{qq.text}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
                <span className="flex items-center gap-1.5 rounded-lg bg-danger-soft px-2.5 py-1 text-ink-2"><XCircle className="size-3.5 text-danger" /> {t("আপনার উত্তর:", "Your answer:")} {m.selected === null ? t("উত্তর দেননি", "Skipped") : qq.options[m.selected]}</span>
                {show && <span className="flex items-center gap-1.5 rounded-lg bg-success-soft px-2.5 py-1 text-ink-2"><CheckCircle2 className="size-3.5 text-success" /> {qq.options[qq.answer]}</span>}
              </div>
              {show && <p className="mt-3 rounded-lg bg-surface-2 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink-2"><b className="text-ink">{t("ব্যাখ্যা: ", "Explanation: ")}</b>{qq.explanation}</p>}
              <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 lg:flex-row lg:items-center">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[12px] text-muted">{t("ভুলের কারণ:", "Cause:")}</span>
                  {(Object.keys(ERROR_META) as ErrorType[]).map((k) => (
                    <button key={k} onClick={() => setMistakeType(m.id, k)} aria-pressed={m.errorType === k} className={cn("rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors", m.errorType === k ? ERROR_META[k].cls + " ring-1 ring-current/30" : "bg-surface-2 text-muted hover:text-ink")}>
                      {t(ERROR_META[k].bn, ERROR_META[k].en)}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 lg:ml-auto">
                  <Button size="xs" variant="ghost" icon={<Eye className="size-3.5" />} onClick={() => setRevealed((r) => { const x = new Set(r); if (x.has(m.id)) x.delete(m.id); else x.add(m.id); return x; })}>{show ? t("উত্তর লুকান", "Hide answer") : t("উত্তর দেখুন", "Show answer")}</Button>
                  <Button size="xs" variant="outline" icon={<RotateCcw className="size-3.5" />} onClick={() => { setRetry(m); setPick(null); }}>{t("আবার চেষ্টা", "Retry")}{m.retries > 0 && ` · ${n(m.retries)}`}</Button>
                  {m.status !== "understood" ? (
                    <Button size="xs" variant="success" icon={<CheckCircle2 className="size-3.5" />} onClick={() => { setMistakeStatus(m.id, "understood"); toast(t("‘বুঝেছি’ হিসেবে চিহ্নিত", "Marked as understood")); }}>{t("বুঝেছি", "Understood")}</Button>
                  ) : (
                    <Button size="xs" variant="ghost" onClick={() => setMistakeStatus(m.id, "revising")}>{t("আবার রিভিশনে", "Back to revision")}</Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
        {!rows.length && <Card><EmptyState icon={<CheckCircle2 className="size-5" />} title={t("এই তালিকায় কোনো ভুল নেই", "No mistakes here")} body={t("পরীক্ষায় ভুল হলে প্রশ্নগুলো স্বয়ংক্রিয়ভাবে এখানে যোগ হবে।", "Questions you get wrong in exams are added here automatically.")} action={<Button href="/dashboard/exams">{t("পরীক্ষা দিন", "Take an exam")}</Button>} /></Card>}
      </div>

      <Modal
        open={!!retry}
        onClose={() => setRetry(null)}
        title={t("আবার চেষ্টা করুন", "Try again")}
        footer={
          retryChecked ? null : (
            <>
              <Button variant="outline" onClick={() => setRetry(null)}>{t("বন্ধ করুন", "Close")}</Button>
              <Button disabled={pick === null} onClick={checkRetry}>{t("উত্তর যাচাই", "Check answer")}</Button>
            </>
          )
        }
      >
        {retryQ && retry && (() => {
          const checked = retryChecked;
          return (
            <div>
              <p className="text-[15.5px] font-medium leading-relaxed text-ink">{retryQ.text}</p>
              <div className="mt-4 grid gap-2">
                {retryQ.options.map((o, i) => {
                  const right = checked && i === retryQ.answer;
                  const wrong = checked && i === pick && i !== retryQ.answer;
                  return (
                    <button key={i} disabled={checked} onClick={() => setPick(i)} className={cn("flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-[14.5px] transition-all", right ? "border-success/50 bg-success-soft" : wrong ? "border-danger/50 bg-danger-soft" : pick === i ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-line hover:bg-surface-2")}>
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[12px] font-semibold text-muted">{lang === "bn" ? L[i] : "ABCD"[i]}</span>
                      <span className="flex-1 text-ink">{o}</span>
                    </button>
                  );
                })}
              </div>
              {checked && (
                <div className="mt-4 space-y-3">
                  <p className="rounded-lg bg-surface-2 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink-2"><b className="text-ink">{t("ব্যাখ্যা: ", "Explanation: ")}</b>{retryQ.explanation}</p>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setRetry(null)}>{t("বন্ধ করুন", "Close")}</Button>
                    {pick === retryQ.answer && <Button variant="success" onClick={() => { setMistakeStatus(retry.id, "understood"); setRetry(null); toast(t("‘বুঝেছি’ হিসেবে চিহ্নিত", "Marked as understood")); }}>{t("বুঝেছি চিহ্নিত করুন", "Mark understood")}</Button>}
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
