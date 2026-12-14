"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { SectionHead } from "@/components/public/section-head";
import { Accordion, Button, EmptyState, Input } from "@/components/ui/primitives";
import { FAQS } from "@/lib/data/marketing";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function FaqPage() {
  const t = useT();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("সব");
  const cats = ["সব", ...Array.from(new Set(FAQS.map((f) => f.cat)))];
  const list = useMemo(
    () => FAQS.filter((f) => (cat === "সব" || f.cat === cat) && (f.q + f.a).toLowerCase().includes(q.trim().toLowerCase())),
    [q, cat],
  );
  return (
    <section className="mx-auto max-w-3xl px-4 pb-24 pt-16 sm:px-6 sm:pt-20">
      <SectionHead eyebrow="FAQ" title={t("সাধারণ জিজ্ঞাসা", "Frequently asked questions")} body={t("আপনার প্রশ্নের উত্তর খুঁজুন অথবা আমাদের সাথে যোগাযোগ করুন।", "Find an answer or get in touch.")} />
      <div className="relative mt-10">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("প্রশ্ন খুঁজুন… যেমন “পরীক্ষা”", "Search questions…")} className="h-12 pl-10 text-[15px]" aria-label="Search FAQ" />
      </div>
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors", cat === c ? "border-primary bg-primary text-primary-ink" : "border-line bg-surface text-ink-2 hover:bg-surface-2")}>
            {c === "সব" ? t("সব", "All") : c}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {list.length ? (
          <Accordion key={cat + q} items={list} />
        ) : (
          <EmptyState icon={<Search className="size-5" />} title={t("কোনো মিল পাওয়া যায়নি", "No matches")} body={t("অন্য শব্দ দিয়ে খুঁজুন বা আমাদের লিখুন।", "Try other words or contact us.")} action={<Button href="/contact" variant="outline">{t("যোগাযোগ করুন", "Contact us")}</Button>} />
        )}
      </div>
    </section>
  );
}
