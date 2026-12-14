"use client";

import { useState } from "react";
import { AlertTriangle, CalendarClock, Check, ClipboardList, CreditCard, Crown, Headphones, Lock, RefreshCw, ShieldCheck, Sparkles, X, Zap } from "lucide-react";
import { PricingCards } from "@/components/pricing-cards";
import { Badge, Button, Card, CardHeader, PageHeader, Progress, Switch } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { today, usePlan, useStore } from "@/lib/store";
import { useDate, useN, useT } from "@/lib/i18n";
import type { Billing, PlanId } from "@/lib/types";
import { cn, daysBetween } from "@/lib/utils";

export default function MembershipView() {
  const t = useT();
  const n = useN();
  const d = useDate();
  const toast = useToast();
  const plan = usePlan();
  const plans = useStore((s) => s.plans).filter((p) => p.active);
  const sub = useStore((s) => s.subscription);
  const usage = useStore((s) => s.usage);
  const { setPlan, setAutoRenew } = useStore.getState();
  const [pending, setPending] = useState<{ plan: PlanId; billing: Billing } | null>(null);
  const daysLeft = Math.max(0, daysBetween(today(), sub.expiresAt));
  const isFree = sub.plan === "free";
  const target = pending ? plans.find((p) => p.id === pending.plan) : null;
  const price = target ? (pending!.billing === "monthly" ? target.monthly : target.yearly) : 0;

  function confirm() {
    if (!pending || !target) return;
    setPlan(pending.plan, pending.billing);
    toast(t(`${target.name} প্ল্যান চালু হয়েছে (ডেমো)`, `${target.nameEn} plan activated (demo)`), { body: t("কোনো পেমেন্ট নেওয়া হয়নি — এটি শুধু ডেমো অ্যাক্সেস পরিবর্তন।", "No payment taken — this only changes demo access.") });
    setPending(null);
  }

  const rows: [string, (p: (typeof plans)[number]) => React.ReactNode][] = [
    [t("দৈনিক পরীক্ষা", "Daily exams"), (p) => n(p.examsPerDay)],
    [t("দৈনিক AI প্রশ্ন", "Daily AI questions"), (p) => n(p.aiPerDay)],
    [t("লার্নিং কনটেন্ট", "Learning content"), (p) => (p.contentAccess === "full" ? t("সব অধ্যায়", "All chapters") : t("প্রতি বিষয়ে ২ অধ্যায়", "2 chapters/subject"))],
    ["One Shot", (p) => (p.oneShot ? <Check className="mx-auto size-4 text-success" /> : <X className="mx-auto size-4 text-subtle" />)],
    [t("অধ্যায় অডিও", "Chapter audio"), (p) => (p.audio ? <Check className="mx-auto size-4 text-success" /> : <X className="mx-auto size-4 text-subtle" />)],
    [t("অগ্রগতি রিপোর্ট", "Progress reports"), (p) => (p.reports === "detailed" ? t("বিস্তারিত", "Detailed") : t("বেসিক", "Basic"))],
  ];

  return (
    <div>
      <PageHeader title={t("মেম্বারশিপ", "Membership")} subtitle={t("আপনার প্ল্যান, মেয়াদ, ব্যবহারের সীমা এবং আপগ্রেড অপশন।", "Your plan, validity, usage limits and upgrade options.")} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="overflow-hidden">
          <div className="relative bg-[linear-gradient(135deg,var(--primary),var(--violet))] p-6 text-white">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13px] text-white/75">{t("বর্তমান প্ল্যান", "Current plan")}</p>
                <p className="mt-1 flex items-center gap-2 text-[28px] font-bold"><Crown className="size-6" /> {t(plan.name, plan.nameEn)}</p>
                <p className="mt-1 text-[13.5px] text-white/80">{plan.tagline}</p>
              </div>
              <Badge className="!bg-white/15 !text-white">{sub.billing === "monthly" ? t("মাসিক", "Monthly") : t("বার্ষিক", "Yearly")}</Badge>
            </div>
            {!isFree && <p className="mt-5 text-[22px] font-bold">৳{n(sub.billing === "monthly" ? plan.monthly : plan.yearly)}<span className="text-[14px] font-normal text-white/70"> / {sub.billing === "monthly" ? t("মাস", "month") : t("বছর", "year")}</span></p>}
          </div>
          <div className="grid gap-px bg-line sm:grid-cols-3">
            {[
              [CalendarClock, t("শুরু", "Started"), d(sub.startedAt)],
              [ShieldCheck, t("মেয়াদ শেষ", "Valid until"), isFree ? t("সীমাহীন", "No expiry") : d(sub.expiresAt)],
              [RefreshCw, t("নবায়ন", "Renewal"), isFree ? "—" : sub.autoRenew ? t("স্বয়ংক্রিয় চালু", "Auto-renew on") : t("ম্যানুয়াল", "Manual")],
            ].map(([I, l, v]) => {
              const Icon = I as typeof Crown;
              return (
                <div key={l as string} className="flex items-center gap-3 bg-surface px-5 py-4">
                  <Icon className="size-4.5 text-muted" />
                  <div><p className="text-[12px] text-muted">{l as string}</p><p className="text-[14.5px] font-semibold text-ink">{v as string}</p></div>
                </div>
              );
            })}
          </div>
          {!isFree && (
            <div className="space-y-4 p-5">
              <div>
                <div className="mb-1.5 flex justify-between text-[13px]"><span className="text-ink-2">{t("মেয়াদের বাকি", "Validity remaining")}</span><b className="text-ink">{t(`${n(daysLeft)} দিন`, `${daysLeft} days`)}</b></div>
                <Progress value={(daysLeft / (sub.billing === "monthly" ? 30 : 365)) * 100} tone={daysLeft <= 7 ? "warning" : "primary"} />
              </div>
              {daysLeft <= 14 && !sub.autoRenew && (
                <div className="flex items-start gap-2.5 rounded-xl bg-warning-soft px-4 py-3 text-[13.5px] text-ink-2">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                  <span className="flex-1">{t(`আপনার প্ল্যানের মেয়াদ ${n(daysLeft)} দিন পর শেষ হবে। মেয়াদ শেষ হলে অ্যাকাউন্ট ফ্রি প্ল্যানে চলে যাবে।`, `Your plan expires in ${daysLeft} days. After that, your account moves to the Free plan.`)}</span>
                </div>
              )}
              <div className="flex flex-col gap-3 rounded-xl border border-line p-4 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <p className="text-[14px] font-medium text-ink">{t("স্বয়ংক্রিয় নবায়ন", "Auto-renew")}</p>
                  <p className="text-[12.5px] text-muted">{t("পেমেন্ট গেটওয়ে যুক্ত হলে কার্যকর হবে (ডেমোতে শুধু সেটিং)", "Takes effect once a payment gateway is connected (setting only in demo)")}</p>
                </div>
                <Switch checked={sub.autoRenew} onChange={(v) => { setAutoRenew(v); toast(v ? t("স্বয়ংক্রিয় নবায়ন চালু", "Auto-renew on") : t("স্বয়ংক্রিয় নবায়ন বন্ধ", "Auto-renew off"), { tone: "info" }); }} label={t("স্বয়ংক্রিয় নবায়ন", "Auto-renew")} />
              </div>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title={t("আজকের ব্যবহার", "Today's usage")} subtitle={t("রাত ১২টায় রিসেট হয়", "Resets at midnight")} />
          <div className="space-y-5 p-5">
            {[
              [ClipboardList, t("পরীক্ষা", "Exams"), usage.exams, plan.examsPerDay, "primary"],
              [Sparkles, t("AI টিউটর প্রশ্ন", "AI Tutor questions"), usage.ai, plan.aiPerDay, "violet"],
            ].map(([I, l, u, max, tone]) => {
              const Icon = I as typeof Crown;
              const full = (u as number) >= (max as number);
              return (
                <div key={l as string}>
                  <div className="mb-1.5 flex items-center justify-between text-[13.5px]">
                    <span className="flex items-center gap-2 text-ink-2"><Icon className="size-4 text-muted" /> {l as string}</span>
                    <b className={cn("tabular-nums", full ? "text-danger" : "text-ink")}>{n(u as number)} / {n(max as number)}</b>
                  </div>
                  <Progress value={((u as number) / (max as number)) * 100} tone={full ? "danger" : (tone as "primary")} />
                </div>
              );
            })}
            <div className="space-y-2.5 border-t border-line pt-4 text-[13.5px]">
              {[
                [Zap, "One Shot", plan.oneShot],
                [Headphones, t("অধ্যায় অডিও", "Chapter audio"), plan.audio],
                [Lock, t("সব অধ্যায়", "All chapters"), plan.contentAccess === "full"],
              ].map(([I, l, ok]) => {
                const Icon = I as typeof Crown;
                return (
                  <div key={l as string} className="flex items-center gap-2.5">
                    <Icon className="size-4 text-muted" />
                    <span className="flex-1 text-ink-2">{l as string}</span>
                    {ok ? <Badge tone="success"><Check className="size-3" /> {t("চালু", "Included")}</Badge> : <Badge tone="warning"><Lock className="size-3" /> {t("লক", "Locked")}</Badge>}
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      <h2 className="mb-1 mt-10 text-[20px] font-bold text-ink">{t("প্ল্যান পরিবর্তন করুন", "Change plan")}</h2>
      <p className="mb-6 text-[14px] text-muted">{t("যেকোনো সময় আপগ্রেড বা ডাউনগ্রেড করুন।", "Upgrade or downgrade anytime.")}</p>
      <PricingCards current={{ plan: sub.plan, billing: sub.billing }} onSelect={(p, b) => { if (p === sub.plan && b === sub.billing) return toast(t("এটিই আপনার বর্তমান প্ল্যান", "This is your current plan"), { tone: "info" }); setPending({ plan: p, billing: b }); }} />

      <Card className="mt-8 overflow-x-auto">
        <CardHeader title={t("ফিচার তুলনা", "Feature comparison")} />
        <table className="w-full min-w-[520px] text-[14px]">
          <thead>
            <tr className="border-b border-line text-[13px]">
              <th className="px-5 py-3 text-left font-medium text-muted">{t("ফিচার", "Feature")}</th>
              {plans.map((p) => <th key={p.id} className={cn("px-3 py-3 text-center font-semibold", p.id === sub.plan ? "text-primary" : "text-ink")}>{t(p.name, p.nameEn)}{p.id === sub.plan && <span className="block text-[11px] font-normal">{t("বর্তমান", "Current")}</span>}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(([l, f]) => (
              <tr key={l} className="border-b border-line last:border-0">
                <td className="px-5 py-3 text-ink-2">{l}</td>
                {plans.map((p) => <td key={p.id} className={cn("px-3 py-3 text-center text-ink", p.id === sub.plan && "bg-primary-soft/40")}>{f(p)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal
        open={!!pending}
        onClose={() => setPending(null)}
        title={target ? t(`${target.name} প্ল্যানে পরিবর্তন`, `Switch to ${target.nameEn}`) : ""}
        footer={<><Button variant="outline" onClick={() => setPending(null)}>{t("বাতিল", "Cancel")}</Button><Button onClick={confirm}>{t("ডেমো মোডে প্রয়োগ করুন", "Apply in demo mode")}</Button></>}
      >
        {target && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-line p-4">
              <div>
                <p className="text-[15px] font-semibold text-ink">{t(target.name, target.nameEn)} · {pending!.billing === "monthly" ? t("মাসিক", "Monthly") : t("বার্ষিক", "Yearly")}</p>
                <p className="text-[12.5px] text-muted">{t(`দিনে ${n(target.examsPerDay)} পরীক্ষা · ${n(target.aiPerDay)} AI প্রশ্ন`, `${target.examsPerDay} exams · ${target.aiPerDay} AI questions per day`)}</p>
              </div>
              <p className="text-[20px] font-bold text-ink">{price ? `৳${n(price)}` : t("ফ্রি", "Free")}</p>
            </div>
            <div className="flex gap-3 rounded-xl bg-info-soft px-4 py-3 text-[13.5px] text-ink-2">
              <CreditCard className="mt-0.5 size-4 shrink-0 text-info" />
              <p>{t("পেমেন্ট গেটওয়ে (যেমন bKash/SSLCommerz) এই ডেমোতে সংযুক্ত নয়। নিচের বাটনে চাপলে কোনো টাকা কাটা হবে না — শুধু ডেমো অ্যাক্সেস পরিবর্তন হবে। লাইভ সংস্করণে গেটওয়ে যুক্ত হবে ক্লায়েন্টের অনুমোদন সাপেক্ষে।", "The payment gateway (e.g. bKash/SSLCommerz) isn't connected in this demo. Clicking below charges nothing — it only changes demo access. A live gateway is subject to client approval.")}</p>
            </div>
            <p className="text-[12px] text-subtle">{t("মূল্যগুলো উদাহরণস্বরূপ; চূড়ান্ত মূল্য ক্লায়েন্ট নির্ধারণ করবেন।", "Prices are illustrative; the client sets final pricing.")}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
