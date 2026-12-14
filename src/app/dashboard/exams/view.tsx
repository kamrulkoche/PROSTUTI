"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { AlertTriangle, CalendarClock, CheckCircle2, ClipboardList, Clock, Eye, History, Info, Lock, PlayCircle, ShieldCheck, Timer, Trophy } from "lucide-react";
import { SubjectIcon } from "@/components/brand";
import { Badge, Button, Card, CardHeader, Field, PageHeader, Progress, Segmented, Select, Tabs } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { usePlan, useStore } from "@/lib/store";
import { useDate, useN, useT } from "@/lib/i18n";
import type { Difficulty, ExamConfig } from "@/lib/types";
import { cn, fmtDuration, timeAgo } from "@/lib/utils";

export default function ExamsView() {
  const t = useT();
  const n = useN();
  const d = useDate();
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const plan = usePlan();
  const lang = useStore((s) => s.lang);
  const subjects = useStore((s) => s.subjects).filter((s) => s.status === "published");
  const chapters = useStore((s) => s.chapters);
  const topics = useStore((s) => s.topics);
  const questions = useStore((s) => s.questions);
  const seen = useStore((s) => s.seenQuestionIds);
  const usage = useStore((s) => s.usage);
  const modelTests = useStore((s) => s.modelTests);
  const attempts = useStore((s) => s.attempts);
  const activeExam = useStore((s) => s.activeExam);
  const startExam = useStore((s) => s.startExam);

  const [tab, setTab] = useState<"custom" | "model" | "history">(params.get("tab") === "model" ? "model" : "custom");
  const [cfg, setCfg] = useState<ExamConfig>({
    subjectId: params.get("subject") ?? "physics",
    chapterId: params.get("chapter") ?? "all",
    topicId: "all",
    difficulty: "all",
    count: 10,
    durationMin: 12,
  });
  const [limitOpen, setLimitOpen] = useState(false);

  const chs = chapters.filter((c) => c.subjectId === cfg.subjectId && c.status === "published").sort((a, b) => a.order - b.order);
  const tps = topics.filter((x) => x.subjectId === cfg.subjectId && (cfg.chapterId === "all" || x.chapterId === cfg.chapterId) && x.status === "published");
  const pool = useMemo(
    () =>
      questions.filter(
        (q) =>
          q.status === "published" &&
          q.subjectId === cfg.subjectId &&
          (cfg.chapterId === "all" || q.chapterId === cfg.chapterId) &&
          (cfg.topicId === "all" || q.topicId === cfg.topicId) &&
          (cfg.difficulty === "all" || q.difficulty === cfg.difficulty),
      ),
    [questions, cfg],
  );
  const unseen = pool.filter((q) => !seen.includes(q.id)).length;
  const limitReached = usage.exams >= plan.examsPerDay;

  function begin(config: ExamConfig, fixed?: string[]) {
    if (activeExam) {
      toast(t("একটি পরীক্ষা ইতিমধ্যে চলছে", "An exam is already in progress"), { tone: "warning", body: t("আগে সেটি শেষ বা বাতিল করুন।", "Finish or cancel it first.") });
      router.push(`/dashboard/exams/${activeExam.id}`);
      return;
    }
    const r = startExam(config, fixed);
    if (!r.ok) {
      if (r.error === "limit") setLimitOpen(true);
      else toast(t("এই সেটিংসে কোনো অনুমোদিত প্রশ্ন নেই", "No approved questions for these settings"), { tone: "warning" });
      return;
    }
    router.push(`/dashboard/exams/${r.id}`);
  }

  const diffLabel: Record<string, string> = { all: t("সব", "All"), easy: t("সহজ", "Easy"), medium: t("মাঝারি", "Medium"), hard: t("কঠিন", "Hard") };

  return (
    <div>
      <PageHeader
        title={t("পরীক্ষা", "Exams")}
        subtitle={t("যাচাইকৃত প্রশ্নব্যাংক থেকে টপিক/অধ্যায়ভিত্তিক MCQ ও মডেল টেস্ট।", "Topic/chapter MCQs and model tests from the verified question bank.")}
        actions={
          <div className="flex min-w-[220px] items-center gap-3 rounded-xl border border-line bg-surface px-4 py-2.5">
            <ClipboardList className="size-4 text-primary" />
            <div className="flex-1">
              <div className="flex justify-between text-[12px]"><span className="text-muted">{t("আজকের পরীক্ষা", "Today's exams")}</span><b className="text-ink">{n(usage.exams)}/{n(plan.examsPerDay)}</b></div>
              <Progress value={(usage.exams / plan.examsPerDay) * 100} size="sm" tone={limitReached ? "danger" : "primary"} className="mt-1" />
            </div>
          </div>
        }
      />

      {activeExam && (
        <Card className="mb-6 flex flex-col gap-3 border-warning/40 bg-warning-soft p-4 sm:flex-row sm:items-center">
          <Timer className="size-5 shrink-0 text-warning" />
          <div className="flex-1">
            <p className="text-[14px] font-semibold text-ink">{t("অসমাপ্ত পরীক্ষা আছে", "You have an unfinished exam")}</p>
            <p className="text-[13px] text-muted">{activeExam.title} · {t(`${n(Object.keys(activeExam.answers).length)}/${n(activeExam.questionIds.length)} উত্তর সংরক্ষিত`, `${Object.keys(activeExam.answers).length}/${activeExam.questionIds.length} answers saved`)}</p>
          </div>
          <Button href={`/dashboard/exams/${activeExam.id}`} icon={<PlayCircle className="size-4" />}>{t("চালিয়ে যান", "Resume")}</Button>
        </Card>
      )}

      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { value: "custom", label: t("কাস্টম MCQ পরীক্ষা", "Custom MCQ test") },
          { value: "model", label: t("মডেল টেস্ট", "Model tests"), count: modelTests.filter((m) => m.status === "published" || m.status === "scheduled").length },
          { value: "history", label: t("পরীক্ষার ইতিহাস", "Exam history"), count: attempts.length },
        ]}
      />

      {tab === "custom" && (
        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Card className="p-5 sm:p-6">
            <p className="mb-3 text-[13px] font-medium text-ink-2">{t("বিষয় নির্বাচন করুন", "Choose a subject")}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {subjects.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setCfg({ ...cfg, subjectId: s.id, chapterId: "all", topicId: "all" })}
                  aria-pressed={cfg.subjectId === s.id}
                  className={cn("flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all", cfg.subjectId === s.id ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-line hover:border-line-strong")}
                >
                  <SubjectIcon icon={s.icon} color={s.color} size={30} />
                  <span className="truncate text-[13.5px] font-medium text-ink">{s.name}</span>
                </button>
              ))}
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label={t("অধ্যায়", "Chapter")}>
                <Select value={cfg.chapterId} onChange={(e) => setCfg({ ...cfg, chapterId: e.target.value, topicId: "all" })}>
                  <option value="all">{t("সব অধ্যায়", "All chapters")}</option>
                  {chs.map((c) => <option key={c.id} value={c.id}>{c.order}. {c.name}</option>)}
                </Select>
              </Field>
              <Field label={t("টপিক", "Topic")}>
                <Select value={cfg.topicId} onChange={(e) => setCfg({ ...cfg, topicId: e.target.value })}>
                  <option value="all">{t("সব টপিক", "All topics")}</option>
                  {tps.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                </Select>
              </Field>
              <Field label={t("কাঠিন্য", "Difficulty")} className="sm:col-span-2">
                <Segmented value={cfg.difficulty} onChange={(v) => setCfg({ ...cfg, difficulty: v as Difficulty | "all" })} options={(["all", "easy", "medium", "hard"] as const).map((v) => ({ value: v, label: diffLabel[v] }))} />
              </Field>
              <Field label={t("প্রশ্ন সংখ্যা", "Number of questions")}>
                <Segmented value={String(cfg.count)} onChange={(v) => setCfg({ ...cfg, count: Number(v), durationMin: Math.ceil(Number(v) * 1.2) })} options={["5", "10", "15", "20"].map((v) => ({ value: v, label: n(Number(v)) }))} />
              </Field>
              <Field label={t("সময় (মিনিট)", "Duration (minutes)")}>
                <Select value={cfg.durationMin} onChange={(e) => setCfg({ ...cfg, durationMin: Number(e.target.value) })}>
                  {Array.from(new Set([5, 6, 10, 12, 15, 18, 20, 24, 30, cfg.durationMin])).sort((a, b) => a - b).map((m) => <option key={m} value={m}>{n(m)} {t("মিনিট", "min")}</option>)}
                </Select>
              </Field>
            </div>

            <div className={cn("mt-6 flex items-start gap-3 rounded-xl px-4 py-3 text-[13.5px]", pool.length === 0 ? "bg-danger-soft" : pool.length < cfg.count ? "bg-warning-soft" : "bg-surface-2")}>
              {pool.length < cfg.count ? <AlertTriangle className={cn("mt-0.5 size-4 shrink-0", pool.length ? "text-warning" : "text-danger")} /> : <Info className="mt-0.5 size-4 shrink-0 text-primary" />}
              <p className="text-ink-2">
                {pool.length === 0
                  ? t("এই সেটিংসে কোনো অনুমোদিত প্রশ্ন নেই। অন্য অধ্যায়/কাঠিন্য বেছে নিন।", "No approved questions for these settings. Try another chapter or difficulty.")
                  : pool.length < cfg.count
                    ? t(`প্রশ্ন পুল সীমিত: মাত্র ${n(pool.length)}টি অনুমোদিত প্রশ্ন আছে, তাই পরীক্ষাটি ${n(pool.length)}টি প্রশ্নে হবে।`, `Limited pool: only ${pool.length} approved questions, so the exam will have ${pool.length}.`)
                    : t(`${n(pool.length)}টি অনুমোদিত প্রশ্ন পাওয়া গেছে — এর মধ্যে ${n(unseen)}টি আপনি আগে দেখেননি। নতুন প্রশ্ন অগ্রাধিকার পাবে।`, `${pool.length} approved questions found — ${unseen} you haven't seen. New questions are prioritised.`)}
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[12.5px] text-muted">
                {limitReached
                  ? t("আজকের পরীক্ষার সীমা শেষ — আগামীকাল আবার চেষ্টা করুন বা আপগ্রেড করুন।", "Daily limit reached — try tomorrow or upgrade.")
                  : t(`আজ আরও ${n(plan.examsPerDay - usage.exams)}টি পরীক্ষা দিতে পারবেন`, `${plan.examsPerDay - usage.exams} exams left today`)}
              </p>
              <Button size="lg" icon={limitReached ? <Lock className="size-4" /> : <PlayCircle className="size-4" />} disabled={pool.length === 0} onClick={() => begin(cfg)}>
                {t("পরীক্ষা শুরু করুন", "Start exam")}
              </Button>
            </div>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader title={t("পরীক্ষার নিয়ম", "Exam rules")} icon={<ShieldCheck className="size-4" />} />
              <ul className="space-y-3 p-5 text-[13.5px] text-ink-2">
                {[
                  [Timer, t("টাইমার শেষ হলে পরীক্ষা স্বয়ংক্রিয়ভাবে জমা হবে।", "The exam auto-submits when time runs out.")],
                  [CheckCircle2, t("প্রতিটি উত্তর সঙ্গে সঙ্গে অটোসেভ হয়; সংযোগ বিচ্ছিন্ন হলেও ফিরে এসে চালিয়ে যেতে পারবেন।", "Each answer autosaves; reconnect and continue if disconnected.")],
                  [Eye, t("জমা দেওয়ার আগে সঠিক উত্তর দেখানো হয় না।", "Correct answers stay hidden until you submit.")],
                  [Trophy, t("প্রতিটি সঠিক উত্তরে ১ নম্বর, ভুল উত্তরে নেগেটিভ মার্কিং নেই।", "1 mark per correct answer; no negative marking.")],
                ].map(([I, text], i) => {
                  const Icon = I as typeof Timer;
                  return <li key={i} className="flex gap-2.5"><Icon className="mt-0.5 size-4 shrink-0 text-primary" />{text as string}</li>;
                })}
              </ul>
            </Card>
            <Card className="p-5">
              <p className="text-[13px] text-muted">{t("কিবোর্ড শর্টকাট", "Keyboard shortcuts")}</p>
              <p className="mt-2 text-[13px] text-ink-2">{t("১–৪: উত্তর নির্বাচন · ← →: আগের/পরের · M: রিভিউ চিহ্ন", "1–4: choose · ← →: prev/next · M: mark for review")}</p>
            </Card>
          </div>
        </div>
      )}

      {tab === "model" && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {modelTests.filter((m) => m.status !== "draft").map((m) => {
            const s = subjects.find((x) => x.id === m.subjectId);
            const live = m.status === "published";
            const myAttempt = attempts.find((a) => a.config.modelTestId === m.id);
            return (
              <Card key={m.id} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {s && <SubjectIcon icon={s.icon} color={s.color} size={40} />}
                    <div>
                      <p className="text-[15px] font-semibold leading-snug text-ink">{m.title}</p>
                      <p className="text-[12.5px] text-muted">{s?.name}</p>
                    </div>
                  </div>
                  <Badge tone={live ? "success" : m.status === "closed" ? "neutral" : "info"} dot>{live ? t("চলমান", "Live") : m.status === "closed" ? t("বন্ধ", "Closed") : t("নির্ধারিত", "Scheduled")}</Badge>
                </div>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-muted">
                  <span className="flex items-center gap-1.5"><ClipboardList className="size-3.5" /> {t(`${n(m.questionIds.length)}টি প্রশ্ন`, `${m.questionIds.length} questions`)}</span>
                  <span className="flex items-center gap-1.5"><Clock className="size-3.5" /> {t(`${n(m.durationMin)} মিনিট`, `${m.durationMin} min`)}</span>
                  <span className="flex items-center gap-1.5"><CalendarClock className="size-3.5" /> {d(m.scheduledAt)}</span>
                </div>
                <p className="mt-2 text-[12px] text-subtle">{m.answerRelease === "instant" ? t("জমা দেওয়ার পরই উত্তর ও ব্যাখ্যা", "Answers & explanations right after submitting") : t("উত্তর প্রকাশ: পরীক্ষা বন্ধের পর", "Answers released after the test closes")} · {t(`${n(m.attempts)} জন অংশ নিয়েছে`, `${m.attempts} attempts`)}</p>
                <div className="mt-5 flex items-center gap-2 border-t border-line pt-4">
                  {live ? (
                    <Button size="sm" icon={<PlayCircle className="size-4" />} onClick={() => begin({ subjectId: m.subjectId, chapterId: "all", topicId: "all", difficulty: "all", count: m.questionIds.length, durationMin: m.durationMin, title: m.title, modelTestId: m.id }, m.questionIds)}>
                      {myAttempt ? t("আবার দিন", "Retake") : t("শুরু করুন", "Start")}
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" disabled>{t(`${d(m.scheduledAt, false)} থেকে`, `Opens ${d(m.scheduledAt, false)}`)}</Button>
                  )}
                  {myAttempt && <Button size="sm" variant="ghost" href={`/dashboard/results/${myAttempt.id}`}>{t(`আপনার স্কোর ${n(myAttempt.score)}/${n(myAttempt.total)}`, `Your score ${myAttempt.score}/${myAttempt.total}`)}</Button>}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "history" && (
        <Card className="mt-6">
          <ul className="divide-y divide-line">
            {attempts.map((a) => {
              const s = subjects.find((x) => x.id === a.subjectId);
              return (
                <li key={a.id}>
                  <Link href={`/dashboard/results/${a.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-surface-2/50">
                    <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl text-[13px] font-bold", a.accuracy >= 75 ? "bg-success-soft text-success" : a.accuracy >= 50 ? "bg-warning-soft text-warning" : "bg-danger-soft text-danger")}>{n(a.accuracy)}%</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14.5px] font-medium text-ink">{a.title}</p>
                      <p className="text-[12.5px] text-muted">{s?.name} · {timeAgo(a.submittedAt, lang)} · {fmtDuration(a.secondsSpent, lang)}</p>
                    </div>
                    <span className="text-[15px] font-semibold tabular-nums text-ink">{n(a.score)}/{n(a.total)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-line p-3 text-center"><Button href="/dashboard/results" variant="ghost" size="sm" icon={<History className="size-4" />}>{t("বিস্তারিত ফলাফল দেখুন", "See detailed results")}</Button></div>
        </Card>
      )}

      <Modal
        open={limitOpen}
        onClose={() => setLimitOpen(false)}
        title={t("আজকের পরীক্ষার সীমা শেষ", "Daily exam limit reached")}
        size="sm"
        footer={<><Button variant="outline" onClick={() => setLimitOpen(false)}>{t("ঠিক আছে", "OK")}</Button><Button href="/dashboard/membership">{t("প্ল্যান আপগ্রেড", "Upgrade plan")}</Button></>}
      >
        <p className="text-sm leading-relaxed text-muted">{t(`আপনার ${plan.name} প্ল্যানে দিনে ${n(plan.examsPerDay)}টি পরীক্ষা দেওয়া যায়। সীমা প্রতিদিন রাত ১২টায় নতুন করে শুরু হয়।`, `Your ${plan.nameEn} plan allows ${plan.examsPerDay} exams per day. The limit resets at midnight.`)}</p>
      </Modal>
    </div>
  );
}
