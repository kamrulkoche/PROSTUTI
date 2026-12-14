"use client";

import { useState } from "react";
import { Bell, Building2, Mail, MessageSquare, Plug, RotateCcw, ScrollText, Sparkles, Wallet, Search } from "lucide-react";
import { Badge, Button, Card, CardHeader, Field, Input, PageHeader } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { timeAgo } from "@/lib/utils";

export default function AdminSettings() {
  const t = useT();
  const toast = useToast();
  const lang = useStore((s) => s.lang);
  const audit = useStore((s) => s.audit);
  const { log, resetDemo } = useStore.getState();
  const [org, setOrg] = useState({ name: "Prostuti", company: "BISWAS IT FIRM", email: "support@prostuti.example", phone: "+880 1700-000000" });
  const [reset, setReset] = useState(false);
  const [aq, setAq] = useState("");

  const integrations = [
    { icon: Mail, name: t("ইমেইল (রিমাইন্ডার ও পাসওয়ার্ড রিসেট)", "Email (reminders & password reset)"), status: "planned", note: t("প্রোডাকশনে SMTP/ট্রানজ্যাকশনাল ইমেইল সার্ভিস", "SMTP / transactional email in production") },
    { icon: Sparkles, name: t("AI মডেল API", "AI model API"), status: "planned", note: t("ডেমোতে সিমুলেটেড উত্তর; প্রোডাকশনে কোটা-সীমিত API", "Simulated in demo; quota-limited API in production") },
    { icon: Bell, name: t("ব্রাউজার পুশ নোটিফিকেশন", "Browser push notifications"), status: "planned", note: t("PWA সার্ভিস ওয়ার্কার দিয়ে", "Via the PWA service worker") },
    { icon: Wallet, name: t("পেমেন্ট গেটওয়ে (bKash / SSLCommerz)", "Payment gateway (bKash / SSLCommerz)"), status: "approval", note: t("অতিরিক্ত — ক্লায়েন্টের অনুমোদন সাপেক্ষ", "Additional — subject to client approval") },
    { icon: MessageSquare, name: t("SMS / OTP", "SMS / OTP"), status: "approval", note: t("অতিরিক্ত — ক্লায়েন্টের অনুমোদন সাপেক্ষ", "Additional — subject to client approval") },
  ];
  const audits = audit.filter((a) => (a.action + a.target + a.actor).toLowerCase().includes(aq.toLowerCase()));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title={t("সেটিংস", "Settings")} subtitle={t("প্ল্যাটফর্ম তথ্য, ইন্টিগ্রেশন অবস্থা ও অডিট লগ।", "Platform details, integration status and audit log.")} />

      <Card>
        <CardHeader title={t("প্ল্যাটফর্ম তথ্য", "Platform details")} icon={<Building2 className="size-4" />} />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Field label={t("প্ল্যাটফর্মের নাম", "Platform name")}><Input value={org.name} onChange={(e) => setOrg({ ...org, name: e.target.value })} /></Field>
          <Field label={t("প্রতিষ্ঠান", "Company")}><Input value={org.company} onChange={(e) => setOrg({ ...org, company: e.target.value })} /></Field>
          <Field label={t("সাপোর্ট ইমেইল", "Support email")}><Input type="email" value={org.email} onChange={(e) => setOrg({ ...org, email: e.target.value })} /></Field>
          <Field label={t("সাপোর্ট ফোন", "Support phone")}><Input value={org.phone} onChange={(e) => setOrg({ ...org, phone: e.target.value })} /></Field>
          <div className="sm:col-span-2"><Button onClick={() => { log("প্ল্যাটফর্ম তথ্য আপডেট", org.name); toast(t("সংরক্ষিত হয়েছে", "Saved")); }}>{t("সংরক্ষণ", "Save")}</Button></div>
        </div>
      </Card>

      <Card>
        <CardHeader title={t("ইন্টিগ্রেশন অবস্থা", "Integration status")} subtitle={t("এই ডেমোতে কোনো বাহ্যিক সার্ভিস সংযুক্ত নয়", "No external services are connected in this demo")} icon={<Plug className="size-4" />} />
        <ul className="divide-y divide-line">
          {integrations.map((i) => (
            <li key={i.name} className="flex items-center gap-3 px-5 py-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-muted"><i.icon className="size-4" /></span>
              <div className="min-w-0 flex-1"><p className="text-[14px] font-medium text-ink">{i.name}</p><p className="text-[12px] text-muted">{i.note}</p></div>
              {i.status === "planned" ? <Badge tone="info">{t("সংযুক্ত নয় · পরিকল্পিত", "Not connected · planned")}</Badge> : <Badge tone="warning">{t("অনুমোদন সাপেক্ষ", "Needs approval")}</Badge>}
            </li>
          ))}
        </ul>
      </Card>

      <Card id="audit" className="scroll-mt-24">
        <CardHeader title={t("অডিট লগ", "Audit log")} subtitle={t("সব অ্যাডমিন কার্যক্রম", "All admin actions")} icon={<ScrollText className="size-4" />} action={<div className="relative w-48"><Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-subtle" /><Input value={aq} onChange={(e) => setAq(e.target.value)} placeholder={t("খুঁজুন", "Search")} className="h-8 pl-8 text-[12.5px]" aria-label="Search audit" /></div>} />
        <ul className="max-h-[420px] divide-y divide-line overflow-y-auto">
          {audits.map((a) => (
            <li key={a.id} className="flex items-start gap-3 px-5 py-3">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
              <div className="min-w-0 flex-1"><p className="text-[13.5px] text-ink"><b className="font-semibold">{a.action}</b> · <span className="text-ink-2">{a.target}</span></p><p className="text-[12px] text-muted">{a.actor}</p></div>
              <span className="shrink-0 text-[12px] text-subtle">{timeAgo(a.at, lang)}</span>
            </li>
          ))}
          {!audits.length && <li className="px-5 py-8 text-center text-[13px] text-muted">{t("কিছু পাওয়া যায়নি", "Nothing found")}</li>}
        </ul>
      </Card>

      <Card className="border-danger/30">
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
          <div className="flex-1"><p className="text-[14.5px] font-semibold text-ink">{t("ডেমো ডেটা রিসেট", "Reset demo data")}</p><p className="text-[12.5px] text-muted">{t("প্রশ্ন, শিক্ষার্থী, পোস্ট ও সব পরিবর্তন নমুনা অবস্থায় ফেরান।", "Restore questions, students, posts and all changes to the sample state.")}</p></div>
          <Button variant="outline" icon={<RotateCcw className="size-4" />} onClick={() => setReset(true)}>{t("রিসেট", "Reset")}</Button>
        </div>
      </Card>
      <ConfirmDialog open={reset} onClose={() => setReset(false)} onConfirm={() => { resetDemo(); toast(t("ডেমো ডেটা রিসেট হয়েছে", "Demo data reset")); }} title={t("ডেমো ডেটা রিসেট করবেন?", "Reset demo data?")} body={t("সব পরিবর্তন মুছে নমুনা ডেটা ফিরে আসবে।", "All changes will be cleared.")} confirmLabel={t("রিসেট", "Reset")} />
    </div>
  );
}
