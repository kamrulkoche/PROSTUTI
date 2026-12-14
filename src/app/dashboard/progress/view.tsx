"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Activity, ArrowRight, Clock, Download, Flame, Gauge, Target, TrendingDown } from "lucide-react";
import { BarsChart, HBars, TrendChart } from "@/components/charts";
import { SubjectIcon } from "@/components/brand";
import { Badge, Button, Card, CardHeader, EmptyState, PageHeader, Progress, Ring, Segmented, Select, StatCard } from "@/components/ui/primitives";
import { usePlan, useStore } from "@/lib/store";
import { useAccuracyStats, usePreparationScore, useStudyTotals, useStudyWeek, useSubjectProgress, useWeakTopics } from "@/lib/selectors";
import { useDate, useN, useT } from "@/lib/i18n";
import { BN_WEEKDAYS, EN_WEEKDAYS, downloadText, fmtMinutes, parseISO } from "@/lib/utils";

export default function ProgressView() {
  const t = useT();
  const n = useN();
  const d = useDate();
  const plan = usePlan();
  const lang = useStore((s) => s.lang);
  const attempts = useStore((s) => s.attempts);
  const chapters = useStore((s) => s.chapters);
  const subjects = useStore((s) => s.subjects);
  const prep = usePreparationScore();
  const acc = useAccuracyStats();
  const totals = useStudyTotals();
  const progress = useSubjectProgress();
  const weak = useWeakTopics(6);
  const [weekOffset, setWeekOffset] = useState<"0" | "1">("0");
  const week = useStudyWeek(Number(weekOffset));
  const [chSubject, setChSubject] = useState("physics");
  const detailed = plan.reports === "detailed";

  const weekData = week.map((w) => ({ day: (lang === "bn" ? BN_WEEKDAYS : EN_WEEKDAYS)[parseISO(w.date).getDay()], hours: Math.round((w.minutes / 60) * 10) / 10 }));
  const weekTotal = week.reduce((a, b) => a + b.minutes, 0);

  const trend = useMemo(
    () => [...attempts].reverse().map((a, i) => ({ x: n(i + 1), accuracy: a.accuracy })),
    [attempts, n],
  );

  const subjRows = progress.map((p) => ({ label: p.subject.name, value: acc.pct(acc.bySubject[p.subject.id]) ?? 0, color: p.subject.color, sub: acc.bySubject[p.subject.id] ? t(`${n(acc.bySubject[p.subject.id].a)} প্রশ্ন`, `${acc.bySubject[p.subject.id].a} Qs`) : t("পরীক্ষা নেই", "No exams") }));
  const chRows = chapters
    .filter((c) => c.subjectId === chSubject && c.status === "published")
    .sort((a, b) => a.order - b.order)
    .map((c) => ({ label: `${n(c.order)}. ${c.name}`, value: acc.pct(acc.byChapter[c.id]) ?? 0, color: subjects.find((s) => s.id === chSubject)?.color ?? "var(--c1)", sub: acc.byChapter[c.id] ? `${n(acc.byChapter[c.id].c)}/${n(acc.byChapter[c.id].a)}` : "—" }));

  function exportReport() {
    const rows = [
      ["Metric", "Value"],
      ["Preparation score", String(prep.score)],
      ["Accuracy %", String(acc.accuracy)],
      ["Questions attempted", String(acc.attempted)],
      ["Study hours (total)", String(Math.round(totals.totalMin / 60))],
      ["Current streak (days)", String(totals.streak)],
      [],
      ["Exam", "Date", "Score", "Total", "Accuracy %"],
      ...attempts.map((a) => [a.title, a.submittedAt.slice(0, 10), String(a.score), String(a.total), String(a.accuracy)]),
    ];
    downloadText("prostuti-progress-report.csv", rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n"));
  }

  const scoreLabel = prep.score >= 75 ? t("চমৎকার", "Excellent") : prep.score >= 55 ? t("ভালো পথে", "On track") : t("আরও মনোযোগ দরকার", "Needs focus");

  return (
    <div>
      <PageHeader
        title={t("অগ্রগতি রিপোর্ট", "Progress report")}
        subtitle={t("পড়াশোনার সময়, নির্ভুলতা, বিষয় ও অধ্যায়ভিত্তিক পারফরম্যান্স এবং দুর্বল টপিক।", "Study time, accuracy, subject & chapter performance and weak topics.")}
        actions={<Button variant="outline" icon={<Download className="size-4" />} onClick={exportReport}>{t("CSV এক্সপোর্ট", "Export CSV")}</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="p-6">
          <div className="flex items-center gap-2 text-[13.5px] font-semibold text-ink"><Gauge className="size-4 text-primary" /> {t("সামগ্রিক প্রস্তুতি স্কোর", "Overall preparation score")}</div>
          <div className="mt-5 flex justify-center">
            <Ring value={prep.score} size={168} stroke={13}>
              <div className="text-center">
                <p className="text-[44px] font-bold leading-none text-ink">{n(prep.score)}</p>
                <p className="mt-1 text-[12.5px] text-muted">/ {n(100)}</p>
              </div>
            </Ring>
          </div>
          <p className="mt-3 text-center"><Badge tone={prep.score >= 75 ? "success" : prep.score >= 55 ? "primary" : "warning"}>{scoreLabel}</Badge></p>
          <div className="mt-6 space-y-3.5">
            {[
              [t("নির্ভুলতা", "Accuracy"), prep.parts.accuracy, 40, "primary"],
              [t("লেসন অগ্রগতি", "Learning progress"), prep.parts.learning, 25, "violet"],
              [t("নিয়মিততা (১৪ দিন)", "Consistency (14 days)"), prep.parts.consistency, 20, "success"],
              [t("টাস্ক সম্পন্ন", "Task completion"), prep.parts.completion, 15, "warning"],
            ].map(([l, v, w, tone]) => (
              <div key={l as string}>
                <div className="mb-1 flex justify-between text-[12.5px]"><span className="text-ink-2">{l as string} <span className="text-subtle">· {t("ওজন", "weight")} {n(w as number)}%</span></span><b className="tabular-nums text-ink">{n(v as number)}%</b></div>
                <Progress value={v as number} size="sm" tone={tone as "primary"} />
              </div>
            ))}
          </div>
        </Card>

        <div className="min-w-0 space-y-6">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard label={t("মোট পড়াশোনা", "Total study")} value={fmtMinutes(totals.totalMin, lang)} icon={<Clock className="size-4" />} />
            <StatCard label={t("গড় নির্ভুলতা", "Avg. accuracy")} value={`${n(acc.accuracy)}%`} icon={<Target className="size-4" />} tone="success" foot={t(`${n(acc.attempted)}টি উত্তরের উপর`, `over ${acc.attempted} answers`)} />
            <StatCard label={t("স্টাডি স্ট্রিক", "Study streak")} value={t(`${n(totals.streak)} দিন`, `${totals.streak} days`)} icon={<Flame className="size-4" />} tone="warning" />
            <StatCard label={t("পরীক্ষা দিয়েছেন", "Exams taken")} value={n(attempts.length)} icon={<Activity className="size-4" />} tone="violet" />
          </div>
          <Card>
            <CardHeader
              title={t("সাপ্তাহিক পড়াশোনার সময়", "Weekly study hours")}
              subtitle={t(`এই সপ্তাহে মোট ${fmtMinutes(weekTotal, "bn")}`, `${fmtMinutes(weekTotal, "en")} this week`)}
              action={<Segmented size="sm" value={weekOffset} onChange={setWeekOffset} options={[{ value: "0", label: t("এই সপ্তাহ", "This week") }, { value: "1", label: t("গত সপ্তাহ", "Last week") }]} />}
            />
            <div className="px-3 pb-4 pt-2"><BarsChart data={weekData} xKey="day" bars={[{ key: "hours", name: t("ঘণ্টা", "Hours"), color: "var(--c1)" }]} unit={t(" ঘ", "h")} highlightLast={weekOffset === "0"} height={210} /></div>
          </Card>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title={t("নির্ভুলতার ধারা", "Accuracy trend")} subtitle={t("প্রতিটি পরীক্ষার নির্ভুলতা, পুরনো থেকে নতুন", "Accuracy of each exam, oldest to newest")} />
          <div className="px-3 pb-4 pt-2">{trend.length ? <TrendChart data={trend} xKey="x" lines={[{ key: "accuracy", name: t("নির্ভুলতা", "Accuracy"), color: "var(--c1)" }]} unit="%" domain={[0, 100]} height={230} /> : <EmptyState icon={<Target className="size-5" />} title={t("এখনো কোনো পরীক্ষা নেই", "No exams yet")} />}</div>
        </Card>
        <Card>
          <CardHeader title={t("বিষয়ভিত্তিক পারফরম্যান্স", "Subject-wise performance")} subtitle={t("পরীক্ষায় নির্ভুলতা", "Exam accuracy")} />
          <div className="p-5"><HBars rows={subjRows} /></div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader
            title={t("অধ্যায়ভিত্তিক পারফরম্যান্স", "Chapter-wise performance")}
            subtitle={detailed ? t("কোন অধ্যায়ে বেশি ভুল হচ্ছে দেখুন", "See where you lose marks") : t("বিস্তারিত রিপোর্ট স্ট্যান্ডার্ড/প্রিমিয়ামে", "Detailed reports on Standard/Premium")}
            action={detailed && <Select value={chSubject} onChange={(e) => setChSubject(e.target.value)} className="h-9 w-40 text-[13px]" aria-label="Subject">{subjects.filter((s) => s.status === "published").map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>}
          />
          <div className="p-5">
            {detailed ? <HBars rows={chRows} /> : (
              <div className="rounded-xl border border-dashed border-line-strong p-6 text-center">
                <p className="text-sm text-muted">{t("ফ্রি প্ল্যানে বেসিক রিপোর্ট দেখানো হয়। অধ্যায়ভিত্তিক বিশ্লেষণ পেতে আপগ্রেড করুন।", "The Free plan shows basic reports. Upgrade for chapter-level analysis.")}</p>
                <Button href="/dashboard/membership" size="sm" className="mt-3">{t("আপগ্রেড", "Upgrade")}</Button>
              </div>
            )}
          </div>
        </Card>
        <Card>
          <CardHeader title={t("দুর্বল টপিক", "Weak topics")} subtitle={t("৭০% এর নিচে নির্ভুলতা", "Below 70% accuracy")} icon={<TrendingDown className="size-4" />} />
          <ul className="divide-y divide-line">
            {weak.map((w) => (
              <li key={w.topic.id} className="flex items-center gap-3 px-5 py-3">
                <SubjectIcon icon={w.subject.icon} color={w.subject.color} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-ink">{w.topic.name}</p>
                  <p className="text-[12px] text-muted">{w.subject.name} · {t(`${n(w.attempted)}টি প্রশ্নে ${n(w.accuracy)}%`, `${w.accuracy}% over ${w.attempted} Qs`)}</p>
                </div>
                <Button href={`/dashboard/exams?subject=${w.subject.id}&chapter=${w.topic.chapterId}`} size="xs" variant="soft">{t("অনুশীলন", "Practice")}</Button>
              </li>
            ))}
            {!weak.length && <li className="px-5 py-8 text-center text-sm text-muted">{t("দারুণ! কোনো দুর্বল টপিক নেই 🎉", "Great — no weak topics 🎉")}</li>}
          </ul>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title={t("লেসন অগ্রগতি", "Learning progress")} subtitle={t("প্রতিটি বিষয়ে সম্পন্ন কনটেন্ট", "Completed content per subject")} />
        <div className="grid gap-x-8 gap-y-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
          {progress.map((p) => (
            <Link key={p.subject.id} href={`/dashboard/subjects/${p.subject.id}`} className="group flex items-center gap-3">
              <SubjectIcon icon={p.subject.icon} color={p.subject.color} size={36} />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex justify-between text-[13px]"><span className="font-medium text-ink group-hover:text-primary">{p.subject.name}</span><span className="tabular-nums text-muted">{n(p.pct)}%</span></div>
                <Progress value={p.pct} size="sm" />
              </div>
            </Link>
          ))}
        </div>
      </Card>

      <Card className="mt-6">
        <CardHeader title={t("পরীক্ষার ইতিহাস", "Exam history")} action={<Button href="/dashboard/results" size="xs" variant="ghost">{t("সব দেখুন", "View all")} <ArrowRight className="size-3.5" /></Button>} />
        <ul className="divide-y divide-line">
          {attempts.slice(0, 5).map((a) => (
            <li key={a.id}>
              <Link href={`/dashboard/results/${a.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2/50">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-ink">{a.title}</p>
                  <p className="text-[12px] text-muted">{d(a.submittedAt.slice(0, 10))}</p>
                </div>
                <Badge tone={a.accuracy >= 75 ? "success" : a.accuracy >= 50 ? "warning" : "danger"}>{n(a.accuracy)}%</Badge>
                <span className="w-14 text-right text-[14px] font-semibold tabular-nums text-ink">{n(a.score)}/{n(a.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
