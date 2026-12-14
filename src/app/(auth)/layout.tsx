"use client";

import { CheckCircle2 } from "lucide-react";
import { Logo, LangSwitch, ThemeToggle } from "@/components/brand";
import { DemoBadge } from "@/components/ui/primitives";
import { useT } from "@/lib/i18n";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = useT();
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col">
        <div className="flex h-16 items-center justify-between px-5 sm:px-8">
          <Logo />
          <div className="flex items-center gap-1.5">
            <LangSwitch />
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>
        <div className="flex items-center justify-center gap-2 pb-6 text-xs text-subtle">
          <DemoBadge /> {t("ফ্রন্টএন্ড ডেমো — প্রকৃত অথেনটিকেশন সংযুক্ত নয়", "Frontend demo — real authentication not connected")}
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-[#14183a] lg:block">
        <div className="bg-dots absolute inset-0 opacity-[0.07]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <p className="text-sm font-medium text-white/60">PROSTUTI · BISWAS IT FIRM</p>
          <div>
            <h2 className="max-w-md text-[34px] font-bold leading-tight">{t("প্রতিদিন একটু করে, পরীক্ষার দিনে পুরোপুরি প্রস্তুত।", "A little every day — fully ready on exam day.")}</h2>
            <ul className="mt-8 space-y-3.5 text-[15px] text-white/80">
              {[
                t("আপনার লক্ষ্য অনুযায়ী দৈনিক স্টাডি মিশন", "Daily study missions for your goal"),
                t("যাচাইকৃত প্রশ্নব্যাংক থেকে টাইমড পরীক্ষা", "Timed exams from a verified question bank"),
                t("ভুল বিশ্লেষণ ও দুর্বল টপিক রিভিশন", "Mistake analysis & weak-topic revision"),
                t("উৎসসহ উত্তর দেয় এমন AI স্টাডি অ্যাসিস্ট্যান্ট", "An AI study assistant that cites sources"),
              ].map((x) => (
                <li key={x} className="flex items-center gap-3">
                  <CheckCircle2 className="size-5 text-[#34c48f]" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-[14.5px] leading-relaxed text-white/85">{t("“স্টাডি মিশন আর Mistake Book—এই দুটো দিয়েই আমার রুটিন দাঁড়িয়ে গেছে।”", "“The study mission and Mistake Book gave my routine a structure.”")}</p>
            <p className="mt-3 text-xs text-white/50">{t("নমুনা শিক্ষার্থী মতামত", "Sample student quote")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
