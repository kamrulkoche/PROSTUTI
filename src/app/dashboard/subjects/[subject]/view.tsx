"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, ChevronRight, ClipboardList, Headphones, Lock, PlayCircle } from "lucide-react";
import { SubjectIcon } from "@/components/brand";
import { Crumbs } from "@/components/student/learning";
import { Badge, Button, Card, EmptyState, Progress } from "@/components/ui/primitives";
import { FREE_CHAPTERS_PER_SUBJECT } from "@/lib/data/seed";
import { usePlan, useStore } from "@/lib/store";
import { useAccuracyStats, useSubjectProgress } from "@/lib/selectors";
import { useN, useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function SubjectView() {
  const { subject: id } = useParams<{ subject: string }>();
  const t = useT();
  const n = useN();
  const plan = usePlan();
  const subject = useStore((s) => s.subjects.find((x) => x.id === id));
  const chapters = useStore((s) => s.chapters).filter((c) => c.subjectId === id && c.status === "published").sort((a, b) => a.order - b.order);
  const topics = useStore((s) => s.topics);
  const lessons = useStore((s) => s.lessons);
  const done = useStore((s) => s.completedLessons);
  const progress = useSubjectProgress().find((p) => p.subject.id === id);
  const acc = useAccuracyStats();

  if (!subject || !progress)
    return <Card><EmptyState icon={<ClipboardList className="size-5" />} title={t("বিষয়টি পাওয়া যায়নি", "Subject not found")} action={<Button href="/dashboard/subjects">{t("সব বিষয়", "All subjects")}</Button>} /></Card>;

  const next = lessons.find((l) => l.subjectId === id && l.type === "lesson" && l.status === "published" && !done.includes(l.id));
  const subjAcc = acc.pct(acc.bySubject[id]);

  return (
    <div>
      <Crumbs items={[{ label: t("বিষয়", "Subjects"), href: "/dashboard/subjects" }, { label: subject.name }]} />
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center">
          <div className="flex flex-1 items-center gap-4">
            <SubjectIcon icon={subject.icon} color={subject.color} size={60} />
            <div>
              <h1 className="text-[24px] font-bold tracking-tight text-ink">{subject.name}</h1>
              <p className="text-sm text-muted">{subject.paper} · {subject.level} · {subject.nameEn}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {next && <Button href={`/dashboard/lessons/${next.id}`} icon={<PlayCircle className="size-4" />}>{t("পড়া চালিয়ে যান", "Continue learning")}</Button>}
            <Button href={`/dashboard/exams?subject=${id}`} variant="outline" icon={<ClipboardList className="size-4" />}>{t("পরীক্ষা দিন", "Take exam")}</Button>
          </div>
        </div>
        <div className="grid grid-cols-2 border-t border-line sm:grid-cols-5">
          {[
            [t("সম্পন্ন", "Completion"), `${n(progress.pct)}%`],
            [t("অধ্যায়", "Chapters"), n(progress.chapters)],
            [t("সম্পন্ন অধ্যায়", "Chapters done"), n(progress.chaptersDone)],
            [t("টপিক", "Topics"), n(topics.filter((x) => x.subjectId === id && x.status === "published").length)],
            [t("নির্ভুলতা", "Accuracy"), subjAcc === null ? "—" : `${n(subjAcc)}%`],
          ].map(([l, v], i) => (
            <div key={l} className={cn("px-5 py-4", i > 0 && "sm:border-l", i % 2 === 1 && "border-l sm:border-l", i >= 2 && "border-t sm:border-t-0", "border-line")}>
              <p className="text-xs text-muted">{l}</p>
              <p className="mt-0.5 text-xl font-bold text-ink">{v}</p>
            </div>
          ))}
        </div>
        <div className="px-5 pb-5 sm:px-6"><Progress value={progress.pct} /></div>
      </Card>

      <h2 className="mb-3 mt-8 text-[17px] font-semibold text-ink">{t("অধ্যায়সমূহ", "Chapters")}</h2>
      <div className="space-y-3">
        {chapters.map((c) => {
          const tps = topics.filter((x) => x.chapterId === c.id && x.status === "published");
          const ls = lessons.filter((l) => l.chapterId === c.id && l.status === "published");
          const cDone = ls.filter((l) => done.includes(l.id)).length;
          const pct = ls.length ? Math.round((cDone / ls.length) * 100) : 0;
          const locked = plan.contentAccess === "limited" && c.order > FREE_CHAPTERS_PER_SUBJECT;
          const hasAudio = ls.some((l) => l.hasAudio);
          return (
            <Link key={c.id} href={`/dashboard/subjects/${id}/${c.id}`} className="group block">
              <Card className="flex flex-col gap-4 p-5 transition-all group-hover:border-primary-line group-hover:shadow-pop sm:flex-row sm:items-center">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-[16px] font-bold text-ink-2">{n(c.order)}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[15.5px] font-semibold text-ink">{c.name}</p>
                    {pct === 100 && <Badge tone="success"><CheckCircle2 className="size-3" /> {t("সম্পন্ন", "Done")}</Badge>}
                    {locked && <Badge tone="warning"><Lock className="size-3" /> {t("লক", "Locked")}</Badge>}
                  </div>
                  <p className="mt-0.5 text-[13px] text-muted">{c.summary}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {tps.map((tp) => <span key={tp.id} className="rounded-md bg-surface-2 px-2 py-0.5 text-[11.5px] text-ink-2">{tp.name}</span>)}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-4 sm:w-56">
                  <div className="flex-1">
                    <div className="mb-1.5 flex justify-between text-[11.5px] text-muted">
                      <span className="flex items-center gap-1">{t(`${n(ls.length)} কনটেন্ট`, `${ls.length} items`)}{hasAudio && <Headphones className="size-3" />}</span>
                      <span className="tabular-nums">{n(pct)}%</span>
                    </div>
                    <Progress value={pct} size="sm" tone={pct === 100 ? "success" : "primary"} />
                  </div>
                  <ChevronRight className="size-5 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
