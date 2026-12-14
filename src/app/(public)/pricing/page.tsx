"use client";

import { Check, Minus } from "lucide-react";
import { SectionHead } from "@/components/public/section-head";
import { PricingCards } from "@/components/pricing-cards";
import { Accordion, Card } from "@/components/ui/primitives";
import { FAQS } from "@/lib/data/marketing";
import { useN, useT } from "@/lib/i18n";
import { useStore } from "@/lib/store";

export default function PricingPage() {
  const t = useT();
  const n = useN();
  const plans = useStore((s) => s.plans).filter((p) => p.active);
  const rows: { label: string; get: (p: (typeof plans)[number]) => React.ReactNode }[] = [
    { label: t("দৈনিক MCQ / মডেল টেস্ট", "Daily MCQ / model tests"), get: (p) => n(p.examsPerDay) },
    { label: t("দৈনিক AI টিউটর প্রশ্ন", "Daily AI Tutor questions"), get: (p) => n(p.aiPerDay) },
    { label: t("লেসন ও উদাহরণ", "Lessons & examples"), get: (p) => (p.contentAccess === "full" ? t("সব অধ্যায়", "All chapters") : t("প্রথম ২টি অধ্যায়", "First 2 chapters")) },
    { label: t("One Shot কনটেন্ট", "One Shot content"), get: (p) => p.oneShot },
    { label: t("অধ্যায় অডিও", "Chapter audio"), get: (p) => p.audio },
    { label: t("বিস্তারিত অগ্রগতি রিপোর্ট", "Detailed progress reports"), get: (p) => p.reports === "detailed" },
    { label: t("স্টাডি প্ল্যানার ও Mistake Book", "Study planner & Mistake Book"), get: () => true },
    { label: t("স্টুডেন্ট কমিউনিটি", "Student community"), get: () => true },
  ];
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-20">
        <SectionHead eyebrow={t("প্রাইসিং", "Pricing")} title={t("সহজ ও স্বচ্ছ প্ল্যান", "Simple, transparent plans")} body={t("মাসিক বা বার্ষিক—যেটা আপনার জন্য সুবিধাজনক।", "Monthly or yearly — whatever suits you.")} />
        <div className="mt-12">
          <PricingCards />
        </div>
      </section>
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-ink">{t("ফিচার তুলনা", "Compare features")}</h2>
          <Card className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[14px]">
              <thead>
                <tr className="border-b border-line">
                  <th className="px-5 py-4 font-medium text-muted">{t("ফিচার", "Feature")}</th>
                  {plans.map((p) => (
                    <th key={p.id} className="px-5 py-4 text-center font-semibold text-ink">
                      {t(p.name, p.nameEn)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label} className="border-b border-line last:border-0">
                    <td className="px-5 py-3.5 text-ink-2">{r.label}</td>
                    {plans.map((p) => {
                      const v = r.get(p);
                      return (
                        <td key={p.id} className="px-5 py-3.5 text-center font-medium text-ink">
                          {v === true ? <Check className="mx-auto size-4.5 text-success" aria-label="yes" /> : v === false ? <Minus className="mx-auto size-4.5 text-subtle" aria-label="no" /> : v}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <div className="mx-auto mt-16 max-w-3xl">
            <h2 className="mb-6 text-center text-xl font-bold text-ink">{t("প্ল্যান ও পেমেন্ট সংক্রান্ত প্রশ্ন", "Plan & payment questions")}</h2>
            <Accordion items={FAQS.filter((f) => f.cat === "প্ল্যান ও পেমেন্ট" || f.q.includes("দিনে"))} />
          </div>
        </div>
      </section>
    </>
  );
}
