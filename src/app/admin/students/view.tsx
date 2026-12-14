"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Ban, CheckCircle2, ChevronRight, Crown, Download, Flame, KeyRound, Mail, Phone, School, Target, Users } from "lucide-react";
import { MiniStat, PlanBadge, PubBadge, SearchBox, TableWrap, Td, Th, Toolbar } from "@/components/admin/ui";
import { Avatar, Badge, Button, Card, EmptyState, Field, PageHeader, Select } from "@/components/ui/primitives";
import { ConfirmDialog, Drawer } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import type { AdminStudent, PlanId } from "@/lib/types";
import { addDays, downloadText, fmtDate, isoDate, timeAgo } from "@/lib/utils";

export default function StudentsAdmin() {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const params = useSearchParams();
  const lang = useStore((s) => s.lang);
  const students = useStore((s) => s.adminStudents);
  const plans = useStore((s) => s.plans);
  const { upsert, log } = useStore.getState();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [status, setStatus] = useState(params.get("status") ?? "all");
  const [plan, setPlan] = useState("all");
  const [cls, setCls] = useState("all");
  const [sort, setSort] = useState<"recent" | "name" | "accuracy" | "streak">("recent");
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<AdminStudent | null>(null);
  const [access, setAccess] = useState<{ plan: PlanId; days: number }>({ plan: "premium", days: 30 });
  const open = students.find((s) => s.id === openId) ?? null;

  const list = useMemo(() => {
    const l = students.filter(
      (s) =>
        (status === "all" || s.status === status) &&
        (plan === "all" || s.plan === plan) &&
        (cls === "all" || s.className === cls) &&
        (s.name + s.email + s.phone + s.institution + s.id).toLowerCase().includes(q.toLowerCase()),
    );
    return l.sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : sort === "accuracy" ? b.accuracy - a.accuracy : sort === "streak" ? b.streak - a.streak : b.lastActive.localeCompare(a.lastActive)));
  }, [students, status, plan, cls, q, sort]);

  function exportCsv() {
    const rows = [["ID", "Name", "Email", "Phone", "Class", "Group", "Board", "Institution", "Plan", "Plan expires", "Status", "Joined", "Last active", "Streak", "Accuracy %", "Exams", "AI used", "Study hours"], ...list.map((s) => [s.id, s.name, s.email, s.phone, s.className, s.group, s.board, s.institution, s.plan, s.planExpires, s.status, s.joinedAt, s.lastActive, s.streak, s.accuracy, s.exams, s.aiUsed, s.studyHours].map(String))];
    downloadText("prostuti-students.csv", rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n"));
    toast(t(`${n(list.length)} জন শিক্ষার্থীর CSV ডাউনলোড হয়েছে`, `Downloaded CSV of ${list.length} students`));
  }

  function toggleSuspend(s: AdminStudent) {
    const next = s.status === "suspended" ? "active" : "suspended";
    upsert("adminStudents", { ...s, status: next });
    log(next === "suspended" ? "অ্যাকাউন্ট স্থগিত" : "অ্যাকাউন্ট সক্রিয়", s.name);
    toast(next === "suspended" ? t("অ্যাকাউন্ট স্থগিত করা হয়েছে", "Account suspended") : t("অ্যাকাউন্ট সক্রিয় করা হয়েছে", "Account activated"), { tone: next === "suspended" ? "warning" : "success" });
  }

  function grant(s: AdminStudent) {
    const expires = addDays(isoDate(), access.days);
    upsert("adminStudents", { ...s, plan: access.plan, planExpires: expires, manualAccess: true, status: s.status === "pending" ? "active" : s.status });
    const p = plans.find((x) => x.id === access.plan)!;
    log("ম্যানুয়াল অ্যাক্সেস", `${s.name} → ${p.name} (${access.days} দিন)`);
    toast(t(`${s.name}-কে ${p.name} অ্যাক্সেস দেওয়া হয়েছে`, `${p.nameEn} access granted to ${s.name}`), { body: t(`মেয়াদ: ${fmtDate(expires, "bn")}`, `Valid until ${fmtDate(expires, "en")}`) });
  }

  return (
    <div>
      <PageHeader title={t("শিক্ষার্থী ব্যবস্থাপনা", "Student management")} subtitle={t("অ্যাকাউন্ট, প্ল্যান, অ্যাক্সেস ও পারফরম্যান্স এক জায়গায়।", "Accounts, plans, access and performance in one place.")} actions={<Button variant="outline" icon={<Download className="size-4" />} onClick={exportCsv}>{t("CSV এক্সপোর্ট", "Export CSV")}</Button>} />
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <MiniStat label={t("মোট", "Total")} value={n(students.length)} />
        <MiniStat label={t("সক্রিয়", "Active")} value={n(students.filter((s) => s.status === "active").length)} tone="success" />
        <MiniStat label={t("যাচাই বাকি", "Pending")} value={n(students.filter((s) => s.status === "pending").length)} tone="warning" />
        <MiniStat label={t("স্থগিত", "Suspended")} value={n(students.filter((s) => s.status === "suspended").length)} tone="danger" />
      </div>

      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder={t("নাম, ইমেইল, ফোন বা প্রতিষ্ঠান", "Name, email, phone or institution")} className="md:w-80" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:flex">
            <Select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 md:w-36" aria-label="Status">
              <option value="all">{t("সব অবস্থা", "All statuses")}</option>
              <option value="active">{t("সক্রিয়", "Active")}</option>
              <option value="pending">{t("যাচাই বাকি", "Pending")}</option>
              <option value="suspended">{t("স্থগিত", "Suspended")}</option>
            </Select>
            <Select value={plan} onChange={(e) => setPlan(e.target.value)} className="h-10 md:w-36" aria-label="Plan">
              <option value="all">{t("সব প্ল্যান", "All plans")}</option>
              {plans.map((p) => <option key={p.id} value={p.id}>{t(p.name, p.nameEn)}</option>)}
            </Select>
            <Select value={cls} onChange={(e) => setCls(e.target.value)} className="h-10 md:w-36" aria-label="Class">
              <option value="all">{t("সব ক্লাস", "All classes")}</option>
              <option>HSC ১ম বর্ষ</option>
              <option>HSC ২য় বর্ষ</option>
            </Select>
            <Select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="h-10 md:w-40" aria-label="Sort">
              <option value="recent">{t("সাম্প্রতিক সক্রিয়", "Recently active")}</option>
              <option value="name">{t("নাম", "Name")}</option>
              <option value="accuracy">{t("নির্ভুলতা", "Accuracy")}</option>
              <option value="streak">{t("স্ট্রিক", "Streak")}</option>
            </Select>
          </div>
          <p className="text-[12.5px] text-muted md:ml-auto">{t(`${n(list.length)} জন`, `${list.length} students`)}</p>
        </Toolbar>

        {list.length === 0 ? (
          <EmptyState icon={<Users className="size-5" />} title={t("কোনো শিক্ষার্থী পাওয়া যায়নি", "No students found")} action={<Button variant="outline" onClick={() => { setQ(""); setStatus("all"); setPlan("all"); setCls("all"); }}>{t("ফিল্টার মুছুন", "Clear filters")}</Button>} />
        ) : (
          <>
            <TableWrap className="hidden md:block">
              <thead><tr><Th>{t("শিক্ষার্থী", "Student")}</Th><Th>{t("ক্লাস", "Class")}</Th><Th>{t("প্ল্যান", "Plan")}</Th><Th>{t("অবস্থা", "Status")}</Th><Th className="text-right">{t("নির্ভুলতা", "Accuracy")}</Th><Th className="text-right">{t("স্ট্রিক", "Streak")}</Th><Th>{t("শেষ সক্রিয়", "Last active")}</Th><Th /></tr></thead>
              <tbody>
                {list.map((s) => (
                  <tr key={s.id} className="cursor-pointer hover:bg-surface-2/50" onClick={() => setOpenId(s.id)}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Avatar name={s.name} size={34} />
                        <div className="min-w-0"><p className="truncate font-medium text-ink">{s.name}</p><p className="truncate text-[12px] text-muted">{s.email}</p></div>
                      </div>
                    </Td>
                    <Td><p className="whitespace-nowrap">{s.className}</p><p className="text-[12px] text-muted">{s.group} · {s.board}</p></Td>
                    <Td><div className="flex items-center gap-1.5"><PlanBadge plan={s.plan} />{s.manualAccess && <span title={t("ম্যানুয়াল অ্যাক্সেস", "Manual access")}><KeyRound className="size-3.5 text-warning" /></span>}</div></Td>
                    <Td><PubBadge status={s.status} /></Td>
                    <Td className="text-right tabular-nums">{n(s.accuracy)}%</Td>
                    <Td className="text-right tabular-nums">{n(s.streak)}</Td>
                    <Td className="whitespace-nowrap text-muted">{timeAgo(s.lastActive + "T09:00:00", lang)}</Td>
                    <Td className="text-right"><ChevronRight className="ml-auto size-4 text-subtle" /></Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <ul className="divide-y divide-line md:hidden">
              {list.map((s) => (
                <li key={s.id}>
                  <button onClick={() => setOpenId(s.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                    <Avatar name={s.name} size={38} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-ink">{s.name}</p>
                      <p className="truncate text-[12px] text-muted">{s.className} · {n(s.accuracy)}%</p>
                    </div>
                    <div className="flex flex-col items-end gap-1"><PlanBadge plan={s.plan} /><PubBadge status={s.status} /></div>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <Drawer
        open={!!open}
        onClose={() => setOpenId(null)}
        title={t("শিক্ষার্থীর বিবরণ", "Student details")}
        width="max-w-lg"
        footer={open && (
          <div className="flex w-full gap-2">
            <Button variant={open.status === "suspended" ? "success" : "outline"} className="flex-1" icon={open.status === "suspended" ? <CheckCircle2 className="size-4" /> : <Ban className="size-4" />} onClick={() => (open.status === "suspended" ? toggleSuspend(open) : setConfirm(open))}>
              {open.status === "suspended" ? t("সক্রিয় করুন", "Activate") : t("স্থগিত করুন", "Suspend")}
            </Button>
            {open.status === "pending" && <Button className="flex-1" icon={<CheckCircle2 className="size-4" />} onClick={() => { upsert("adminStudents", { ...open, status: "active" }); log("অ্যাকাউন্ট অনুমোদন", open.name); toast(t("অ্যাকাউন্ট অনুমোদিত", "Account approved")); }}>{t("অনুমোদন", "Approve")}</Button>}
          </div>
        )}
      >
        {open && (
          <div className="space-y-6 p-5">
            <div className="flex items-center gap-4">
              <Avatar name={open.name} size={60} />
              <div className="min-w-0">
                <p className="text-[18px] font-bold text-ink">{open.name}</p>
                <p className="text-[12.5px] text-muted">{open.id} · {t("যোগদান", "Joined")} {fmtDate(open.joinedAt, lang)}</p>
                <div className="mt-1.5 flex gap-1.5"><PlanBadge plan={open.plan} /><PubBadge status={open.status} /></div>
              </div>
            </div>
            <div className="space-y-2 text-[13.5px]">
              <p className="flex items-center gap-2.5 text-ink-2"><Mail className="size-4 text-muted" />{open.email}</p>
              <p className="flex items-center gap-2.5 text-ink-2"><Phone className="size-4 text-muted" />{open.phone}</p>
              <p className="flex items-center gap-2.5 text-ink-2"><School className="size-4 text-muted" />{open.institution} · {open.className} · {open.group} · {open.board}</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <MiniStat label={t("নির্ভুলতা", "Accuracy")} value={`${n(open.accuracy)}%`} />
              <MiniStat label={t("পরীক্ষা", "Exams")} value={n(open.exams)} />
              <MiniStat label={t("পড়ার ঘণ্টা", "Study h")} value={n(open.studyHours)} />
              <MiniStat label={t("স্ট্রিক", "Streak")} value={<span className="flex items-center gap-1"><Flame className="size-4 text-warning" />{n(open.streak)}</span>} />
              <MiniStat label={t("AI ব্যবহার", "AI used")} value={n(open.aiUsed)} />
              <MiniStat label={t("শেষ সক্রিয়", "Last active")} value={<span className="text-[14px]">{fmtDate(open.lastActive, lang, false)}</span>} />
            </div>
            <div className="rounded-xl border border-line p-4">
              <p className="flex items-center gap-2 text-[14px] font-semibold text-ink"><Crown className="size-4 text-warning" /> {t("সাবস্ক্রিপশন ও অ্যাক্সেস", "Subscription & access")}</p>
              <p className="mt-1 text-[12.5px] text-muted">{open.plan === "free" ? t("ফ্রি প্ল্যান", "Free plan") : t(`মেয়াদ: ${fmtDate(open.planExpires, "bn")}`, `Valid until ${fmtDate(open.planExpires, "en")}`)}{open.manualAccess && <> · <Badge tone="warning">{t("ম্যানুয়াল অ্যাক্সেস", "Manual access")}</Badge></>}</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Field label={t("প্ল্যান", "Plan")}><Select value={access.plan} onChange={(e) => setAccess({ ...access, plan: e.target.value as PlanId })}>{plans.map((p) => <option key={p.id} value={p.id}>{t(p.name, p.nameEn)}</option>)}</Select></Field>
                <Field label={t("মেয়াদ", "Duration")}><Select value={access.days} onChange={(e) => setAccess({ ...access, days: Number(e.target.value) })}>{[7, 30, 90, 180, 365].map((d) => <option key={d} value={d}>{t(`${n(d)} দিন`, `${d} days`)}</option>)}</Select></Field>
              </div>
              <Button className="mt-3 w-full" variant="soft" icon={<KeyRound className="size-4" />} onClick={() => grant(open)}>{t("ম্যানুয়াল অ্যাক্সেস দিন", "Grant manual access")}</Button>
              <p className="mt-2 text-[11.5px] text-subtle">{t("পেমেন্ট গেটওয়ে চালুর আগ পর্যন্ত অফলাইন পেমেন্টের পর অ্যাক্সেস দিতে ব্যবহার করুন।", "Use for offline payments until a payment gateway is enabled.")}</p>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-surface-2 px-4 py-3 text-[12.5px] text-muted"><Target className="size-4" /> {t("লক্ষ্য ও স্টাডি প্ল্যানের তথ্য শিক্ষার্থীর প্রোফাইল থেকে আসে।", "Goals and study plan data come from the student's profile.")}</div>
          </div>
        )}
      </Drawer>
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => confirm && toggleSuspend(confirm)} title={t("অ্যাকাউন্ট স্থগিত করবেন?", "Suspend this account?")} body={t(`${confirm?.name ?? ""} আর লগইন করতে পারবে না, তবে তার ডেটা সংরক্ষিত থাকবে।`, `${confirm?.name ?? ""} won't be able to log in, but their data is kept.`)} confirmLabel={t("স্থগিত করুন", "Suspend")} cancelLabel={t("বাতিল", "Cancel")} />
    </div>
  );
}
