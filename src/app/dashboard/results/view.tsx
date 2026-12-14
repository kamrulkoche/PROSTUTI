"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, ClipboardList, Clock, Search, Target, Trophy } from "lucide-react";
import { TrendChart } from "@/components/charts";
import { Badge, Button, Card, CardHeader, EmptyState, Input, PageHeader, Select, StatCard } from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import { useDate, useN, useT } from "@/lib/i18n";
import { cn, fmtDuration } from "@/lib/utils";

export default function ResultsView() {
  const t = useT();
  const n = useN();
  const d = useDate();
  const lang = useStore((s) => s.lang);
  const attempts = useStore((s) => s.attempts);
  const subjects = useStore((s) => s.subjects);
  const [q, setQ] = useState("");
  const [subj, setSubj] = useState("all");
  const list = attempts.filter((a) => (subj === "all" || a.subjectId === subj) && a.title.toLowerCase().includes(q.toLowerCase()));
  const best = attempts.reduce((m, a) => Math.max(m, a.accuracy), 0);
  const avg = attempts.length ? Math.round(attempts.reduce((s, a) => s + a.accuracy, 0) / attempts.length) : 0;
  const totalTime = attempts.reduce((s, a) => s + a.secondsSpent, 0);

  const trend = useMemo(
    () => [...attempts].reverse().map((a, i) => ({ x: `#${n(i + 1)}`, accuracy: a.accuracy, label: a.title })),
    [attempts, n],
  );

  return (
    <div>
      <PageHeader title={t("ফলাফল ও পরীক্ষার ইতিহাস", "Results & exam history")} subtitle={t("প্রতিটি পরীক্ষার স্কোর, নির্ভুলতা, সময় এবং ব্যাখ্যাসহ রিভিউ।", "Score, accuracy, time and an explained review for every exam.")} actions={<Button href="/dashboard/exams" icon={<ClipboardList className="size-4" />}>{t("নতুন পরীক্ষা", "New exam")}</Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={t("মোট পরীক্ষা", "Total exams")} value={n(attempts.length)} icon={<ClipboardList className="size-4" />} />
        <StatCard label={t("গড় নির্ভুলতা", "Average accuracy")} value={`${n(avg)}%`} icon={<Target className="size-4" />} tone="success" />
        <StatCard label={t("সেরা নির্ভুলতা", "Best accuracy")} value={`${n(best)}%`} icon={<Trophy className="size-4" />} tone="warning" />
        <StatCard label={t("মোট পরীক্ষার সময়", "Total exam time")} value={fmtDuration(totalTime, lang)} icon={<Clock className="size-4" />} tone="violet" foot={t("মিনিট:সেকেন্ড", "min:sec")} />
      </div>

      <Card className="mt-6">
        <CardHeader title={t("নির্ভুলতার ধারা", "Accuracy trend")} subtitle={t("পুরনো থেকে নতুন পরীক্ষা", "Oldest to newest exam")} />
        <div className="px-3 pb-4 pt-2"><TrendChart data={trend} xKey="x" lines={[{ key: "accuracy", name: t("নির্ভুলতা", "Accuracy"), color: "var(--c1)" }]} unit="%" domain={[0, 100]} height={220} /></div>
      </Card>

      <Card className="mt-6">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("পরীক্ষা খুঁজুন", "Search exams")} className="pl-9" aria-label="Search" />
          </div>
          <Select value={subj} onChange={(e) => setSubj(e.target.value)} className="sm:w-52" aria-label="Subject">
            <option value="all">{t("সব বিষয়", "All subjects")}</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </div>
        {list.length === 0 ? (
          <EmptyState icon={<Trophy className="size-5" />} title={t("কোনো ফলাফল নেই", "No results")} />
        ) : (
          <>
            <table className="hidden w-full text-left text-[14px] md:table">
              <thead className="text-[12.5px] text-muted">
                <tr className="border-b border-line">
                  <th className="px-5 py-3 font-medium">{t("পরীক্ষা", "Exam")}</th>
                  <th className="px-3 py-3 font-medium">{t("তারিখ", "Date")}</th>
                  <th className="px-3 py-3 font-medium">{t("স্কোর", "Score")}</th>
                  <th className="px-3 py-3 font-medium">{t("নির্ভুলতা", "Accuracy")}</th>
                  <th className="px-3 py-3 font-medium">{t("সময়", "Time")}</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {list.map((a) => {
                  const s = subjects.find((x) => x.id === a.subjectId);
                  return (
                    <tr key={a.id} className="border-b border-line last:border-0 hover:bg-surface-2/50">
                      <td className="px-5 py-3.5">
                        <Link href={`/dashboard/results/${a.id}`} className="font-medium text-ink hover:text-primary">{a.title}</Link>
                        <p className="text-[12px]" style={{ color: s?.color }}>{s?.name}{a.config.modelTestId && <span className="text-muted"> · {t("মডেল টেস্ট", "Model test")}</span>}</p>
                      </td>
                      <td className="px-3 py-3.5 text-muted">{d(a.submittedAt.slice(0, 10))}</td>
                      <td className="px-3 py-3.5 font-semibold tabular-nums text-ink">{n(a.score)}/{n(a.total)}</td>
                      <td className="px-3 py-3.5"><Badge tone={a.accuracy >= 75 ? "success" : a.accuracy >= 50 ? "warning" : "danger"}>{n(a.accuracy)}%</Badge></td>
                      <td className="px-3 py-3.5 tabular-nums text-muted">{fmtDuration(a.secondsSpent, lang)}</td>
                      <td className="px-5 py-3.5 text-right"><Button href={`/dashboard/results/${a.id}`} size="xs" variant="ghost">{t("বিস্তারিত", "Details")} <ChevronRight className="size-3.5" /></Button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <ul className="divide-y divide-line md:hidden">
              {list.map((a) => (
                <li key={a.id}>
                  <Link href={`/dashboard/results/${a.id}`} className="flex items-center gap-3 px-4 py-3.5">
                    <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl text-[12.5px] font-bold", a.accuracy >= 75 ? "bg-success-soft text-success" : a.accuracy >= 50 ? "bg-warning-soft text-warning" : "bg-danger-soft text-danger")}>{n(a.accuracy)}%</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-ink">{a.title}</p>
                      <p className="text-[12px] text-muted">{d(a.submittedAt.slice(0, 10), false)} · {n(a.score)}/{n(a.total)}</p>
                    </div>
                    <ChevronRight className="size-4 text-subtle" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </div>
  );
}
