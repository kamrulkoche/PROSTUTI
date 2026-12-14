"use client";

import { Compass, HeartHandshake, Lightbulb, ShieldCheck } from "lucide-react";
import { CtaBand } from "@/components/public/site-chrome";
import { SectionHead } from "@/components/public/section-head";
import { Card } from "@/components/ui/primitives";
import { useT } from "@/lib/i18n";

export default function AboutPage() {
  const t = useT();
  const values = [
    { I: Compass, t: t("পরিকল্পনাই প্রথম", "Planning first"), d: t("ভালো প্রস্তুতি শুরু হয় স্পষ্ট পরিকল্পনা থেকে। তাই প্রতিটি দিনের জন্য নির্দিষ্ট মিশন।", "Good preparation starts with a clear plan — so every day has a defined mission.") },
    { I: ShieldCheck, t: t("যাচাইকৃত কনটেন্ট", "Verified content"), d: t("প্রশ্ন, উত্তর ও ব্যাখ্যা যাচাই করে তবেই প্রকাশ। AI প্রথমে অনুমোদিত কনটেন্ট ব্যবহার করে।", "Questions, answers and explanations are reviewed before publishing; AI uses approved content first.") },
    { I: Lightbulb, t: t("ডেটা থেকে শেখা", "Learning from data"), d: t("প্রতিটি ভুল একটি সংকেত। ভুলের ধরন বুঝে সঠিক জায়গায় রিভিশন।", "Every mistake is a signal. Understand the error type, revise in the right place.") },
    { I: HeartHandshake, t: t("নিরাপদ পরিবেশ", "A safe environment"), d: t("শিক্ষার্থীর ব্যক্তিগত তথ্য সুরক্ষিত; কমিউনিটি মডারেটেড, প্রাইভেট মেসেজিং নেই।", "Student data is protected; the community is moderated with no private messaging.") },
  ];
  return (
    <>
      <section className="mx-auto max-w-4xl px-4 pb-14 pt-16 text-center sm:px-6 sm:pt-20">
        <SectionHead
          eyebrow={t("আমাদের সম্পর্কে", "About us")}
          title={t("প্রতিটি শিক্ষার্থীর জন্য পরিকল্পিত, আত্মবিশ্বাসী প্রস্তুতি", "Planned, confident preparation for every student")}
          body={t(
            "“প্রস্তুতি” শব্দটিই আমাদের লক্ষ্য। Prostuti বাংলাদেশের শিক্ষার্থীদের পড়াশোনা সংগঠিত করতে, নিয়মিত অনুশীলন করতে এবং নিজের দুর্বলতা বুঝে উন্নতি করতে সাহায্য করে—বাংলায়, মোবাইলে, সাশ্রয়ী উপায়ে।",
            "“Prostuti” means preparation — and that is our mission. Prostuti helps Bangladeshi students organise their studies, practise regularly and improve by understanding their weaknesses — in Bangla, on mobile, affordably.",
          )}
        />
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-20 sm:grid-cols-2 sm:px-6">
        {values.map((v) => (
          <Card key={v.t} className="p-7">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <v.I className="size-5" />
            </span>
            <h3 className="mt-5 text-[17px] font-semibold text-ink">{v.t}</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{v.d}</p>
          </Card>
        ))}
      </section>
      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-primary">{t("প্রযুক্তি অংশীদার", "Technology partner")}</p>
            <h2 className="mt-2.5 text-2xl font-bold text-ink sm:text-[28px]">BISWAS IT FIRM</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              {t(
                "Prostuti-র ডিজাইন ও উন্নয়ন করছে BISWAS IT FIRM। আধুনিক ওয়েব প্রযুক্তি, নিরাপদ সার্ভার-সাইড API এবং মোবাইল-ফার্স্ট ডিজাইনে আমরা একটি দ্রুত, নির্ভরযোগ্য ও রক্ষণাবেক্ষণযোগ্য প্ল্যাটফর্ম তৈরি করি।",
                "Prostuti is designed and developed by BISWAS IT FIRM. With modern web technology, secure server-side APIs and mobile-first design, we build a fast, reliable and maintainable platform.",
              )}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              [t("মোবাইল-ফার্স্ট", "Mobile-first"), t("৩৬০px থেকে ডেস্কটপ পর্যন্ত", "From 360px to desktop")],
              [t("বাংলা-প্রথম", "Bangla-first"), t("Hind Siliguri টাইপোগ্রাফি", "Hind Siliguri typography")],
              [t("নিরাপদ অ্যাক্সেস", "Secure access"), t("রোল ও রো-লেভেল নিরাপত্তা", "Role & row-level security")],
              [t("হ্যান্ডওভার", "Handover"), t("সোর্স কোড ও সেটআপ গাইড", "Source code & setup guide")],
            ].map(([a, b]) => (
              <div key={a} className="rounded-xl border border-line p-5">
                <p className="font-semibold text-ink">{a}</p>
                <p className="mt-1 text-[13px] text-muted">{b}</p>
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
