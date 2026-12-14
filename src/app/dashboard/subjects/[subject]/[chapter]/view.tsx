"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { BookOpenText, CheckCircle2, Circle, ClipboardList, Headphones, Lock, Zap, Lightbulb, Library } from "lucide-react";
import { AudioPlayer, Crumbs, LESSON_TYPE, LockedContent } from "@/components/student/learning";
import { Badge, Button, Card, CardHeader, EmptyState, Progress, Tabs } from "@/components/ui/primitives";
import { usePlan, useStore } from "@/lib/store";
import { useLessonAccess } from "@/lib/selectors";
import { useN, useT } from "@/lib/i18n";
import type { Lesson } from "@/lib/types";
import { cn, fmtMinutes } from "@/lib/utils";

const TYPE_ICON = { lesson: BookOpenText, example: Lightbulb, oneshot: Zap, book: Library };

export default function ChapterView() {
  const { subject: sid, chapter: cid } = useParams<{ subject: string; chapter: string }>();
  const t = useT();
  const n = useN();
  const plan = usePlan();
  const lang = useStore((s) => s.lang);
  const subject = useStore((s) => s.subjects.find((x) => x.id === sid));
  const chapter = useStore((s) => s.chapters.find((x) => x.id === cid));
  const topics = useStore((s) => s.topics).filter((x) => x.chapterId === cid && x.status === "published");
  const lessons = useStore((s) => s.lessons).filter((l) => l.chapterId === cid && l.status === "published");
  const done = useStore((s) => s.completedLessons);
  const questionCount = useStore((s) => s.questions.filter((q) => q.chapterId === cid && q.status === "published").length);
  const access = useLessonAccess();
  const [tab, setTab] = useState<"topics" | "oneshot" | "example" | "book">("topics");

  if (!subject || !chapter) return <Card><EmptyState icon={<BookOpenText className="size-5" />} title={t("অধ্যায়টি পাওয়া যায়নি", "Chapter not found")} action={<Button href="/dashboard/subjects">{t("বিষয়ে ফিরুন", "Back to subjects")}</Button>} /></Card>;

  const chapterLocked = lessons[0] ? access(lessons[0]).locked && access(lessons[0]).reason === "chapter" : false;
  const cDone = lessons.filter((l) => done.includes(l.id)).length;
  const pct = lessons.length ? Math.round((cDone / lessons.length) * 100) : 0;
  const audioLesson = lessons.find((l) => l.type === "oneshot" && l.hasAudio);

  const row = (l: Lesson) => {
    const I = TYPE_ICON[l.type];
    const isDone = done.includes(l.id);
    const a = access(l);
    return (
      <Link key={l.id} href={`/dashboard/lessons/${l.id}`} className="flex items-center gap-3.5 rounded-xl border border-line bg-surface px-4 py-3.5 transition-colors hover:border-primary-line hover:bg-surface-2/40">
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", isDone ? "bg-success-soft text-success" : "bg-surface-2 text-muted")}>
          {isDone ? <CheckCircle2 className="size-4.5" /> : <I className="size-4.5" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14.5px] font-medium text-ink">{l.title}</p>
          <p className="mt-0.5 flex items-center gap-2 text-[12px] text-muted">
            <span>{t(LESSON_TYPE[l.type].bn, LESSON_TYPE[l.type].en)}</span>·<span>{fmtMinutes(l.minutes, lang)}</span>
            {l.hasAudio && <span className="flex items-center gap-1">· <Headphones className="size-3" /> {t("অডিও", "Audio")}</span>}
          </p>
        </div>
        {a.locked ? <Lock className="size-4 text-warning" /> : isDone ? <Badge tone="success">{t("পড়া হয়েছে", "Read")}</Badge> : <Circle className="size-4 text-line-strong" />}
      </Link>
    );
  };

  return (
    <div>
      <Crumbs items={[{ label: t("বিষয়", "Subjects"), href: "/dashboard/subjects" }, { label: subject.name, href: `/dashboard/subjects/${sid}` }, { label: t(`অধ্যায় ${n(chapter.order)}`, `Chapter ${chapter.order}`) }]} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <Card className="p-5 sm:p-6">
            <p className="text-[12.5px] font-semibold" style={{ color: subject.color }}>{subject.name} · {t(`অধ্যায় ${n(chapter.order)}`, `Chapter ${chapter.order}`)}</p>
            <h1 className="mt-1 text-[24px] font-bold tracking-tight text-ink">{chapter.name}</h1>
            <p className="mt-1.5 text-[14.5px] text-muted">{chapter.summary}</p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-muted">
              <span><b className="text-ink">{n(topics.length)}</b> {t("টপিক", "topics")}</span>
              <span><b className="text-ink">{n(lessons.length)}</b> {t("কনটেন্ট", "items")}</span>
              <span><b className="text-ink">{n(questionCount)}</b> {t("অনুমোদিত MCQ", "approved MCQs")}</span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <Progress value={pct} tone={pct === 100 ? "success" : "primary"} />
              <span className="shrink-0 text-[13px] font-semibold tabular-nums text-ink">{n(pct)}%</span>
            </div>
          </Card>

          {chapterLocked ? (
            <div className="mt-6"><LockedContent reason="chapter" /></div>
          ) : (
            <>
              <Tabs
                className="mt-6"
                value={tab}
                onChange={setTab}
                options={[
                  { value: "topics", label: t("টপিক ও লেসন", "Topics & lessons"), count: lessons.filter((l) => l.type === "lesson").length },
                  { value: "oneshot", label: "One Shot", count: lessons.filter((l) => l.type === "oneshot").length },
                  { value: "example", label: t("উদাহরণ", "Examples"), count: lessons.filter((l) => l.type === "example").length },
                  { value: "book", label: t("বই", "Book"), count: lessons.filter((l) => l.type === "book").length },
                ]}
              />
              <div className="mt-4 space-y-5">
                {tab === "topics" ? (
                  topics.map((tp, i) => (
                    <div key={tp.id}>
                      <p className="mb-2 text-[12.5px] font-semibold uppercase tracking-wide text-subtle">{t(`টপিক ${n(i + 1)}`, `Topic ${i + 1}`)} · {tp.name}</p>
                      <div className="space-y-2">{lessons.filter((l) => l.topicId === tp.id).map(row)}</div>
                    </div>
                  ))
                ) : (
                  <div className="space-y-2">{lessons.filter((l) => l.type === tab).map(row)}</div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="space-y-6">
          {audioLesson && !chapterLocked && (
            <Card>
              <CardHeader title={t("অধ্যায় অডিও", "Chapter audio")} subtitle={t("সংরক্ষিত অডিও — শুনে রিভিশন করুন", "Stored audio — revise by listening")} icon={<Headphones className="size-4" />} />
              <div className="p-4"><AudioPlayer title={chapter.name} minutes={audioLesson.audioMinutes ?? 15} locked={!plan.audio} /></div>
            </Card>
          )}
          <Card className="p-5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><ClipboardList className="size-5" /></span>
            <p className="mt-3 text-[15px] font-semibold text-ink">{t("অধ্যায়টি যাচাই করুন", "Test this chapter")}</p>
            <p className="mt-1 text-[13px] text-muted">{t(`প্রশ্নব্যাংকের ${n(questionCount)}টি প্রশ্ন থেকে টাইমড MCQ পরীক্ষা দিন।`, `Take a timed MCQ test from ${questionCount} bank questions.`)}</p>
            <Button href={`/dashboard/exams?subject=${sid}&chapter=${cid}`} className="mt-4 w-full">{t("পরীক্ষা শুরু করুন", "Start exam")}</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
