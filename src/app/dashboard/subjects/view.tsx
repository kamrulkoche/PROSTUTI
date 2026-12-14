"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BookOpen, Info, Search } from "lucide-react";
import { SubjectIcon } from "@/components/brand";
import { Button, Card, EmptyState, Input, PageHeader, Progress, Ring } from "@/components/ui/primitives";
import { FREE_CHAPTERS_PER_SUBJECT } from "@/lib/data/seed";
import { usePlan, useStore } from "@/lib/store";
import { useSubjectProgress } from "@/lib/selectors";
import { useN, useT } from "@/lib/i18n";

export default function SubjectsView() {
  const t = useT();
  const n = useN();
  const plan = usePlan();
  const progress = useSubjectProgress();
  const topics = useStore((s) => s.topics);
  const lessons = useStore((s) => s.lessons);
  const done = useStore((s) => s.completedLessons);
  const [q, setQ] = useState("");
  const list = progress.filter((p) => (p.subject.name + p.subject.nameEn).toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader
        title={t("বিষয় ও কনটেন্ট", "Subjects & Content")}
        subtitle={t("বিষয় → অধ্যায় → টপিক ধরে লেসন, উদাহরণ, One Shot, বই ও অধ্যায় অডিও।", "Lessons, examples, One Shot, books and chapter audio — by subject, chapter and topic.")}
        actions={
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("বিষয় খুঁজুন", "Search subjects")} className="pl-9" aria-label="Search subjects" />
          </div>
        }
      />
      {plan.contentAccess === "limited" && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-info/25 bg-info-soft px-4 py-3 text-[13.5px] text-ink-2">
          <Info className="mt-0.5 size-4 shrink-0 text-info" />
          <span className="flex-1">{t(`ফ্রি প্ল্যানে প্রতিটি বিষয়ের প্রথম ${n(FREE_CHAPTERS_PER_SUBJECT)}টি অধ্যায় খোলা আছে।`, `On the Free plan the first ${FREE_CHAPTERS_PER_SUBJECT} chapters of each subject are unlocked.`)}</span>
          <Link href="/dashboard/membership" className="shrink-0 font-semibold text-info hover:underline">{t("আপগ্রেড", "Upgrade")}</Link>
        </div>
      )}
      {list.length === 0 ? (
        <Card><EmptyState icon={<BookOpen className="size-5" />} title={t("কোনো বিষয় পাওয়া যায়নি", "No subjects found")} /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const tc = topics.filter((x) => x.subjectId === p.subject.id && x.status === "published").length;
            const nextLesson = lessons.find((l) => l.subjectId === p.subject.id && l.type === "lesson" && l.status === "published" && !done.includes(l.id));
            return (
              <Card key={p.subject.id} className="flex flex-col p-5 transition-shadow hover:shadow-pop">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <SubjectIcon icon={p.subject.icon} color={p.subject.color} size={46} />
                    <div>
                      <Link href={`/dashboard/subjects/${p.subject.id}`} className="text-[17px] font-semibold text-ink hover:text-primary">{p.subject.name}</Link>
                      <p className="text-[12.5px] text-muted">{p.subject.paper} · {p.subject.level}</p>
                    </div>
                  </div>
                  <Ring value={p.pct} size={52} stroke={5} color={p.subject.color}>
                    <span className="text-[12px] font-bold text-ink">{n(p.pct)}%</span>
                  </Ring>
                </div>
                <div className="mt-5 grid grid-cols-3 divide-x divide-line rounded-xl bg-surface-2 py-2.5 text-center">
                  {[
                    [n(p.chapters), t("অধ্যায়", "Chapters")],
                    [n(p.chaptersDone), t("সম্পন্ন", "Done")],
                    [n(tc), t("টপিক", "Topics")],
                  ].map(([v, l]) => (
                    <div key={l}>
                      <p className="text-[16px] font-bold text-ink">{v}</p>
                      <p className="text-[11.5px] text-muted">{l}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <div className="mb-1.5 flex justify-between text-xs text-muted">
                    <span>{t("লেসন সম্পন্ন", "Lessons done")}</span>
                    <span className="tabular-nums">{n(p.completed)}/{n(p.total)}</span>
                  </div>
                  <Progress value={p.pct} size="sm" />
                </div>
                <div className="mt-5 flex gap-2 pt-1">
                  <Button href={nextLesson ? `/dashboard/lessons/${nextLesson.id}` : `/dashboard/subjects/${p.subject.id}`} size="sm" className="flex-1">
                    {t("পড়া চালিয়ে যান", "Continue learning")}
                  </Button>
                  <Button href={`/dashboard/subjects/${p.subject.id}`} size="sm" variant="outline" aria-label={t("অধ্যায় দেখুন", "View chapters")}>
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
