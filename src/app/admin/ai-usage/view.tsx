"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Bot, CircleDollarSign, Coins, Download, Gauge, ThumbsDown, ThumbsUp } from "lucide-react";
import { AreaTrend, BarsChart, Legend } from "@/components/charts";
import { MiniStat, PlanBadge, SearchBox, TableWrap, Td, Th, Toolbar } from "@/components/admin/ui";
import { Button, Card, CardHeader, Field, Input, PageHeader, Progress, StatCard } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { seedAiDaily } from "@/lib/data/seed";
import { today, useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import { downloadText, fmtDate } from "@/lib/utils";

export default function AiUsageAdmin() {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const lang = useStore((s) => s.lang);
  const plans = useStore((s) => s.plans);
  const students = useStore((s) => s.adminStudents);
  const conversations = useStore((s) => s.conversations);
  const { log } = useStore.getState();
  const daily = useMemo(() => seedAiDaily(today()), []);
  const [budget, setBudget] = useState(1500);
  const [alertAt, setAlertAt] = useState(80);
  const [q, setQ] = useState("");

  const todayRow = daily[daily.length - 1];
  const monthCost = daily.reduce((a, d) => a + d.cost, 0) * (30 / daily.length);
  const totalReq = daily.reduce((a, d) => a + d.requests, 0);
  const approvedPct = Math.round((daily.reduce((a, d) => a + d.approved, 0) / totalReq) * 100);
  const msgs = conversations.flatMap((c) => c.messages.filter((m) => m.role === "assistant"));
  const up = msgs.filter((m) => m.feedback === "up").length + 412;
  const down = msgs.filter((m) => m.feedback === "down").length + 37;
  const budgetPct = Math.round((monthCost / budget) * 100);
  const users = students.filter((s) => (s.name + s.email).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.aiUsed - a.aiUsed);

  function exportCsv() {
    const rows = [["Date", "Requests", "Approved-content answers", "AI fallback", "Tokens", "Est. cost (BDT)"], ...daily.map((d) => [d.date, d.requests, d.approved, d.fallback, d.tokens, d.cost].map(String))];
    downloadText("prostuti-ai-usage.csv", rows.map((r) => r.join(",")).join("\n"));
  }

  return (
    <div>
      <PageHeader title={t("AI ব্যবহার", "AI usage")} subtitle={t("টিউটরের অনুরোধ, টোকেন, আনুমানিক খরচ এবং প্ল্যানভিত্তিক সীমা। অনুমোদিত কনটেন্ট থেকে উত্তর আগে, না পেলে AI ফলব্যাক।", "Tutor requests, tokens, estimated cost and plan limits. Approved content answers first, AI fallback otherwise.")} actions={<Button variant="outline" icon={<Download className="size-4" />} onClick={exportCsv}>{t("CSV এক্সপোর্ট", "Export CSV")}</Button>} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label={t("আজকের অনুরোধ", "Requests today")} value={n(todayRow.requests)} icon={<Bot className="size-4" />} foot={t(`${n(todayRow.fallback)}টি AI ফলব্যাক`, `${todayRow.fallback} AI fallbacks`)} />
        <StatCard label={t("আজকের টোকেন", "Tokens today")} value={n(Math.round(todayRow.tokens / 1000)) + "K"} icon={<Coins className="size-4" />} tone="violet" />
        <StatCard label={t("আনুমানিক মাসিক খরচ", "Est. monthly cost")} value={`৳${n(Math.round(monthCost))}`} icon={<CircleDollarSign className="size-4" />} tone="warning" foot={t(`বাজেট ৳${n(budget)} এর ${n(budgetPct)}%`, `${budgetPct}% of ৳${budget} budget`)} />
        <StatCard label={t("অনুমোদিত কনটেন্ট থেকে", "From approved content")} value={`${n(approvedPct)}%`} icon={<Gauge className="size-4" />} tone="success" foot={t("বেশি হলে খরচ কম", "Higher = lower cost")} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader title={t("দৈনিক AI অনুরোধ", "Daily AI requests")} subtitle={t("গত ১৪ দিন — অনুমোদিত কনটেন্ট বনাম AI ফলব্যাক", "Last 14 days — approved content vs AI fallback")} />
          <div className="px-3 pb-3 pt-2"><BarsChart data={daily.map((d) => ({ d: fmtDate(d.date, lang, false), approved: d.approved, fallback: d.fallback }))} xKey="d" bars={[{ key: "approved", name: t("অনুমোদিত কনটেন্ট", "Approved content"), color: "var(--c2)" }, { key: "fallback", name: t("AI ফলব্যাক", "AI fallback"), color: "var(--c4)" }]} stacked height={250} /></div>
          <div className="px-5 pb-4"><Legend items={[{ name: t("অনুমোদিত কনটেন্ট", "Approved content"), color: "var(--c2)" }, { name: t("AI ফলব্যাক", "AI fallback"), color: "var(--c4)" }]} /></div>
        </Card>
        <Card>
          <CardHeader title={t("খরচ নিয়ন্ত্রণ", "Cost controls")} />
          <div className="space-y-4 p-5">
            <div>
              <div className="mb-1.5 flex justify-between text-[13px]"><span className="text-ink-2">{t("মাসিক বাজেট ব্যবহার", "Monthly budget used")}</span><b className="text-ink">{n(budgetPct)}%</b></div>
              <Progress value={budgetPct} tone={budgetPct >= alertAt ? "danger" : "primary"} />
              {budgetPct >= alertAt && <p className="mt-2 flex items-center gap-1.5 text-[12px] text-danger"><AlertTriangle className="size-3.5" />{t("সতর্কতা সীমা অতিক্রম করেছে", "Alert threshold exceeded")}</p>}
            </div>
            <Field label={t("মাসিক বাজেট (৳)", "Monthly budget (৳)")}><Input type="number" min={100} value={budget} onChange={(e) => setBudget(Math.max(100, Number(e.target.value)))} /></Field>
            <Field label={t("সতর্কতা (%)", "Alert at (%)")}><Input type="number" min={10} max={100} value={alertAt} onChange={(e) => setAlertAt(Math.min(100, Math.max(10, Number(e.target.value))))} /></Field>
            <Button className="w-full" variant="soft" onClick={() => { log("AI বাজেট আপডেট", `৳${budget}, ${alertAt}% সতর্কতা`); toast(t("খরচ নিয়ন্ত্রণ সংরক্ষিত", "Cost controls saved")); }}>{t("সংরক্ষণ", "Save")}</Button>
            <div className="border-t border-line pt-4">
              <p className="mb-2 text-[13px] font-medium text-ink">{t("প্ল্যানভিত্তিক দৈনিক সীমা", "Daily limits by plan")}</p>
              {plans.map((p) => <div key={p.id} className="flex items-center justify-between py-1 text-[13px]"><PlanBadge plan={p.id} /><span className="tabular-nums text-ink">{t(`${n(p.aiPerDay)}টি/দিন`, `${p.aiPerDay}/day`)}</span></div>)}
              <Button href="/admin/plans" size="xs" variant="ghost" className="mt-1 px-0">{t("সীমা পরিবর্তন →", "Change limits →")}</Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader title={t("টোকেন ব্যবহার", "Token usage")} subtitle={t("দৈনিক মোট টোকেন (হাজার)", "Total daily tokens (thousands)")} />
          <div className="px-3 pb-4 pt-2"><AreaTrend data={daily.map((d) => ({ d: fmtDate(d.date, lang, false), tokens: Math.round(d.tokens / 1000) }))} xKey="d" areas={[{ key: "tokens", name: t("টোকেন (K)", "Tokens (K)"), color: "var(--c1)" }]} height={220} /></div>
        </Card>
        <Card>
          <CardHeader title={t("উত্তরের মান", "Answer quality")} subtitle={t("শিক্ষার্থীদের ফিডব্যাক (গত ৩০ দিন)", "Student feedback (last 30 days)")} />
          <div className="grid grid-cols-2 gap-3 p-5">
            <MiniStat label={t("সহায়ক", "Helpful")} value={<span className="flex items-center gap-1.5"><ThumbsUp className="size-4" />{n(up)}</span>} tone="success" />
            <MiniStat label={t("সহায়ক নয়", "Not helpful")} value={<span className="flex items-center gap-1.5"><ThumbsDown className="size-4" />{n(down)}</span>} tone="danger" />
          </div>
          <div className="px-5 pb-5">
            <Progress value={(up / (up + down)) * 100} tone="success" />
            <p className="mt-2 text-[12px] text-muted">{t(`${n(Math.round((up / (up + down)) * 100))}% উত্তর সহায়ক হিসেবে চিহ্নিত। নেতিবাচক ফিডব্যাক কনটেন্ট টিমকে রিভিউয়ের জন্য পাঠানো হয়।`, `${Math.round((up / (up + down)) * 100)}% marked helpful. Negative feedback is routed to the content team for review.`)}</p>
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <Toolbar>
          <p className="text-[15px] font-semibold text-ink">{t("শিক্ষার্থীভিত্তিক ব্যবহার", "Usage by student")}</p>
          <SearchBox value={q} onChange={setQ} placeholder={t("শিক্ষার্থী খুঁজুন", "Search students")} className="md:ml-auto md:w-64" />
        </Toolbar>
        <TableWrap>
          <thead><tr><Th>{t("শিক্ষার্থী", "Student")}</Th><Th>{t("প্ল্যান", "Plan")}</Th><Th className="text-right">{t("এই মাসে প্রশ্ন", "Questions this month")}</Th><Th className="text-right">{t("আনুমানিক টোকেন", "Est. tokens")}</Th><Th className="text-right">{t("আনুমানিক খরচ", "Est. cost")}</Th><Th>{t("দৈনিক সীমার গড় ব্যবহার", "Avg. daily limit use")}</Th></tr></thead>
          <tbody>
            {users.map((s) => {
              const limit = plans.find((p) => p.id === s.plan)?.aiPerDay ?? 10;
              const pct = Math.min(100, Math.round((s.aiUsed / 30 / limit) * 100));
              const tokens = s.aiUsed * 410;
              return (
                <tr key={s.id} className="hover:bg-surface-2/50">
                  <Td><p className="font-medium text-ink">{s.name}</p><p className="text-[12px] text-muted">{s.email}</p></Td>
                  <Td><PlanBadge plan={s.plan} /></Td>
                  <Td className="text-right tabular-nums">{n(s.aiUsed)}</Td>
                  <Td className="text-right tabular-nums">{n(Math.round(tokens / 1000))}K</Td>
                  <Td className="text-right tabular-nums">৳{n(+(tokens * 0.0000009 * 120).toFixed(1))}</Td>
                  <Td><div className="flex items-center gap-2"><Progress value={pct} size="sm" tone={pct >= 80 ? "warning" : "violet"} className="w-24" /><span className="text-[12px] tabular-nums text-muted">{n(pct)}%</span></div></Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
      <p className="mt-3 text-[12px] text-subtle">{t("ডেমো: ব্যবহারের পরিসংখ্যান নমুনা ডেটা। লাইভ সংস্করণে প্রতিটি AI কলের টোকেন ও খরচ লগ করা হবে।", "Demo: usage figures are sample data. In production every AI call's tokens and cost are logged.")}</p>
    </div>
  );
}
