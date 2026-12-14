"use client";

import { Badge } from "@/components/ui/primitives";

export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: { h: string; p: string[] }[] }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 sm:pt-20">
      <div className="grid gap-12 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-1 text-[13px]" aria-label="Sections">
            {sections.map((s, i) => (
              <a key={s.h} href={`#s${i}`} className="block rounded-md px-2 py-1.5 text-muted hover:bg-surface-2 hover:text-ink">
                {s.h}
              </a>
            ))}
          </nav>
        </aside>
        <article className="max-w-3xl">
          <Badge tone="warning">নমুনা নীতিমালা — চূড়ান্ত সংস্করণ ক্লায়েন্টের আইনি পর্যালোচনা সাপেক্ষে</Badge>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-sm text-muted">সর্বশেষ হালনাগাদ: {updated}</p>
          <p className="mt-6 text-[15.5px] leading-[1.9] text-ink-2">{intro}</p>
          {sections.map((s, i) => (
            <div key={s.h} id={`s${i}`} className="scroll-mt-24">
              <h2 className="mt-10 text-xl font-semibold text-ink">
                {i + 1}. {s.h}
              </h2>
              {s.p.map((p) => (
                <p key={p} className="mt-3 text-[15px] leading-[1.9] text-ink-2">
                  {p}
                </p>
              ))}
            </div>
          ))}
        </article>
      </div>
    </section>
  );
}
