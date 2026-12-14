"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight, BarChart3, BookOpenCheck, CalendarCheck2, ClipboardList, GraduationCap, LineChart, ShieldCheck, Sparkles, Target, Timer, CheckCircle2, Quote,
} from "lucide-react";
import { HeroPreview } from "@/components/public/hero-preview";
import { CtaBand } from "@/components/public/site-chrome";
import { SectionHead } from "@/components/public/section-head";
import { FEATURE_ICONS, PricingCards } from "@/components/pricing-cards";
import { Accordion, Badge, Button } from "@/components/ui/primitives";
import { FAQS, FEATURES } from "@/lib/data/marketing";
import { useT } from "@/lib/i18n";

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.45, ease: "easeOut" as const },
};

export default function HomePage() {
  const t = useT();
  const steps = [
    { I: Target, t: t("লক্ষ্য নির্ধারণ", "Set your goals"), d: t("শ্রেণি, বোর্ড, পরীক্ষার তারিখ ও লক্ষ্য দিয়ে প্রোফাইল তৈরি করুন।", "Create your profile with class, board, exam date and target.") },
    { I: CalendarCheck2, t: t("স্টাডি প্ল্যান তৈরি", "Build a study plan"), d: t("দৈনিক সময় অনুযায়ী পরিকল্পিত রুটিন ও স্টাডি মিশন পান।", "Get a structured routine and daily missions that fit your time.") },
    { I: BookOpenCheck, t: t("শিখুন ও অনুশীলন করুন", "Learn & practise"), d: t("লেসন, উদাহরণ, One Shot ও অডিও দিয়ে পড়ুন, তারপর MCQ অনুশীলন।", "Study lessons, examples, One Shot and audio, then practise MCQs.") },
    { I: Timer, t: t("পরীক্ষা দিন", "Take exams"), d: t("টপিক/অধ্যায়ভিত্তিক টাইমড টেস্ট ও মডেল টেস্ট দিন।", "Sit timed topic/chapter tests and model tests.") },
    { I: LineChart, t: t("ফলাফল বিশ্লেষণ", "Analyse results"), d: t("ব্যাখ্যাসহ ফলাফল, নির্ভুলতা ও টপিকভিত্তিক পারফরম্যান্স দেখুন।", "See explained results, accuracy and topic performance.") },
    { I: CheckCircle2, t: t("দুর্বলতা দূর করুন", "Fix weak areas"), d: t("Mistake Book ও দুর্বল টপিক রিভিশনে ধারাবাহিক উন্নতি।", "Improve steadily with the Mistake Book and weak-topic revision.") },
  ];
  const testimonials = [
    { n: "নুসরাত জাহান", r: "HSC পরীক্ষার্থী, ঢাকা", q: "প্রতিদিনের স্টাডি মিশন থাকায় কী পড়ব সেটা নিয়ে আর সময় নষ্ট হয় না। স্ট্রিক ধরে রাখাটা এখন অভ্যাস।" },
    { n: "রাফি আহমেদ", r: "HSC পরীক্ষার্থী, চট্টগ্রাম", q: "Mistake Book-এ ভুলের ধরন দেখে বুঝলাম আমার বেশিরভাগ ভুল হিসাবের। সেটা ঠিক করতেই নম্বর বেড়ে গেছে।" },
    { n: "সাদিয়া আক্তার", r: "HSC পরীক্ষার্থী, রাজশাহী", q: "AI টিউটর উত্তরের সাথে লেসনের রেফারেন্স দেয়, তাই নিশ্চিন্তে বিশ্বাস করা যায় এবং আবার পড়ে নেওয়া যায়।" },
  ];

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-20">
          <div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Badge tone="primary" className="!py-1 !text-[12.5px]">
                <Sparkles className="size-3.5" />
                {t("AI-সহায়ক লার্নিং ও পরীক্ষা প্রস্তুতি প্ল্যাটফর্ম", "AI-assisted learning & exam preparation")}
              </Badge>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="mt-5 text-[34px] font-bold leading-[1.25] tracking-tight text-ink sm:text-[46px] lg:text-[52px]"
            >
              {t("সঠিক প্রস্তুতিতে এগিয়ে থাকুন ", "Stay ahead on the path to ")}
              <span className="text-primary">{t("সাফল্যের পথে", "success")}</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-5 max-w-xl text-[16.5px] leading-relaxed text-muted">
              {t(
                "আপনার পড়াশোনা, পরীক্ষা এবং প্রতিদিনের প্রস্তুতিকে আরও সহজ, পরিকল্পিত ও কার্যকর করতে Prostuti আপনার পাশে।",
                "Prostuti makes your studies, exams and daily preparation simpler, better planned and more effective.",
              )}
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href="/register" size="lg">
                {t("এখনই শুরু করুন", "Get started now")} <ArrowRight className="size-4" />
              </Button>
              <Button href="/features" size="lg" variant="outline">
                {t("ফিচার দেখুন", "See features")}
              </Button>
            </motion.div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-muted">
              {[t("মোবাইল-ফার্স্ট বাংলা ইন্টারফেস", "Mobile-first Bangla UI"), t("যাচাইকৃত প্রশ্নব্যাংক", "Verified question bank"), t("ইনস্টলযোগ্য ওয়েব অ্যাপ", "Installable web app")].map((x) => (
                <span key={x} className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-success" />
                  {x}
                </span>
              ))}
            </div>
          </div>
          <HeroPreview />
        </div>
      </section>

      {/* DEMO ACCESS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6" id="demo">
        <div className="grid gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-6 md:grid-cols-[1fr_1fr_1fr] md:items-center">
          <div className="px-1">
            <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-subtle">Demo Access</p>
            <p className="mt-1.5 text-lg font-bold text-ink">{t("লগইন ছাড়াই প্ল্যাটফর্মটি ঘুরে দেখুন", "Explore the platform without logging in")}</p>
            <p className="mt-1 text-[13.5px] text-muted">{t("সব ডেটা নমুনা; আপনার পরিবর্তন শুধু এই ব্রাউজারে সংরক্ষিত হয়।", "All data is sample data; changes are saved only in this browser.")}</p>
          </div>
          {[
            { href: "/dashboard", I: GraduationCap, title: t("শিক্ষার্থী হিসেবে দেখুন", "Explore as Student"), body: t("ড্যাশবোর্ড, লেসন, MCQ পরীক্ষা, AI টিউটর ও কমিউনিটি", "Dashboard, lessons, MCQ exams, AI Tutor & community"), tone: "bg-primary-soft text-primary" },
            { href: "/admin", I: ShieldCheck, title: t("অ্যাডমিন হিসেবে দেখুন", "Explore as Admin"), body: t("শিক্ষার্থী, প্রশ্নব্যাংক, পরীক্ষা, প্ল্যান ও মডারেশন", "Students, question bank, exams, plans & moderation"), tone: "bg-success-soft text-success" },
          ].map((d) => (
            <Link key={d.href} href={d.href} className="group flex items-center gap-4 rounded-xl border border-line p-4 transition-all hover:border-primary-line hover:shadow-pop">
              <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${d.tone}`}>
                <d.I className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{d.title}</p>
                <p className="mt-0.5 text-[12.5px] text-muted">{d.body}</p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <SectionHead
          eyebrow={t("ফিচার", "Features")}
          title={t("প্রস্তুতির প্রতিটি ধাপের জন্য একটি প্ল্যাটফর্ম", "One platform for every step of preparation")}
          body={t("পরিকল্পনা থেকে পরীক্ষা, বিশ্লেষণ থেকে রিভিশন—সবকিছু এক জায়গায়, বাংলায়।", "From planning to exams, analysis to revision — all in one place, in Bangla.")}
        />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => {
            const I = FEATURE_ICONS[f.icon];
            return (
              <motion.div key={f.key} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 3) * 0.05 }}>
                <Link href={f.href} className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-6 transition-all hover:-translate-y-0.5 hover:border-primary-line hover:shadow-pop">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <I className="size-5" />
                  </span>
                  <h3 className="mt-5 text-[16.5px] font-semibold text-ink">{t(f.title, f.titleEn)}</h3>
                  <p className="mt-2 flex-1 text-[14px] leading-relaxed text-muted">{t(f.desc, f.descEn)}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {f.bullets.map((b) => (
                      <span key={b} className="rounded-md bg-surface-2 px-2 py-0.5 text-[11.5px] text-ink-2">
                        {b}
                      </span>
                    ))}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <SectionHead eyebrow={t("কীভাবে কাজ করে", "How it works")} title={t("ছয় ধাপে পরিকল্পিত প্রস্তুতি", "Planned preparation in six steps")} />
          <ol className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((s, i) => (
              <motion.li key={s.t} {...fadeUp} className="relative flex gap-4">
                <div className="flex flex-col items-center">
                  <span className="flex size-11 items-center justify-center rounded-full border border-primary-line bg-primary-soft text-primary">
                    <s.I className="size-5" />
                  </span>
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-subtle">{t(`ধাপ ${["১", "২", "৩", "৪", "৫", "৬"][i]}`, `Step ${i + 1}`)}</p>
                  <h3 className="mt-0.5 text-[16px] font-semibold text-ink">{s.t}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{s.d}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* SPOTLIGHT */}
      <section className="mx-auto max-w-7xl space-y-24 px-4 py-24 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHead center={false} eyebrow={t("পরীক্ষা ব্যবস্থা", "Exam engine")} title={t("আসল পরীক্ষার মতো অভিজ্ঞতা, সাথে তাৎক্ষণিক বিশ্লেষণ", "A real exam experience with instant analysis")} body={t("টাইমার, প্রশ্ন প্যালেট, রিভিউ চিহ্ন ও অটোসেভ। জমা দেওয়ার পর ব্যাখ্যাসহ ফলাফল এবং ভুলগুলো স্বয়ংক্রিয়ভাবে Mistake Book-এ।", "Timer, question palette, mark-for-review and autosave. After submitting: explained results, with mistakes sent to your Mistake Book automatically.")} />
            <ul className="mt-6 space-y-3 text-[14.5px] text-ink-2">
              {[t("আগে দেখা প্রশ্নের পুনরাবৃত্তি কমানো হয়", "Previously seen questions are repeated less"), t("উত্তর জমা দেওয়ার আগে গোপন থাকে", "Answers stay hidden until submission"), t("প্ল্যান অনুযায়ী দৈনিক পরীক্ষার সীমা", "Daily exam limits per plan")].map((x) => (
                <li key={x} className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4.5 text-success" />
                  {x}
                </li>
              ))}
            </ul>
            <Button href="/dashboard/exams" variant="soft" className="mt-7">
              {t("নমুনা পরীক্ষা দিন", "Try a sample exam")} <ArrowRight className="size-4" />
            </Button>
          </div>
          <motion.div {...fadeUp} className="rounded-2xl border border-line bg-surface p-5 shadow-pop">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <p className="text-[13px] font-semibold text-ink">পদার্থবিজ্ঞান মডেল টেস্ট ০১</p>
                <p className="text-[11.5px] text-muted">প্রশ্ন ৪ / ১০</p>
              </div>
              <span className="flex items-center gap-1.5 rounded-lg bg-warning-soft px-2.5 py-1 font-mono text-[13px] font-semibold text-warning">
                <Timer className="size-3.5" /> ০৮:৪২
              </span>
            </div>
            <p className="mt-4 text-[14.5px] font-medium leading-relaxed text-ink">স্থিতি ঘর্ষণ গুণাঙ্ক (μs) ও গতীয় ঘর্ষণ গুণাঙ্কের (μk) সম্পর্ক সাধারণত কোনটি?</p>
            <div className="mt-4 grid gap-2">
              {["μs < μk", "μs = μk", "μs > μk", "μs = 0"].map((o, i) => (
                <div key={o} className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[13.5px] ${i === 2 ? "border-primary bg-primary-soft text-ink" : "border-line text-ink-2"}`}>
                  <span className={`flex size-6 items-center justify-center rounded-full border text-[11px] font-semibold ${i === 2 ? "border-primary bg-primary text-primary-ink" : "border-line-strong text-muted"}`}>{["ক", "খ", "গ", "ঘ"][i]}</span>
                  {o}
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} className={`flex size-7 items-center justify-center rounded-md text-[11px] font-semibold ${i < 3 ? "bg-success-soft text-success" : i === 3 ? "bg-primary text-primary-ink" : i === 6 ? "bg-warning-soft text-warning" : "bg-surface-2 text-muted"}`}>
                  {["১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯", "১০"][i]}
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div {...fadeUp} className="order-2 rounded-2xl border border-line bg-surface p-5 shadow-pop lg:order-1">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-violet-soft text-violet">
                <Sparkles className="size-4" />
              </span>
              <p className="text-[13px] font-semibold text-ink">AI স্টাডি অ্যাসিস্ট্যান্ট</p>
              <Badge tone="success" className="ml-auto">অনুমোদিত কনটেন্ট</Badge>
            </div>
            <div className="mt-4 space-y-3">
              <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-[13.5px] text-primary-ink">নিউটনের দ্বিতীয় সূত্র বুঝিয়ে দাও।</div>
              <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-surface-2 px-3.5 py-3 text-[13.5px] leading-relaxed text-ink-2">
                বস্তুর ভরবেগের পরিবর্তনের হার প্রযুক্ত নিট বলের সমানুপাতিক। ভর ধ্রুব থাকলে <b className="font-mono text-ink">F = ma</b>। যেমন ৫ kg ভরের বাক্সে ২০ N বল দিলে a = ৪ m/s²।
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-1 text-[11px] text-muted">
                    <BookOpenCheck className="size-3" /> নিউটনের গতিসূত্র · অধ্যায় ৪
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
          <div className="order-1 lg:order-2">
            <SectionHead center={false} eyebrow={t("AI টিউটর", "AI Tutor")} title={t("নির্ভরযোগ্য উত্তর, উৎসসহ", "Trustworthy answers, with sources")} body={t("হাইব্রিড চ্যাটবট প্রথমে অনুমোদিত লেসন ও FAQ থেকে উত্তর দেয়; সেখানে না পেলে সীমিত লাইভ AI ফলব্যাক। প্রতিটি উত্তরের সাথে উৎস রেফারেন্স ও ফিডব্যাক অপশন।", "The hybrid chatbot answers from approved lessons and FAQs first, with a limited live-AI fallback. Every answer shows sources and a feedback option.")} />
            <Button href="/dashboard/ai-tutor" variant="soft" className="mt-7">
              {t("AI টিউটর চেষ্টা করুন", "Try the AI Tutor")} <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHead center={false} eyebrow={t("অগ্রগতি বিশ্লেষণ", "Progress analytics")} title={t("কোথায় দুর্বল, ডেটাই বলে দেবে", "Let the data show your weak spots")} body={t("বিষয়, অধ্যায় ও টপিকভিত্তিক নির্ভুলতা, সাপ্তাহিক পড়ার সময় এবং নিয়মভিত্তিক ভুলের ধরন বিশ্লেষণ।", "Subject, chapter and topic accuracy, weekly study time and rule-based error analysis.")} />
          </div>
          <motion.div {...fadeUp} className="grid grid-cols-2 gap-3">
            {[
              { I: BarChart3, l: t("প্রস্তুতি স্কোর", "Preparation score"), v: "৭৮/১০০", c: "text-primary bg-primary-soft" },
              { I: Target, l: t("গড় নির্ভুলতা", "Average accuracy"), v: "৭৪%", c: "text-success bg-success-soft" },
              { I: ClipboardList, l: t("সমাধানকৃত প্রশ্ন", "Questions solved"), v: "১,২৪৮", c: "text-violet bg-violet-soft" },
              { I: CalendarCheck2, l: t("এই সপ্তাহে পড়া", "Studied this week"), v: "১৮ ঘ", c: "text-warning bg-warning-soft" },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl border border-line bg-surface p-5">
                <span className={`flex size-9 items-center justify-center rounded-lg ${s.c}`}>
                  <s.I className="size-4.5" />
                </span>
                <p className="mt-4 text-[12.5px] text-muted">{s.l}</p>
                <p className="mt-0.5 text-2xl font-bold text-ink">{s.v}</p>
              </div>
            ))}
            <p className="col-span-2 text-center text-[11.5px] text-subtle">{t("নমুনা শিক্ষার্থীর ডেমো ডেটা", "Demo data for a sample student")}</p>
          </motion.div>
        </div>
      </section>

      {/* PRICING */}
      <section className="border-y border-line bg-surface" id="pricing">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
          <SectionHead eyebrow={t("প্রাইসিং", "Pricing")} title={t("আপনার প্রয়োজন অনুযায়ী প্ল্যান", "A plan for every need")} body={t("ফ্রিতে শুরু করুন, যেকোনো সময় আপগ্রেড করুন।", "Start free, upgrade any time.")} />
          <div className="mt-12">
            <PricingCards />
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <SectionHead eyebrow={t("শিক্ষার্থীদের অভিজ্ঞতা", "Student stories")} title={t("প্রস্তুতি যেভাবে বদলে যায়", "How preparation changes")} />
        <div className="mt-3 text-center">
          <Badge tone="warning">{t("নমুনা কনটেন্ট — প্রকৃত শিক্ষার্থীর মতামত নয়", "Sample content — not real student reviews")}</Badge>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {testimonials.map((x) => (
            <motion.figure key={x.n} {...fadeUp} className="flex flex-col rounded-2xl border border-line bg-surface p-6">
              <Quote className="size-6 text-primary-line" />
              <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed text-ink-2">{x.q}</blockquote>
              <figcaption className="mt-5 border-t border-line pt-4">
                <p className="text-[14px] font-semibold text-ink">{x.n}</p>
                <p className="text-[12.5px] text-muted">{x.r}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
        <SectionHead eyebrow="FAQ" title={t("সাধারণ জিজ্ঞাসা", "Frequently asked questions")} />
        <div className="mt-10">
          <Accordion items={FAQS.slice(0, 5)} defaultOpen={0} />
        </div>
        <div className="mt-6 text-center">
          <Button href="/faq" variant="ghost">
            {t("সব প্রশ্ন দেখুন", "See all questions")} <ArrowRight className="size-4" />
          </Button>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
