"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock3 } from "lucide-react";
import { CtaBand } from "@/components/public/site-chrome";
import { SectionHead } from "@/components/public/section-head";
import { FEATURE_ICONS } from "@/components/pricing-cards";
import { Badge, Card } from "@/components/ui/primitives";
import { FEATURES } from "@/lib/data/marketing";
import { useT } from "@/lib/i18n";

const FUTURE = [
  "স্পেসড-রিপিটিশন ফ্ল্যাশকার্ড", "বছর/বোর্ডভিত্তিক বোর্ড প্রশ্ন", "CQ জমা ও শিক্ষক মূল্যায়ন", "বুক স্টোর ও PDF রিডার", "যাচাইকৃত প্যারেন্ট ড্যাশবোর্ড", "মেন্টর বুকিং/কল",
  "লাইভ মডেল টেস্ট ও লিডারবোর্ড", "ব্যাচ গ্রুপ, ফ্রেন্ডস/চ্যাট", "AI ইমেজ ইনপুট ও ভয়েস টিউটর", "অনুবাদক, কাউন্সেলর ও সাপ্তাহিক AI সারাংশ",
];

export default function FeaturesPage() {
  const t = useT();
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 sm:pt-20">
        <SectionHead
          eyebrow={t("ফিচার", "Features")}
          title={t("শেখা, অনুশীলন ও উন্নতির সম্পূর্ণ ব্যবস্থা", "A complete system to learn, practise and improve")}
          body={t("প্রস্তাবিত লঞ্চ পরিসরের প্রতিটি মডিউল—শিক্ষার্থী ও অ্যাডমিন উভয়ের জন্য।", "Every module in the proposed launch scope — for students and admins.")}
        />
      </section>
      <section className="mx-auto max-w-7xl space-y-4 px-4 pb-20 sm:px-6">
        {FEATURES.map((f, i) => {
          const I = FEATURE_ICONS[f.icon];
          return (
            <Card key={f.key} className="grid gap-6 p-6 sm:p-8 md:grid-cols-[auto_1fr_auto] md:items-center">
              <div className="flex items-center gap-4 md:w-72">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <I className="size-6" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold text-subtle">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="text-[18px] font-bold text-ink">{t(f.title, f.titleEn)}</h2>
                </div>
              </div>
              <div>
                <p className="text-[15px] leading-relaxed text-ink-2">{t(f.desc, f.descEn)}</p>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
                  {f.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-1.5 text-[13.5px] text-muted">
                      <CheckCircle2 className="size-4 text-success" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
              <Link href={f.href} className="inline-flex items-center gap-1.5 text-[14px] font-medium text-primary hover:underline">
                {t("ডেমোতে দেখুন", "See in demo")} <ArrowRight className="size-4" />
              </Link>
            </Card>
          );
        })}
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge tone="warning">
                <Clock3 className="size-3.5" /> {t("অনুমোদন সাপেক্ষ", "Subject to approval")}
              </Badge>
              <h2 className="mt-3 text-2xl font-bold text-ink">{t("ভবিষ্যৎ সম্প্রসারণ", "Future enhancements")}</h2>
              <p className="mt-1.5 max-w-xl text-[14.5px] text-muted">{t("নিচের ফিচারগুলো মূল লঞ্চ পরিসরের অংশ নয়। প্রতিটির জন্য আলাদা অনুমোদন প্রয়োজন, তাই এই ডেমোতে এগুলো তৈরি করা হয়নি।", "These are not part of the core launch scope. Each needs separate approval, so they are not built in this demo.")}</p>
            </div>
          </div>
          <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
            {FUTURE.map((f) => (
              <div key={f} className="flex items-center gap-3 rounded-xl border border-dashed border-line-strong px-4 py-3 text-[14px] text-muted">
                <span className="size-1.5 rounded-full bg-line-strong" />
                {f}
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="pt-20">
        <CtaBand />
      </div>
    </>
  );
}
