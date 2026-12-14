"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, CheckCircle2, ChevronLeft, ChevronRight, Clock, Headphones, ListOrdered, NotebookPen, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { AudioPlayer, Crumbs, LESSON_TYPE, LessonBlocks, LockedContent } from "@/components/student/learning";
import { Badge, Button, Card, CardHeader, EmptyState, Textarea, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { usePlan, useStore } from "@/lib/store";
import { useLessonAccess } from "@/lib/selectors";
import { useN, useT } from "@/lib/i18n";
import { cn, fmtMinutes, timeAgo } from "@/lib/utils";

function ReadingProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const h = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 100);
    };
    h();
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <div className="fixed inset-x-0 top-0 z-[45] h-[3px] bg-transparent" aria-hidden>
      <div className="h-full bg-primary transition-[width] duration-150" style={{ width: `${p}%` }} />
    </div>
  );
}

export default function LessonView() {
  const { lesson: id } = useParams<{ lesson: string }>();
  const t = useT();
  const n = useN();
  const toast = useToast();
  const plan = usePlan();
  const lang = useStore((s) => s.lang);
  const lesson = useStore((s) => s.lessons.find((l) => l.id === id));
  const allLessons = useStore((s) => s.lessons);
  const subject = useStore((s) => s.subjects.find((x) => x.id === lesson?.subjectId));
  const chapter = useStore((s) => s.chapters.find((x) => x.id === lesson?.chapterId));
  const completed = useStore((s) => s.completedLessons);
  const done = completed.includes(id);
  const bookmarked = useStore((s) => s.bookmarks.some((b) => b.kind === "lesson" && b.refId === id));
  const notes = useStore((s) => s.notes).filter((x) => x.lessonId === id);
  const { toggleLessonComplete, toggleBookmark, addNote, updateNote, deleteNote } = useStore.getState();
  const access = useLessonAccess();
  const [draft, setDraft] = useState({ title: "", body: "" });
  const [editing, setEditing] = useState<string | null>(null);
  const [showComposer, setShowComposer] = useState(false);

  if (!lesson || !subject || !chapter || lesson.status !== "published")
    return <Card><EmptyState icon={<NotebookPen className="size-5" />} title={t("লেসনটি পাওয়া যায়নি", "Lesson not found")} action={<Button href="/dashboard/subjects">{t("বিষয়ে ফিরুন", "Back to subjects")}</Button>} /></Card>;

  const siblings = allLessons.filter((l) => l.chapterId === lesson.chapterId && l.status === "published");
  const idx = siblings.findIndex((l) => l.id === lesson.id);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];
  const a = access(lesson);

  function saveNote() {
    if (draft.body.trim().length < 3) return toast(t("নোট খালি রাখা যাবে না", "Note can't be empty"), { tone: "warning" });
    if (editing) {
      updateNote(editing, { title: draft.title.trim() || lesson!.title, body: draft.body.trim() });
      toast(t("নোট আপডেট হয়েছে", "Note updated"));
    } else {
      addNote({ title: draft.title.trim() || lesson!.title, body: draft.body.trim(), lessonId: lesson!.id, subjectId: lesson!.subjectId, color: "primary" });
      toast(t("নোট সংরক্ষিত হয়েছে", "Note saved"));
    }
    setDraft({ title: "", body: "" });
    setEditing(null);
    setShowComposer(false);
  }

  return (
    <div>
      <ReadingProgress />
      <Crumbs items={[{ label: subject.name, href: `/dashboard/subjects/${subject.id}` }, { label: t(`অধ্যায় ${n(chapter.order)}`, `Chapter ${chapter.order}`), href: `/dashboard/subjects/${subject.id}/${chapter.id}` }, { label: lesson.title }]} />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
        <article className="min-w-0">
          <header className="mb-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={LESSON_TYPE[lesson.type].tone}>{t(LESSON_TYPE[lesson.type].bn, LESSON_TYPE[lesson.type].en)}</Badge>
              <span className="flex items-center gap-1 text-[12.5px] text-muted"><Clock className="size-3.5" /> {fmtMinutes(lesson.minutes, lang)} {t("পড়া", "read")}</span>
              {lesson.hasAudio && <span className="flex items-center gap-1 text-[12.5px] text-muted"><Headphones className="size-3.5" /> {t("অডিও আছে", "Has audio")}</span>}
            </div>
            <h1 className="mt-3 text-[26px] font-bold leading-snug tracking-tight text-ink sm:text-[30px]">{lesson.title}</h1>
            <p className="mt-1.5 text-sm text-muted">{subject.name} · {chapter.name}</p>
            {!a.locked && (
              <div className="mt-5 flex flex-wrap gap-2">
                <Button size="sm" variant={done ? "success" : "outline"} icon={<CheckCircle2 className="size-4" />} onClick={() => { toggleLessonComplete(lesson.id, lesson.minutes); toast(done ? t("অসম্পন্ন হিসেবে চিহ্নিত", "Marked as not done") : t("লেসন সম্পন্ন! 🎉", "Lesson completed! 🎉"), { tone: done ? "info" : "success" }); }}>
                  {done ? t("সম্পন্ন হয়েছে", "Completed") : t("সম্পন্ন চিহ্নিত করুন", "Mark complete")}
                </Button>
                <Button size="sm" variant="outline" icon={bookmarked ? <BookmarkCheck className="size-4 text-primary" /> : <Bookmark className="size-4" />} onClick={() => { toggleBookmark("lesson", lesson.id); toast(bookmarked ? t("বুকমার্ক সরানো হয়েছে", "Bookmark removed") : t("বুকমার্ক করা হয়েছে", "Bookmarked"), { tone: bookmarked ? "info" : "success" }); }}>
                  {bookmarked ? t("বুকমার্ক করা", "Bookmarked") : t("বুকমার্ক", "Bookmark")}
                </Button>
                <Button size="sm" variant="outline" icon={<NotebookPen className="size-4" />} onClick={() => { setShowComposer(true); setEditing(null); setDraft({ title: "", body: "" }); document.getElementById("notes")?.scrollIntoView({ behavior: "smooth", block: "center" }); }}>
                  {t("নোট লিখুন", "Write note")}
                </Button>
              </div>
            )}
          </header>

          {a.locked ? (
            <LockedContent reason={a.reason} />
          ) : (
            <>
              {lesson.hasAudio && <div className="mb-6"><AudioPlayer title={t(`${lesson.title} — অডিও`, `${lesson.title} — audio`)} minutes={lesson.audioMinutes ?? 10} locked={!plan.audio} /></div>}
              <Card className="px-5 py-6 sm:px-9 sm:py-8">
                <LessonBlocks blocks={lesson.blocks} />
              </Card>
              <div className="mt-6 flex items-center gap-3 rounded-xl border border-violet/25 bg-violet-soft px-4 py-3.5">
                <Sparkles className="size-5 shrink-0 text-violet" />
                <p className="flex-1 text-[13.5px] text-ink-2">{t("এই লেসনের কোনো অংশ বুঝতে সমস্যা? AI টিউটরকে জিজ্ঞেস করুন।", "Stuck on part of this lesson? Ask the AI Tutor.")}</p>
                <Button href="/dashboard/ai-tutor" size="sm" variant="ghost" className="text-violet">{t("জিজ্ঞেস করুন", "Ask")}</Button>
              </div>
            </>
          )}

          <nav className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="Lesson navigation">
            {prev ? (
              <Link href={`/dashboard/lessons/${prev.id}`} className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-4 hover:border-primary-line">
                <ChevronLeft className="size-5 text-subtle group-hover:text-primary" />
                <span className="min-w-0"><span className="block text-xs text-muted">{t("আগের", "Previous")}</span><span className="block truncate text-[14px] font-medium text-ink">{prev.title}</span></span>
              </Link>
            ) : <span />}
            {next && (
              <Link href={`/dashboard/lessons/${next.id}`} className="group flex items-center justify-end gap-3 rounded-xl border border-line bg-surface p-4 text-right hover:border-primary-line">
                <span className="min-w-0"><span className="block text-xs text-muted">{t("পরের", "Next")}</span><span className="block truncate text-[14px] font-medium text-ink">{next.title}</span></span>
                <ChevronRight className="size-5 text-subtle group-hover:text-primary" />
              </Link>
            )}
          </nav>
        </article>

        <aside className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <Card id="notes">
            <CardHeader title={t("আমার নোট", "My notes")} subtitle={t("শুধু আপনি দেখতে পাবেন", "Only visible to you")} icon={<NotebookPen className="size-4" />} action={!showComposer && !a.locked && <Button size="xs" variant="soft" icon={<Plus className="size-3.5" />} onClick={() => { setShowComposer(true); setEditing(null); setDraft({ title: "", body: "" }); }}>{t("নতুন", "New")}</Button>} />
            <div className="space-y-3 p-4">
              {showComposer && (
                <div className="space-y-2 rounded-xl border border-primary-line bg-primary-soft/40 p-3">
                  <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder={t("শিরোনাম (ঐচ্ছিক)", "Title (optional)")} className="h-9" />
                  <Textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} placeholder={t("মূল পয়েন্ট, সূত্র বা প্রশ্ন লিখুন…", "Key points, formulas or questions…")} rows={4} />
                  <div className="flex justify-end gap-2">
                    <Button size="xs" variant="ghost" onClick={() => { setShowComposer(false); setEditing(null); }}>{t("বাতিল", "Cancel")}</Button>
                    <Button size="xs" onClick={saveNote}>{t("সংরক্ষণ", "Save")}</Button>
                  </div>
                </div>
              )}
              {notes.map((note) => (
                <div key={note.id} className="group rounded-xl border border-line p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13.5px] font-semibold text-ink">{note.title}</p>
                    <div className="flex shrink-0 gap-0.5 opacity-70 group-hover:opacity-100">
                      <button aria-label={t("সম্পাদনা", "Edit")} onClick={() => { setEditing(note.id); setDraft({ title: note.title, body: note.body }); setShowComposer(true); }} className="rounded p-1 text-muted hover:bg-surface-2 hover:text-ink"><Pencil className="size-3.5" /></button>
                      <button aria-label={t("মুছুন", "Delete")} onClick={() => { deleteNote(note.id); toast(t("নোট মুছে ফেলা হয়েছে", "Note deleted"), { tone: "info" }); }} className="rounded p-1 text-muted hover:bg-danger-soft hover:text-danger"><Trash2 className="size-3.5" /></button>
                    </div>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-ink-2">{note.body}</p>
                  <p className="mt-1.5 text-[11px] text-subtle">{timeAgo(note.updatedAt, lang)}</p>
                </div>
              ))}
              {!notes.length && !showComposer && <p className="py-4 text-center text-[13px] text-muted">{t("এই লেসনে এখনো কোনো নোট নেই।", "No notes for this lesson yet.")}</p>}
            </div>
          </Card>

          <Card>
            <CardHeader title={t("এই অধ্যায়ে", "In this chapter")} icon={<ListOrdered className="size-4" />} />
            <ul className="max-h-[420px] space-y-0.5 overflow-y-auto p-2">
              {siblings.map((l) => {
                const isCur = l.id === lesson.id;
                const isDone = completed.includes(l.id);
                return (
                  <li key={l.id}>
                    <Link href={`/dashboard/lessons/${l.id}`} className={cn("flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px]", isCur ? "bg-primary-soft font-medium text-primary" : "text-ink-2 hover:bg-surface-2")}>
                      {isDone ? <CheckCircle2 className="size-4 shrink-0 text-success" /> : <span className="size-4 shrink-0 rounded-full border-2 border-line-strong" />}
                      <span className="truncate">{l.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  );
}
