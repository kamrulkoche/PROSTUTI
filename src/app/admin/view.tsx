"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight, Bot, ClipboardList, Crown, FileQuestion, LifeBuoy, ShieldAlert, UserCheck, Users } from "lucide-react";
import { AreaTrend, Donut, Legend, BarsChart } from "@/components/charts";
import { PubBadge } from "@/components/admin/ui";
import { Badge, Button, Card, CardHeader, PageHeader, StatCard } from "@/components/ui/primitives";
import { seedAiDaily, seedSignups } from "@/lib/data/seed";
import { today, useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import { fmtDate, timeAgo } from "@/lib/utils";

export default function AdminOverview() {
  const t = useT();
  const n = useN();
  const lang = useStore((s) => s.lang);
  const students = useStore((s) => s.adminStudents);
  const questions = useStore((s) => s.questions);
  const modelTests = useStore((s) => s.modelTests);
  const posts = useStore((s) => s.posts);
  const tickets = useStore((s) => s.tickets);
  const audit = useStore((s) => s.audit);
  const plans = useStore((s) => s.plans);
  const subjects = useStore((s) => s.subjects);

  const ai = useMemo(() => seedAiDaily(today()), []);
  const signups = useMemo(() => seedSignups(today()), []);
  const active7 = students.filter((s) => s.status === "active" && (new Date(today() + "T23:59:59").getTime() - new Date(s.lastActive).getTime()) / 864e5 <= 7).length;
  const pub = questions.filter((q) => q.status === "published").length;
  const planCounts = plans.map((p, i) => ({ name: t(p.name, p.nameEn), value: students.filter((s) => s.plan === p.id).length, color: `var(--c${[6, 1, 4][i] ?? i + 1})` }));
  const paid = students.filter((s) => s.plan !== "free").length;
  const aiToday = ai[ai.length - 1];
  const reported = posts.filter((p) => p.status === "reported");
  const openTickets = tickets.filter((x) => x.status !== "resolved");
  const qBySubject = subjects.filter((s) => s.status === "published").map((s) => ({ s: s.name, published: questions.filter((q) => q.subjectId === s.id && q.status === "published").length, review: questions.filter((q) => q.subjectId === s.id && q.status !== "published").length }));

  return (
    <div>
      <PageHeader
        title={t("শুভ সকাল, শামীম 👋", "Good morning, Shamim 👋")}
        subtitle={t(`আজ ${fmtDate(today(), lang)} — প্ল্যাটফর্মের সারসংক্ষেপ`, `Platform summary for ${fmtDate(today(), lang)}`)}
        actions={<><Button variant="outline" href="/admin/reports">{t("রিপোর্ট", "Reports")}</Button><Button href="/admin/questions?new=1" icon={<FileQuestion className="size-4" />}>{t("প্রশ্ন যোগ করুন", "Add question")}</Button></>}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label={t("মোট শিক্ষার্থী", "Total students")} value={n(students.length)} icon={<Users className="size-4" />} foot={t(`${n(students.filter((s) => s.status === "pending").length)} জন যাচাই বাকি`, `${students.filter((s) => s.status === "pending").length} pending`)} />
        <StatCard label={t("সক্রিয় (৭ দিন)", "Active (7 days)")} value={n(active7)} icon={<UserCheck className="size-4" />} tone="success" foot={`${n(Math.round((active7 / Math.max(1, students.length)) * 100))}% ${t("সক্রিয়তা", "active")}`} />
        <StatCard label={t("মোট প্রশ্ন", "Total questions")} value={n(questions.length)} icon={<FileQuestion className="size-4" />} tone="violet" foot={t(`${n(pub)} প্রকাশিত`, `${pub} published`)} />
        <StatCard label={t("প্রকাশিত পরীক্ষা", "Published exams")} value={n(modelTests.filter((m) => m.status === "published").length)} icon={<ClipboardList className="size-4" />} tone="info" foot={t(`${n(modelTests.filter((m) => m.status === "scheduled").length)} নির্ধারিত`, `${modelTests.filter((m) => m.status === "scheduled").length} scheduled`)} />
        <StatCard label={t("পেইড সাবস্ক্রিপশন", "Paid subscriptions")} value={n(paid)} icon={<Crown className="size-4" />} tone="warning" foot={`${n(Math.round((paid / Math.max(1, students.length)) * 100))}% ${t("রূপান্তর", "conversion")}`} />
        <StatCard label={t("আজকের AI অনুরোধ", "AI requests today")} value={n(aiToday.requests)} icon={<Bot className="size-4" />} tone="danger" foot={t(`আনুমানিক ৳${n(aiToday.cost)}`, `est. ৳${aiToday.cost}`)} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader title={t("শিক্ষার্থী কার্যক্রম", "Student activity")} subtitle={t("গত ১৪ দিন — দৈনিক সক্রিয় ও নতুন নিবন্ধন", "Last 14 days — daily active & new sign-ups")} />
          <div className="px-3 pb-3 pt-2"><AreaTrend data={signups.map((d) => ({ d: fmtDate(d.date, lang, false), active: d.active, signups: d.signups }))} xKey="d" areas={[{ key: "active", name: t("দৈনিক সক্রিয়", "Daily active"), color: "var(--c1)" }, { key: "signups", name: t("নতুন নিবন্ধন", "New sign-ups"), color: "var(--c2)" }]} height={250} /></div>
          <div className="px-5 pb-4"><Legend items={[{ name: t("দৈনিক সক্রিয়", "Daily active"), color: "var(--c1)" }, { name: t("নতুন নিবন্ধন", "New sign-ups"), color: "var(--c2)" }]} /></div>
        </Card>
        <Card>
          <CardHeader title={t("সাবস্ক্রিপশন বিতরণ", "Subscription mix")} subtitle={t("প্ল্যান অনুযায়ী শিক্ষার্থী", "Students by plan")} />
          <div className="p-4"><Donut data={planCounts} height={180} /></div>
          <div className="space-y-2 px-5 pb-5">
            {planCounts.map((p) => (
              <div key={p.name} className="flex items-center gap-2.5 text-[13.5px]">
                <span className="size-2.5 rounded-full" style={{ background: p.color }} />
                <span className="flex-1 text-ink-2">{p.name}</span>
                <b className="tabular-nums text-ink">{n(p.value)}</b>
                <span className="w-10 text-right text-[12px] text-muted">{n(Math.round((p.value / Math.max(1, students.length)) * 100))}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={t("প্রশ্নব্যাংক অবস্থা", "Question bank status")} subtitle={t("বিষয়ভিত্তিক প্রকাশিত বনাম রিভিউ/খসড়া", "Published vs review/draft by subject")} action={<Button href="/admin/questions" size="xs" variant="ghost">{t("ম্যানেজ", "Manage")} <ArrowRight className="size-3.5" /></Button>} />
          <div className="px-3 pb-3 pt-2"><BarsChart data={qBySubject} xKey="s" bars={[{ key: "published", name: t("প্রকাশিত", "Published"), color: "var(--c1)" }, { key: "review", name: t("রিভিউ/খসড়া", "Review/draft"), color: "var(--c3)" }]} stacked height={230} /></div>
          <div className="flex items-center justify-between gap-3 px-5 pb-4">
            <Legend items={[{ name: t("প্রকাশিত", "Published"), color: "var(--c1)" }, { name: t("রিভিউ/খসড়া", "Review/draft"), color: "var(--c3)" }]} />
            <p className="text-[12px] text-muted">{t("বাংলা ও ইংরেজির পুল কম — রিপিট এড়াতে আরও প্রশ্ন দরকার", "Bangla & English pools are small — add more to avoid repeats")}</p>
          </div>
        </Card>
        <Card>
          <CardHeader title={t("যা মনোযোগ চায়", "Needs attention")} />
          <ul className="divide-y divide-line">
            <li><Link href="/admin/community" className="flex items-center gap-3 px-5 py-3.5 hover:bg-surface-2/50"><span className="flex size-9 items-center justify-center rounded-lg bg-warning-soft text-warning"><ShieldAlert className="size-4" /></span><span className="flex-1 text-[14px] text-ink">{t("রিপোর্ট করা পোস্ট", "Reported posts")}</span><Badge tone={reported.length ? "warning" : "success"}>{n(reported.length)}</Badge></Link></li>
            <li><Link href="/admin/support" className="flex items-center gap-3 px-5 py-3.5 hover:bg-surface-2/50"><span className="flex size-9 items-center justify-center rounded-lg bg-danger-soft text-danger"><LifeBuoy className="size-4" /></span><span className="flex-1 text-[14px] text-ink">{t("খোলা সাপোর্ট টিকেট", "Open support tickets")}</span><Badge tone={openTickets.length ? "danger" : "success"}>{n(openTickets.length)}</Badge></Link></li>
            <li><Link href="/admin/questions?status=review" className="flex items-center gap-3 px-5 py-3.5 hover:bg-surface-2/50"><span className="flex size-9 items-center justify-center rounded-lg bg-violet-soft text-violet"><FileQuestion className="size-4" /></span><span className="flex-1 text-[14px] text-ink">{t("রিভিউ বাকি প্রশ্ন", "Questions in review")}</span><Badge tone="violet">{n(questions.filter((q) => q.status === "review").length)}</Badge></Link></li>
            <li><Link href="/admin/students?status=pending" className="flex items-center gap-3 px-5 py-3.5 hover:bg-surface-2/50"><span className="flex size-9 items-center justify-center rounded-lg bg-info-soft text-info"><Users className="size-4" /></span><span className="flex-1 text-[14px] text-ink">{t("যাচাই বাকি অ্যাকাউন্ট", "Pending accounts")}</span><Badge tone="info">{n(students.filter((s) => s.status === "pending").length)}</Badge></Link></li>
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title={t("সাম্প্রতিক কার্যক্রম", "Recent activity")} subtitle={t("অ্যাডমিন অডিট লগ", "Admin audit log")} action={<Button href="/admin/settings#audit" size="xs" variant="ghost">{t("সব", "All")} <ArrowRight className="size-3.5" /></Button>} />
          <ul className="divide-y divide-line">
            {audit.slice(0, 6).map((a) => (
              <li key={a.id} className="flex items-start gap-3 px-5 py-3">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] text-ink"><b className="font-semibold">{a.action}</b> · <span className="text-ink-2">{a.target}</span></p>
                  <p className="text-[12px] text-muted">{a.actor} · {timeAgo(a.at, lang)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title={t("নতুন শিক্ষার্থী", "Newest students")} action={<Button href="/admin/students" size="xs" variant="ghost">{t("সব", "All")} <ArrowRight className="size-3.5" /></Button>} />
          <ul className="divide-y divide-line">
            {[...students].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, 6).map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-ink">{s.name}</p>
                  <p className="truncate text-[12px] text-muted">{s.institution} · {fmtDate(s.joinedAt.slice(0, 10), lang)}</p>
                </div>
                <PubBadge status={s.status} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
