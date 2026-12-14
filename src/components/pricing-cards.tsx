"use client";

import { useState } from "react";
import { Check, Minus } from "lucide-react";
import { useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import type { Billing, PlanDef, PlanId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge, Button, Segmented } from "./ui/primitives";
import { BookOpen, ClipboardCheck, Crown, LayoutDashboard, ShieldCheck, Smartphone, Sparkles, Target, Users } from "lucide-react";

export const FEATURE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  layout: LayoutDashboard, book: BookOpen, clipboard: ClipboardCheck, target: Target, sparkles: Sparkles, users: Users, crown: Crown, shield: ShieldCheck, smartphone: Smartphone,
};

export function planFeatures(p: PlanDef, t: (a: string, b?: string) => string, n: (x: number) => string) {
  return [
    { label: t(`দিনে ${n(p.examsPerDay)}টি MCQ / মডেল টেস্ট`, `${p.examsPerDay} MCQ / model tests per day`), on: true },
    { label: t(`দিনে ${n(p.aiPerDay)}টি AI টিউটর প্রশ্ন`, `${p.aiPerDay} AI Tutor questions per day`), on: true },
    { label: p.contentAccess === "full" ? t("সব অধ্যায়ের লেসন ও উদাহরণ", "All chapter lessons & examples") : t("প্রতি বিষয়ে প্রথম ২টি অধ্যায়", "First 2 chapters per subject"), on: true },
    { label: t("One Shot কনটেন্ট", "One Shot content"), on: p.oneShot },
    { label: t("অধ্যায়ভিত্তিক অডিও", "Chapter audio"), on: p.audio },
    { label: t("বিস্তারিত অগ্রগতি রিপোর্ট", "Detailed progress reports"), on: p.reports === "detailed" },
    { label: t("Mistake Book ও স্টাডি প্ল্যানার", "Mistake Book & study planner"), on: true },
    { label: t("স্টুডেন্ট কমিউনিটি", "Student community"), on: true },
  ];
}

export function PricingCards({ onSelect, current, compact }: { onSelect?: (plan: PlanId, billing: Billing) => void; current?: { plan: PlanId; billing: Billing }; compact?: boolean }) {
  const plans = useStore((s) => s.plans).filter((p) => p.active);
  const [billing, setBilling] = useState<Billing>(current?.billing ?? "monthly");
  const t = useT();
  const n = useN();
  return (
    <div>
      <div className="mb-8 flex flex-col items-center gap-2">
        <Segmented
          value={billing}
          onChange={setBilling}
          options={[
            { value: "monthly", label: t("মাসিক", "Monthly") },
            { value: "yearly", label: (<>{t("বার্ষিক", "Yearly")} <Badge tone="success" className="!px-1.5 !py-0 !text-[10.5px]">{t("২ মাস ফ্রি", "2 months free")}</Badge></>) },
          ]}
        />
      </div>
      <div className={cn("grid gap-5 md:grid-cols-3", compact && "gap-4")}>
        {plans.map((p) => {
          const featured = p.id === "standard";
          const price = billing === "monthly" ? p.monthly : p.yearly;
          const isCurrent = current?.plan === p.id && current?.billing === billing;
          return (
            <div
              key={p.id}
              className={cn(
                "relative flex flex-col rounded-2xl border bg-surface p-6",
                featured ? "border-primary shadow-pop ring-1 ring-primary" : "border-line shadow-card",
              )}
            >
              {featured && (
                <span className="absolute -top-3 left-6 rounded-full bg-primary px-2.5 py-0.5 text-[11.5px] font-semibold text-primary-ink">{t("সবচেয়ে জনপ্রিয়", "Most popular")}</span>
              )}
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-ink">{t(p.name, p.nameEn)}</h3>
                {isCurrent && <Badge tone="success" dot>{t("বর্তমান প্ল্যান", "Current plan")}</Badge>}
              </div>
              <p className="mt-1 text-[13.5px] text-muted">{p.tagline}</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-[34px] font-bold tracking-tight text-ink">৳{n(price)}</span>
                <span className="text-sm text-muted">/{billing === "monthly" ? t("মাস", "mo") : t("বছর", "yr")}</span>
              </div>
              {billing === "yearly" && p.monthly > 0 && (
                <p className="mt-1 text-xs text-success">{t(`মাসিক হিসাবে ৳${n(Math.round(p.yearly / 12))}`, `৳${Math.round(p.yearly / 12)}/mo billed yearly`)}</p>
              )}
              <ul className="mt-6 flex-1 space-y-2.5">
                {planFeatures(p, t, (x) => n(x)).map((f) => (
                  <li key={f.label} className={cn("flex items-start gap-2.5 text-[13.5px]", f.on ? "text-ink-2" : "text-subtle line-through decoration-line-strong")}>
                    {f.on ? <Check className="mt-0.5 size-4 shrink-0 text-success" /> : <Minus className="mt-0.5 size-4 shrink-0 text-subtle" />}
                    {f.label}
                  </li>
                ))}
              </ul>
              <div className="mt-7">
                {onSelect ? (
                  <Button className="w-full" variant={featured ? "primary" : "outline"} disabled={isCurrent} onClick={() => onSelect(p.id, billing)}>
                    {isCurrent ? t("চালু আছে", "Active") : current && plans.findIndex((x) => x.id === p.id) < plans.findIndex((x) => x.id === current.plan) ? t("এই প্ল্যানে যান", "Switch to this plan") : t("আপগ্রেড করুন", "Upgrade")}
                  </Button>
                ) : (
                  <Button href="/register" className="w-full" variant={featured ? "primary" : "outline"}>
                    {p.monthly === 0 ? t("ফ্রি শুরু করুন", "Start free") : t(`${p.name} বেছে নিন`, `Choose ${p.nameEn}`)}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-center text-xs text-subtle">
        {t("* প্রদর্শিত মূল্য ডেমোর জন্য উদাহরণমাত্র; চূড়ান্ত মূল্য ক্লায়েন্ট নির্ধারণ করবেন। অনলাইন পেমেন্ট শুধু অনুমোদিত গেটওয়ে সংযুক্ত হলে চালু হবে।", "* Prices are illustrative for the demo; final pricing is set by the client. Online payment is enabled only with an approved gateway.")}
      </p>
    </div>
  );
}
