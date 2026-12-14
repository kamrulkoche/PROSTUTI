"use client";

import { useMemo, useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { BarsChart, HBars, Legend, TrendChart } from "@/components/charts";
import { PlanBadge, TableWrap, Td, Th } from "@/components/admin/ui";
import { Button, Card, CardHeader, PageHeader, Segmented, StatCard } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { seedSignups } from "@/lib/data/seed";
import { today, useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import { downloadText, fmtDate } from "@/lib/utils";

export default function ReportsAdmin() {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const lang = useStore((s) => s.lang);
  const students = useStore((s) => s.adminStudents);
  const subjects = useStore((s) => s.subjects);
  const questions = useStore((s) => s.questions);
  const tests = useStore((s) => s.modelTests);
  const [range, setRange] = useState<"7" | "14">("14");
  const signups = useMemo(() => seedSignups(today()).slice(range === "7" ? -7 : -14), [range]);

  const avgAcc = Math.round(students.reduce((a, s) => a + s.accuracy, 0) / Math.max(1, students.length));
  const totalHours = students.reduce((a, s) => a + s.studyHours, 0);
  const totalExams = students.reduce((a, s) => a + s.exams, 0);
  const top = [...students].sort((a, b) => b.accuracy - a.accuracy).slice(0, 8);
  const atRisk = students.filter((s) => s.status === "active" && (s.streak === 0 || s.accuracy < 55));
  const byGroup = ["বিজ্ঞান", "ব্যবসায় শিক্ষা", "মানবিক"].map((g, i) => ({ label: g, value: students.filter((s) => s.group === g).length, color: `var(--c${i + 1})` }));
  const subjAcc = subjects.filter((s) => s.status === "published").map((s, i) => ({ label: s.name, value: Math.max(38, Math.min(92, avgAcc + ((i * 7) % 19) - 9)), color: s.color, sub: t(`${n(questions.filter((q) => q.subjectId === s.id).length)} প্রশ্ন`, `${questions.filter((q) => q.subjectId === s.id).length} Qs`) }));

  function csv(name: string, rows: (string | number)[][]) {
    downloadText(name, rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"));
    toast(t("রিপোর্ট ডাউনলোড হয়েছে", "Report downloaded"), { body: name });
  }

  return (
    <div>
      <PageHeader title={t("রিপোর্ট", "Reports")} subtitle={t("শিক্ষার্থী পারফরম্যান্স, কার্যক্রম ও এনগেজমেন্টের সারাংশ — CSV হিসেবে এক্সপোর্টযোগ্য।", "Student performance, activity and engagement summaries — exportable as CSV.")} actions={<Segmented value={range} onChange={setRange} options={[{ value: "7", label: t("৭ দিন", "7 days") }, { value: "14", label: t("১৪ দিন", "14 days") }]} />} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label={t("গড় নির্ভুলতা", "Average accuracy")} value={`${n(avgAcc)}%`} icon={<FileSpreadsheet className="size-4" />} tone="success" />
        <StatCard label={t("মোট পড়ার ঘণ্টা", "Total study hours")} value={n(totalHours)} icon={<FileSpreadsheet className="size-4" />} />
        <StatCard label={t("মোট পরীক্ষা", "Exams taken")} value={n(totalExams)} icon={<FileSpreadsheet className="size-4" />} tone="violet" />
        <StatCard label={t("সক্রিয় মডেল টেস্ট", "Live model tests")} value={n(tests.filter((m) => m.status === "published").length)} icon={<FileSpreadsheet className="size-4" />} tone="warning" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader title={t("কার্যক্রম সারাংশ", "Activity summary")} subtitle={t("দৈনিক সক্রিয় শিক্ষার্থী", "Daily active students")} action={<Button size="xs" variant="ghost" icon={<Download className="size-3.5" />} onClick={() => csv("prostuti-activity.csv", [["Date", "Daily active", "New sign-ups"], ...signups.map((s) => [s.date, s.active, s.signups])])}>CSV</Button>} />
          <div className="px-3 pb-3 pt-2"><TrendChart data={signups.map((s) => ({ d: fmtDate(s.date, lang, false), active: s.active }))} xKey="d" lines={[{ key: "active", name: t("দৈনিক সক্রিয়", "Daily active"), color: "var(--c1)" }]} height={230} /></div>
        </Card>
        <Card>
          <CardHeader title={t("গ্রুপ অনুযায়ী শিক্ষার্থী", "Students by group")} />
          <div className="p-5"><HBars rows={byGroup.map((g) => ({ ...g, value: Math.round((g.value / students.length) * 100), sub: t(`${n(g.value)} জন`, `${g.value}`) }))} /></div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title={t("নতুন নিবন্ধন", "New sign-ups")} />
          <div className="px-3 pb-3 pt-2"><BarsChart data={signups.map((s) => ({ d: fmtDate(s.date, lang, false), signups: s.signups }))} xKey="d" bars={[{ key: "signups", name: t("নিবন্ধন", "Sign-ups"), color: "var(--c2)" }]} height={220} highlightLast /></div>
          <div className="px-5 pb-4"><Legend items={[{ name: t("নিবন্ধন", "Sign-ups"), color: "var(--c2)" }]} /></div>
        </Card>
        <Card>
          <CardHeader title={t("বিষয়ভিত্তিক গড় নির্ভুলতা", "Average accuracy by subject")} />
          <div className="p-5"><HBars rows={subjAcc} /></div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title={t("শীর্ষ পারফরমার", "Top performers")} action={<Button size="xs" variant="ghost" icon={<Download className="size-3.5" />} onClick={() => csv("prostuti-student-performance.csv", [["Name", "Institution", "Plan", "Accuracy %", "Exams", "Study hours", "Streak"], ...[...students].sort((a, b) => b.accuracy - a.accuracy).map((s) => [s.name, s.institution, s.plan, s.accuracy, s.exams, s.studyHours, s.streak])])}>CSV</Button>} />
          <TableWrap className="[&_table]:min-w-[520px]">
            <thead><tr><Th>#</Th><Th>{t("শিক্ষার্থী", "Student")}</Th><Th>{t("প্ল্যান", "Plan")}</Th><Th className="text-right">{t("নির্ভুলতা", "Accuracy")}</Th><Th className="text-right">{t("পরীক্ষা", "Exams")}</Th></tr></thead>
            <tbody>{top.map((s, i) => <tr key={s.id}><Td className="tabular-nums">{n(i + 1)}</Td><Td><p className="font-medium text-ink">{s.name}</p><p className="text-[12px] text-muted">{s.institution}</p></Td><Td><PlanBadge plan={s.plan} /></Td><Td className="text-right font-semibold tabular-nums text-ink">{n(s.accuracy)}%</Td><Td className="text-right tabular-nums">{n(s.exams)}</Td></tr>)}</tbody>
          </TableWrap>
        </Card>
        <Card>
          <CardHeader title={t("সহায়তা প্রয়োজন", "Needs support")} subtitle={t("স্ট্রিক শূন্য বা নির্ভুলতা ৫৫% এর নিচে", "Zero streak or accuracy below 55%")} action={<Button size="xs" variant="ghost" icon={<Download className="size-3.5" />} onClick={() => csv("prostuti-at-risk.csv", [["Name", "Email", "Accuracy %", "Streak", "Last active"], ...atRisk.map((s) => [s.name, s.email, s.accuracy, s.streak, s.lastActive])])}>CSV</Button>} />
          <TableWrap className="[&_table]:min-w-[520px]">
            <thead><tr><Th>{t("শিক্ষার্থী", "Student")}</Th><Th className="text-right">{t("নির্ভুলতা", "Accuracy")}</Th><Th className="text-right">{t("স্ট্রিক", "Streak")}</Th><Th>{t("শেষ সক্রিয়", "Last active")}</Th></tr></thead>
            <tbody>{atRisk.map((s) => <tr key={s.id}><Td className="font-medium text-ink">{s.name}</Td><Td className="text-right tabular-nums">{n(s.accuracy)}%</Td><Td className="text-right tabular-nums">{n(s.streak)}</Td><Td>{fmtDate(s.lastActive, lang)}</Td></tr>)}</tbody>
          </TableWrap>
          {!atRisk.length && <p className="px-5 py-8 text-center text-[13px] text-muted">{t("সবাই ভালো করছে 🎉", "Everyone is on track 🎉")}</p>}
        </Card>
      </div>
    </div>
  );
}
