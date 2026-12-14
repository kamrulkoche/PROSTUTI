"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlarmClock, ArrowRight, CalendarClock, ClipboardList, Clock, Flame, GraduationCap, ListChecks, Plus, Sparkles, Target, TrendingDown, Trophy, NotebookPen,
} from "lucide-react";
import { BarsChart, HBars } from "@/components/charts";
import { SubjectIcon } from "@/components/brand";
import { Badge, Button, Card, CardHeader, Checkbox, Progress, Segmented, StatCard } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { today, useStore } from "@/lib/store";
import { useAccuracyStats, useStudyTotals, useStudyWeek, useSubjectProgress, useWeakTopics } from "@/lib/selectors";
import { useDate, useN, useT } from "@/lib/i18n";
import { addDays, BN_WEEKDAYS, cn, daysBetween, EN_WEEKDAYS, fmtMinutes, greeting, parseISO, timeAgo } from "@/lib/utils";

const KIND_LABEL: Record<string, [string, string]> = { read: ["পড়া", "Read"], practice: ["অনুশীলন", "Practice"], revision: ["রিভিশন", "Revision"], exam: ["পরীক্ষা", "Exam"] };

export default function DashboardPage() {
  const t = useT();
  const n = useN();
  const d = useDate();
  const toast = useToast();
  const lang = useStore((s) => s.lang);
  const profile = useStore((s) => s.profile);
  const tasks = useStore((s) => s.tasks);
  const subjects = useStore((s) => s.subjects);
  const chapters = useStore((s) => s.chapters);
  const toggleTask = useStore((s) => s.toggleTask);
  const modelTests = useStore((s) => s.modelTests);
  const attempts = useStore((s) => s.attempts);
  const notes = useStore((s) => s.notes);
  const reminders = useStore((s) => s.reminders);
  const studyLog = useStore((s) => s.studyLog);
  const acc = useAccuracyStats();
  const totals = useStudyTotals();
  const week = useStudyWeek();
  const progress = useSubjectProgress();
  const weak = useWeakTopics(4);
  const [perfTab, setPerfTab] = useState<"accuracy" | "learning">("accuracy");

  const t0 = today();
  const todays = tasks.filter((x) => x.date === t0).sort((a, b) => a.start.localeCompare(b.start));
  const doneCount = todays.filter((x) => x.done).length;
  const missed = tasks.filter((x) => x.date < t0 && !x.done);
  const learningPct = progress.length ? Math.round(progress.reduce((a, p) => a + p.pct, 0) / progress.length) : 0;
  const daysLeft = daysBetween(t0, profile.examDate);
  const sub = (id: string) => subjects.find((s) => s.id === id);

  const weekData = week.map((w) => ({ day: (lang === "bn" ? BN_WEEKDAYS : EN_WEEKDAYS)[parseISO(w.date).getDay()], hours: +(w.minutes / 60).toFixed(1) }));
  const weekTotal = week.reduce((a, w) => a + w.minutes, 0);

  const upcoming = modelTests.filter((m) => (m.status === "published" || m.status === "scheduled") && m.scheduledAt >= addDays(t0, -1)).sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)).slice(0, 3);

  const heat = (() => {
    const start = addDays(t0, -34);
    return Array.from({ length: 35 }, (_, i) => {
      const date = addDays(start, i);
      return { date, m: studyLog[date] ?? 0 };
    });
  })();

  const activity = (() => {
    const a = attempts.slice(0, 3).map((x) => ({ at: x.submittedAt, icon: <Trophy className="size-4" />, tone: "bg-success-soft text-success", text: t(`“${x.title}” — ${n(x.correct)}/${n(x.total)} সঠিক`, `“${x.title}” — ${x.correct}/${x.total} correct`), href: `/dashboard/results/${x.id}` }));
    const b = notes.slice(0, 2).map((x) => ({ at: x.updatedAt, icon: <NotebookPen className="size-4" />, tone: "bg-violet-soft text-violet", text: t(`নোট আপডেট: ${x.title}`, `Note updated: ${x.title}`), href: "/dashboard/notes" }));
    return [...a, ...b].sort((x, y) => y.at.localeCompare(x.at)).slice(0, 5);
  })();

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[13px] font-medium text-muted">{d(t0)}</p>
          <h1 className="mt-1 text-[24px] font-bold tracking-tight text-ink sm:text-[28px]">
            {greeting(lang)}, {profile.firstName}! 👋
          </h1>
          <p className="mt-1 text-[15px] text-muted">{t("আজকের প্রস্তুতি শুরু হোক নতুন উদ্যমে।", "Let today's preparation start with fresh energy.")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-[13px]">
            <CalendarClock className="size-4 text-primary" />
            <span className="text-muted">{t("পরীক্ষা", "Exam")}</span>
            <b className="font-semibold text-ink">{t(`${n(daysLeft)} দিন বাকি`, `${daysLeft} days left`)}</b>
          </span>
          <Button href="/dashboard/exams" icon={<ClipboardList className="size-4" />}>
            {t("পরীক্ষা দিন", "Take an exam")}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label={t("স্টাডি স্ট্রিক", "Study streak")} value={t(`${n(totals.streak)} দিন`, `${totals.streak} days`)} icon={<Flame className="size-4" />} tone="warning" foot={t("দিনে ≥১৫ মিনিট পড়লে গণনা", "Counts days with ≥15 min")} />
        <StatCard label={t("মোট পড়ার সময়", "Total study time")} value={t(`${n(Math.round(totals.totalMin / 60))} ঘণ্টা`, `${Math.round(totals.totalMin / 60)} hrs`)} icon={<Clock className="size-4" />} tone="primary" foot={t(`আজ ${fmtMinutes(totals.todayMin, "bn")}`, `Today ${fmtMinutes(totals.todayMin, "en")}`)} />
        <StatCard label={t("সমাধানকৃত প্রশ্ন", "Questions solved")} value={n(acc.attempted)} icon={<ListChecks className="size-4" />} tone="violet" foot={t(`${n(attempts.length)}টি পরীক্ষায়`, `across ${attempts.length} exams`)} />
        <StatCard label={t("গড় নির্ভুলতা", "Average accuracy")} value={`${n(acc.accuracy)}%`} icon={<Target className="size-4" />} tone="success" foot={t(`${n(acc.correct)}টি সঠিক উত্তর`, `${acc.correct} correct answers`)} />
        <div className="col-span-2 md:col-span-1">
          <StatCard label={t("শেখার অগ্রগতি", "Learning progress")} value={`${n(learningPct)}%`} icon={<GraduationCap className="size-4" />} tone="info" foot={<Progress value={learningPct} size="sm" tone="primary" className="mt-1.5" />} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          {/* Mission */}
          <Card>
            <CardHeader
              title={t("আজকের স্টাডি মিশন", "Today's study mission")}
              subtitle={t(`${n(todays.length)}টির মধ্যে ${n(doneCount)}টি সম্পন্ন`, `${doneCount} of ${todays.length} completed`)}
              action={
                <Button href="/dashboard/study-plan" variant="ghost" size="sm" icon={<Plus className="size-4" />}>
                  {t("টাস্ক যোগ", "Add task")}
                </Button>
              }
            />
            <div className="px-5 pt-3">
              <Progress value={todays.length ? (doneCount / todays.length) * 100 : 0} tone="success" />
            </div>
            {missed.length > 0 && (
              <Link href="/dashboard/study-plan" className="mx-5 mt-4 flex items-center justify-between gap-3 rounded-lg border border-warning/25 bg-warning-soft px-3.5 py-2.5 text-[13px]">
                <span className="flex items-center gap-2 text-ink">
                  <AlarmClock className="size-4 text-warning" />
                  {t(`${n(missed.length)}টি টাস্ক মিস হয়েছে`, `${missed.length} missed tasks`)}
                </span>
                <span className="font-semibold text-warning">{t("পুনঃনির্ধারণ করুন →", "Reschedule →")}</span>
              </Link>
            )}
            <ul className="divide-y divide-line px-2 py-2">
              {todays.map((task) => {
                const s = sub(task.subjectId);
                const ch = chapters.find((c) => c.id === task.chapterId);
                return (
                  <li key={task.id} className="flex items-center gap-3.5 rounded-lg px-3 py-3">
                    <Checkbox
                      checked={task.done}
                      label={task.title}
                      onChange={() => {
                        toggleTask(task.id);
                        if (!task.done) toast(t("দারুণ! টাস্ক সম্পন্ন ✅", "Nice! Task completed ✅"), { body: t(`${fmtMinutes(task.minutes, "bn")} পড়ার সময় যোগ হয়েছে`, `${task.minutes} min added to today`) });
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-[14.5px] font-medium", task.done ? "text-subtle line-through" : "text-ink")}>{task.title}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12.5px] text-muted">
                        <span style={{ color: s?.color }} className="font-medium">{s?.name}</span>
                        {ch && <span>· {ch.name}</span>}
                      </p>
                    </div>
                    <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                      <span className="text-[12.5px] font-medium tabular-nums text-ink-2">{n(task.start)}</span>
                      <span className="text-[11.5px] text-muted">{fmtMinutes(task.minutes, lang)}</span>
                    </div>
                    <Badge tone={task.done ? "success" : task.kind === "exam" ? "warning" : task.kind === "revision" ? "violet" : "neutral"} className="hidden md:inline-flex">
                      {task.done ? t("সম্পন্ন", "Done") : t(...KIND_LABEL[task.kind])}
                    </Badge>
                  </li>
                );
              })}
              {todays.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">{t("আজকের জন্য কোনো টাস্ক নেই।", "No tasks for today.")}</li>}
            </ul>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title={t("সাপ্তাহিক পড়ার সময়", "Weekly study hours")} subtitle={t(`গত ৭ দিনে মোট ${fmtMinutes(weekTotal, "bn")}`, `${fmtMinutes(weekTotal, "en")} in the last 7 days`)} />
              <div className="px-3 pb-4 pt-2">
                <BarsChart data={weekData} xKey="day" bars={[{ key: "hours", name: t("ঘণ্টা", "Hours"), color: "var(--c1)" }]} unit={t(" ঘ", "h")} height={200} highlightLast />
              </div>
            </Card>
            <Card>
              <CardHeader
                title={t("বিষয়ভিত্তিক পারফরম্যান্স", "Subject performance")}
                action={<Segmented size="sm" value={perfTab} onChange={setPerfTab} options={[{ value: "accuracy", label: t("নির্ভুলতা", "Accuracy") }, { value: "learning", label: t("অগ্রগতি", "Progress") }]} />}
              />
              <div className="px-5 pb-5 pt-4">
                {perfTab === "accuracy" ? (
                  <HBars rows={subjects.filter((s) => acc.pct(acc.bySubject[s.id]) !== null).map((s) => ({ label: s.name, value: acc.pct(acc.bySubject[s.id])!, color: s.color, sub: t(`${n(acc.bySubject[s.id].a)} প্রশ্ন`, `${acc.bySubject[s.id].a} Qs`) }))} />
                ) : (
                  <HBars rows={progress.map((p) => ({ label: p.subject.name, value: p.pct, color: p.subject.color, sub: t(`${n(p.completed)}/${n(p.total)} লেসন`, `${p.completed}/${p.total} lessons`) }))} />
                )}
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader title={t("শেখার অগ্রগতি", "Learning progress")} subtitle={t("বিষয় ধরে পড়া চালিয়ে যান", "Continue where you left off")} action={<Button href="/dashboard/subjects" variant="ghost" size="sm">{t("সব বিষয়", "All subjects")} <ArrowRight className="size-3.5" /></Button>} />
            <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
              {progress.map((p) => (
                <Link key={p.subject.id} href={`/dashboard/subjects/${p.subject.id}`} className="group rounded-xl border border-line p-4 transition-colors hover:border-primary-line hover:bg-surface-2/50">
                  <div className="flex items-center gap-3">
                    <SubjectIcon icon={p.subject.icon} color={p.subject.color} size={36} />
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-ink">{p.subject.name}</p>
                      <p className="text-[12px] text-muted">{t(`${n(p.chaptersDone)}/${n(p.chapters)} অধ্যায় সম্পন্ন`, `${p.chaptersDone}/${p.chapters} chapters done`)}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2.5">
                    <Progress value={p.pct} size="sm" />
                    <span className="text-xs font-semibold tabular-nums text-ink-2">{n(p.pct)}%</span>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </div>

        {/* Right rail */}
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title={t("আসন্ন পরীক্ষা", "Upcoming exams")} action={<Link href="/dashboard/exams" className="text-[12.5px] font-medium text-primary hover:underline">{t("সব", "All")}</Link>} />
            <ul className="space-y-2 p-4">
              {upcoming.map((m) => {
                const s = sub(m.subjectId)!;
                const live = m.status === "published";
                return (
                  <li key={m.id}>
                    <Link href="/dashboard/exams" className="flex items-center gap-3 rounded-xl border border-line p-3 hover:bg-surface-2/60">
                      <div className="flex w-11 shrink-0 flex-col items-center rounded-lg bg-surface-2 py-1">
                        <span className="text-[16px] font-bold leading-tight text-ink">{n(parseISO(m.scheduledAt).getDate())}</span>
                        <span className="text-[10px] text-muted">{d(m.scheduledAt, false).split(" ")[1]?.slice(0, 4)}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-medium text-ink">{m.title}</p>
                        <p className="text-[12px] text-muted">
                          {s.name} · {t(`${n(m.questionIds.length)} প্রশ্ন · ${n(m.durationMin)} মিনিট`, `${m.questionIds.length} Qs · ${m.durationMin} min`)}
                        </p>
                      </div>
                      <Badge tone={live ? "success" : "neutral"}>{live ? t("চলমান", "Live") : t("নির্ধারিত", "Scheduled")}</Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card>
            <CardHeader title={t("স্ট্রিক ক্যালেন্ডার", "Streak calendar")} subtitle={t("গত ৫ সপ্তাহ", "Last 5 weeks")} icon={<Flame className="size-4 text-warning" />} />
            <div className="p-5">
              <div className="grid grid-cols-7 gap-1.5">
                {(lang === "bn" ? BN_WEEKDAYS : EN_WEEKDAYS).map((w, i) => (
                  <span key={w} className="text-center text-[10px] text-subtle">
                    {(lang === "bn" ? BN_WEEKDAYS : EN_WEEKDAYS)[(parseISO(heat[0].date).getDay() + i) % 7]}
                  </span>
                ))}
                {heat.map((h) => {
                  const lvl = h.m === 0 ? 0 : h.m < 60 ? 1 : h.m < 120 ? 2 : h.m < 180 ? 3 : 4;
                  const bg = ["var(--surface-3)", "color-mix(in oklab, var(--success) 28%, var(--surface))", "color-mix(in oklab, var(--success) 50%, var(--surface))", "color-mix(in oklab, var(--success) 75%, var(--surface))", "var(--success)"][lvl];
                  return (
                    <span
                      key={h.date}
                      title={`${d(h.date, false)} · ${fmtMinutes(h.m, lang)}`}
                      className={cn("aspect-square rounded-[5px]", h.date === t0 && "ring-2 ring-primary ring-offset-1 ring-offset-surface")}
                      style={{ background: bg }}
                    />
                  );
                })}
              </div>
              <div className="mt-3 flex items-center justify-end gap-1.5 text-[10.5px] text-subtle">
                {t("কম", "Less")}
                {[0, 1, 2, 3, 4].map((l) => (
                  <span key={l} className="size-2.5 rounded-sm" style={{ background: ["var(--surface-3)", "color-mix(in oklab, var(--success) 28%, var(--surface))", "color-mix(in oklab, var(--success) 50%, var(--surface))", "color-mix(in oklab, var(--success) 75%, var(--surface))", "var(--success)"][l] }} />
                ))}
                {t("বেশি", "More")}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title={t("দুর্বল টপিক", "Weak topics")} icon={<TrendingDown className="size-4 text-danger" />} action={<Link href="/dashboard/progress" className="text-[12.5px] font-medium text-primary hover:underline">{t("বিশ্লেষণ", "Analysis")}</Link>} />
            <ul className="divide-y divide-line px-5 py-2">
              {weak.map((w) => (
                <li key={w.topic.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-medium text-ink">{w.topic.name}</p>
                    <p className="text-[12px] text-muted">{w.subject.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold tabular-nums text-danger">{n(w.accuracy)}%</span>
                    <Link href={`/dashboard/lessons/${w.topic.id}-lesson`} className="rounded-md bg-primary-soft px-2 py-1 text-[11.5px] font-semibold text-primary hover:bg-primary-line/60">
                      {t("রিভিশন", "Revise")}
                    </Link>
                  </div>
                </li>
              ))}
              {weak.length === 0 && <li className="py-6 text-center text-sm text-muted">{t("দারুণ! কোনো দুর্বল টপিক নেই।", "Great! No weak topics.")}</li>}
            </ul>
          </Card>

          <Card className="p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <AlarmClock className="size-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-ink">{t("দৈনিক রিমাইন্ডার", "Daily reminder")}</p>
                <p className="mt-0.5 text-[13px] text-muted">
                  {t(`প্রতিদিন ${n(reminders.dailyTime)}-এ পড়ার রিমাইন্ডার`, `Study reminder every day at ${reminders.dailyTime}`)}
                  {" · "}
                  {[reminders.push && t("পুশ", "Push"), reminders.email && t("ইমেইল", "Email")].filter(Boolean).join(", ") || t("বন্ধ", "Off")}
                </p>
                <Link href="/dashboard/settings" className="mt-2 inline-block text-[12.5px] font-semibold text-primary hover:underline">
                  {t("রিমাইন্ডার পরিবর্তন →", "Change reminders →")}
                </Link>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title={t("সাম্প্রতিক কার্যক্রম", "Recent activity")} />
            <ul className="space-y-1 p-3">
              {activity.map((a, i) => (
                <li key={i}>
                  <Link href={a.href} className="flex items-start gap-3 rounded-lg p-2 hover:bg-surface-2">
                    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", a.tone)}>{a.icon}</span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 block text-[13px] text-ink-2">{a.text}</span>
                      <span className="text-[11.5px] text-subtle">{timeAgo(a.at, lang)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Link href="/dashboard/ai-tutor" className="flex items-center gap-3 rounded-[14px] border border-violet/25 bg-violet-soft p-4 transition-colors hover:border-violet/50">
            <span className="flex size-10 items-center justify-center rounded-xl bg-violet text-white">
              <Sparkles className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-ink">{t("কোনো টপিক বুঝতে সমস্যা?", "Stuck on a topic?")}</p>
              <p className="text-[12.5px] text-muted">{t("AI স্টাডি অ্যাসিস্ট্যান্টকে জিজ্ঞেস করুন", "Ask the AI study assistant")}</p>
            </div>
            <ArrowRight className="size-4 text-violet" />
          </Link>
        </div>
      </div>
    </div>
  );
}
