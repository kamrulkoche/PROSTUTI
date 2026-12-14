"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Crown, KeyRound, Pencil, Users, X } from "lucide-react";
import { PlanBadge, TableWrap, Td, Th } from "@/components/admin/ui";
import { Badge, Button, Card, CardHeader, Field, Input, PageHeader, Select, Switch } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { today, useStore } from "@/lib/store";
import { useDate, useN, useT } from "@/lib/i18n";
import type { PlanDef } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function PlansAdmin() {
  const t = useT();
  const n = useN();
  const d = useDate();
  const toast = useToast();
  const plans = useStore((s) => s.plans);
  const students = useStore((s) => s.adminStudents);
  const { upsert, log } = useStore.getState();
  const [edit, setEdit] = useState<PlanDef | null>(null);
  const [err, setErr] = useState("");
  const manual = students.filter((s) => s.manualAccess);
  const now = new Date(today() + "T00:00:00").getTime();
  const expiring = students.filter((s) => s.plan !== "free" && s.planExpires && (new Date(s.planExpires).getTime() - now) / 864e5 <= 14 && new Date(s.planExpires).getTime() - now >= 0);

  function save() {
    if (!edit) return;
    if (edit.examsPerDay < 1 || edit.aiPerDay < 1) return setErr(t("দৈনিক সীমা কমপক্ষে ১ হতে হবে", "Daily limits must be at least 1"));
    if (edit.id !== "free" && (edit.monthly <= 0 || edit.yearly <= 0)) return setErr(t("পেইড প্ল্যানের মূল্য দিন", "Set prices for paid plans"));
    upsert("plans", edit);
    log("প্ল্যান আপডেট", `${edit.name}: ${edit.examsPerDay} পরীক্ষা, ${edit.aiPerDay} AI/দিন`);
    toast(t("প্ল্যান আপডেট হয়েছে", "Plan updated"), { body: t("নতুন সীমা সাথে সাথে শিক্ষার্থীদের জন্য কার্যকর", "New limits apply to students immediately") });
    setEdit(null);
  }

  return (
    <div>
      <PageHeader title={t("সাবস্ক্রিপশন প্ল্যান", "Subscription plans")} subtitle={t("মূল্য, মেয়াদ, দৈনিক পরীক্ষা ও AI সীমা এবং কনটেন্ট অ্যাক্সেস নিয়ন্ত্রণ।", "Control pricing, validity, daily exam & AI limits and content access.")} />
      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((p) => {
          const count = students.filter((s) => s.plan === p.id).length;
          return (
            <Card key={p.id} className={cn("flex flex-col p-5", !p.active && "opacity-60")}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="flex items-center gap-2 text-[18px] font-bold text-ink"><Crown className={cn("size-5", p.id === "premium" ? "text-violet" : p.id === "standard" ? "text-primary" : "text-muted")} />{t(p.name, p.nameEn)}</p>
                  <p className="text-[12.5px] text-muted">{p.tagline}</p>
                </div>
                {p.active ? <Badge tone="success" dot>{t("সক্রিয়", "Active")}</Badge> : <Badge>{t("নিষ্ক্রিয়", "Inactive")}</Badge>}
              </div>
              <p className="mt-4 text-[26px] font-bold text-ink">৳{n(p.monthly)}<span className="text-[13px] font-normal text-muted"> /{t("মাস", "mo")}</span> <span className="text-[14px] font-medium text-muted">· ৳{n(p.yearly)}/{t("বছর", "yr")}</span></p>
              <ul className="mt-4 flex-1 space-y-2 text-[13.5px] text-ink-2">
                <li className="flex justify-between"><span>{t("দৈনিক পরীক্ষা", "Daily exams")}</span><b className="text-ink">{n(p.examsPerDay)}</b></li>
                <li className="flex justify-between"><span>{t("দৈনিক AI প্রশ্ন", "Daily AI questions")}</span><b className="text-ink">{n(p.aiPerDay)}</b></li>
                <li className="flex justify-between"><span>{t("কনটেন্ট", "Content")}</span><b className="text-ink">{p.contentAccess === "full" ? t("সব অধ্যায়", "All chapters") : t("সীমিত", "Limited")}</b></li>
                <li className="flex justify-between"><span>One Shot</span>{p.oneShot ? <Check className="size-4 text-success" /> : <X className="size-4 text-subtle" />}</li>
                <li className="flex justify-between"><span>{t("অডিও", "Audio")}</span>{p.audio ? <Check className="size-4 text-success" /> : <X className="size-4 text-subtle" />}</li>
                <li className="flex justify-between"><span>{t("রিপোর্ট", "Reports")}</span><b className="text-ink">{p.reports === "detailed" ? t("বিস্তারিত", "Detailed") : t("বেসিক", "Basic")}</b></li>
              </ul>
              <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                <span className="flex items-center gap-1.5 text-[13px] text-muted"><Users className="size-4" />{t(`${n(count)} জন শিক্ষার্থী`, `${count} students`)}</span>
                <Button size="sm" variant="outline" icon={<Pencil className="size-3.5" />} onClick={() => { setErr(""); setEdit(p); }}>{t("সম্পাদনা", "Edit")}</Button>
              </div>
            </Card>
          );
        })}
      </div>
      <p className="mt-3 text-[12px] text-subtle">{t("* মূল্যগুলো ডেমোর জন্য উদাহরণ। অনলাইন পেমেন্ট গেটওয়ে অনুমোদন সাপেক্ষে যুক্ত হবে; ততক্ষণ ম্যানুয়াল অ্যাক্সেস ব্যবহার করা যায়।", "* Prices are illustrative. An online payment gateway is subject to approval; manual access works in the meantime.")}</p>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title={t("ম্যানুয়াল অ্যাক্সেস", "Manual access")} subtitle={t("অ্যাডমিন দ্বারা দেওয়া প্ল্যান অ্যাক্সেস", "Plan access granted by admins")} icon={<KeyRound className="size-4" />} action={<Button href="/admin/students" size="xs" variant="ghost">{t("শিক্ষার্থী থেকে দিন", "Grant from Students")}</Button>} />
          {manual.length ? (
            <TableWrap className="[&_table]:min-w-[480px]">
              <thead><tr><Th>{t("শিক্ষার্থী", "Student")}</Th><Th>{t("প্ল্যান", "Plan")}</Th><Th>{t("মেয়াদ", "Valid until")}</Th></tr></thead>
              <tbody>{manual.map((s) => <tr key={s.id}><Td className="font-medium text-ink">{s.name}</Td><Td><PlanBadge plan={s.plan} /></Td><Td>{d(s.planExpires)}</Td></tr>)}</tbody>
            </TableWrap>
          ) : <p className="px-5 py-8 text-center text-[13px] text-muted">{t("এখনো কোনো ম্যানুয়াল অ্যাক্সেস দেওয়া হয়নি। শিক্ষার্থী পাতায় গিয়ে কোনো শিক্ষার্থীকে খুলুন।", "No manual access yet. Open a student on the Students page to grant it.")}</p>}
        </Card>
        <Card>
          <CardHeader title={t("১৪ দিনের মধ্যে মেয়াদ শেষ", "Expiring within 14 days")} subtitle={t("রিমাইন্ডার স্বয়ংক্রিয়ভাবে যাবে", "Reminders are sent automatically")} />
          {expiring.length ? (
            <TableWrap className="[&_table]:min-w-[480px]">
              <thead><tr><Th>{t("শিক্ষার্থী", "Student")}</Th><Th>{t("প্ল্যান", "Plan")}</Th><Th>{t("মেয়াদ শেষ", "Expires")}</Th></tr></thead>
              <tbody>{expiring.map((s) => <tr key={s.id}><Td><Link href={`/admin/students?q=${encodeURIComponent(s.name)}`} className="font-medium text-ink hover:text-primary">{s.name}</Link></Td><Td><PlanBadge plan={s.plan} /></Td><Td>{d(s.planExpires)}</Td></tr>)}</tbody>
            </TableWrap>
          ) : <p className="px-5 py-8 text-center text-[13px] text-muted">{t("আগামী ১৪ দিনে কারও মেয়াদ শেষ হচ্ছে না।", "No plans expire in the next 14 days.")}</p>}
        </Card>
      </div>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit ? t(`${edit.name} প্ল্যান সম্পাদনা`, `Edit ${edit.nameEn} plan`) : ""} footer={<><Button variant="outline" onClick={() => setEdit(null)}>{t("বাতিল", "Cancel")}</Button><Button onClick={save}>{t("সংরক্ষণ", "Save")}</Button></>}>
        {edit && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("ট্যাগলাইন", "Tagline")} className="sm:col-span-2"><Input value={edit.tagline} onChange={(e) => setEdit({ ...edit, tagline: e.target.value })} /></Field>
            <Field label={t("মাসিক মূল্য (৳)", "Monthly price (৳)")}><Input type="number" min={0} value={edit.monthly} disabled={edit.id === "free"} onChange={(e) => { setEdit({ ...edit, monthly: Number(e.target.value) }); setErr(""); }} /></Field>
            <Field label={t("বার্ষিক মূল্য (৳)", "Yearly price (৳)")}><Input type="number" min={0} value={edit.yearly} disabled={edit.id === "free"} onChange={(e) => { setEdit({ ...edit, yearly: Number(e.target.value) }); setErr(""); }} /></Field>
            <Field label={t("দৈনিক পরীক্ষা সীমা", "Daily exam limit")} error={err}><Input type="number" min={1} value={edit.examsPerDay} onChange={(e) => { setEdit({ ...edit, examsPerDay: Number(e.target.value) }); setErr(""); }} /></Field>
            <Field label={t("দৈনিক AI সীমা", "Daily AI limit")} hint={t("অসীম AI ব্যবহার স্কোপের বাইরে", "Unlimited AI is out of scope")}><Input type="number" min={1} max={500} value={edit.aiPerDay} onChange={(e) => { setEdit({ ...edit, aiPerDay: Math.min(500, Number(e.target.value)) }); setErr(""); }} /></Field>
            <Field label={t("কনটেন্ট অ্যাক্সেস", "Content access")}><Select value={edit.contentAccess} onChange={(e) => setEdit({ ...edit, contentAccess: e.target.value as PlanDef["contentAccess"] })}><option value="limited">{t("সীমিত (প্রতি বিষয়ে ২ অধ্যায়)", "Limited (2 chapters/subject)")}</option><option value="full">{t("সব অধ্যায়", "All chapters")}</option></Select></Field>
            <Field label={t("রিপোর্ট", "Reports")}><Select value={edit.reports} onChange={(e) => setEdit({ ...edit, reports: e.target.value as PlanDef["reports"] })}><option value="basic">{t("বেসিক", "Basic")}</option><option value="detailed">{t("বিস্তারিত", "Detailed")}</option></Select></Field>
            <div className="flex items-center justify-between rounded-xl border border-line px-4 py-3"><span className="text-[14px] text-ink">One Shot</span><Switch checked={edit.oneShot} onChange={(v) => setEdit({ ...edit, oneShot: v })} label="One Shot" /></div>
            <div className="flex items-center justify-between rounded-xl border border-line px-4 py-3"><span className="text-[14px] text-ink">{t("অধ্যায় অডিও", "Chapter audio")}</span><Switch checked={edit.audio} onChange={(v) => setEdit({ ...edit, audio: v })} label="Audio" /></div>
            <div className="flex items-center justify-between rounded-xl border border-line px-4 py-3 sm:col-span-2"><span className="text-[14px] text-ink">{t("নতুন সাবস্ক্রিপশনের জন্য সক্রিয়", "Available for new subscriptions")}</span><Switch checked={edit.active} onChange={(v) => setEdit({ ...edit, active: v })} label="Active" /></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
