"use client";

import Link from "next/link";
import { useState } from "react";
import { BookMarked, BookOpenText, CheckCircle2, ChevronRight, Eye, FileQuestion, X } from "lucide-react";
import { Badge, Button, Card, EmptyState, PageHeader, Tabs } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { cn, timeAgo } from "@/lib/utils";

const L = ["ক", "খ", "গ", "ঘ"];

export default function BookmarksView() {
  const t = useT();
  const toast = useToast();
  const lang = useStore((s) => s.lang);
  const bookmarks = useStore((s) => s.bookmarks);
  const lessons = useStore((s) => s.lessons);
  const questions = useStore((s) => s.questions);
  const subjects = useStore((s) => s.subjects);
  const chapters = useStore((s) => s.chapters);
  const toggleBookmark = useStore((s) => s.toggleBookmark);
  const [tab, setTab] = useState<"lesson" | "question">("lesson");
  const [shown, setShown] = useState<Set<string>>(new Set());

  const ls = bookmarks.filter((b) => b.kind === "lesson").map((b) => ({ b, l: lessons.find((x) => x.id === b.refId) })).filter((x) => x.l);
  const qs = bookmarks.filter((b) => b.kind === "question").map((b) => ({ b, q: questions.find((x) => x.id === b.refId) })).filter((x) => x.q);

  function removeBm(kind: "lesson" | "question", id: string) {
    toggleBookmark(kind, id);
    toast(t("বুকমার্ক সরানো হয়েছে", "Bookmark removed"), { tone: "info" });
  }

  return (
    <div>
      <PageHeader title={t("বুকমার্ক", "Bookmarks")} subtitle={t("পরে পড়ার জন্য সংরক্ষিত লেসন ও প্রশ্ন।", "Lessons and questions saved for later.")} />
      <Tabs value={tab} onChange={setTab} options={[{ value: "lesson", label: t("লেসন", "Lessons"), count: ls.length }, { value: "question", label: t("প্রশ্ন", "Questions"), count: qs.length }]} />
      <div className="mt-4">
        {tab === "lesson" ? (
          ls.length ? (
            <Card>
              <ul className="divide-y divide-line">
                {ls.map(({ b, l }) => {
                  const s = subjects.find((x) => x.id === l!.subjectId);
                  const c = chapters.find((x) => x.id === l!.chapterId);
                  return (
                    <li key={b.id} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><BookOpenText className="size-4.5" /></span>
                      <Link href={`/dashboard/lessons/${l!.id}`} className="min-w-0 flex-1 hover:text-primary">
                        <p className="truncate text-[14.5px] font-medium text-ink">{l!.title}</p>
                        <p className="truncate text-[12px] text-muted"><span style={{ color: s?.color }}>{s?.name}</span> · {c?.name} · {timeAgo(b.addedAt, lang)}</p>
                      </Link>
                      <button onClick={() => removeBm("lesson", l!.id)} aria-label={t("সরান", "Remove")} className="rounded-lg p-2 text-subtle hover:bg-surface-2 hover:text-danger"><X className="size-4" /></button>
                      <ChevronRight className="hidden size-4 text-subtle sm:block" />
                    </li>
                  );
                })}
              </ul>
            </Card>
          ) : (
            <Card><EmptyState icon={<BookMarked className="size-5" />} title={t("কোনো বুকমার্ক করা লেসন নেই", "No bookmarked lessons")} body={t("লেসন পড়ার সময় ‘বুকমার্ক’ বাটনে চাপ দিন।", "Tap ‘Bookmark’ while reading a lesson.")} action={<Button href="/dashboard/subjects">{t("বিষয় দেখুন", "Browse subjects")}</Button>} /></Card>
          )
        ) : qs.length ? (
          <div className="space-y-3">
            {qs.map(({ b, q }) => {
              const s = subjects.find((x) => x.id === q!.subjectId);
              const open = shown.has(b.id);
              return (
                <Card key={b.id} className="p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-soft text-violet"><FileQuestion className="size-4" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] text-muted"><span style={{ color: s?.color }}>{s?.name}</span> · {timeAgo(b.addedAt, lang)}</p>
                      <p className="mt-1 text-[15px] font-medium leading-relaxed text-ink">{q!.text}</p>
                    </div>
                    <button onClick={() => removeBm("question", q!.id)} aria-label={t("সরান", "Remove")} className="rounded-lg p-1.5 text-subtle hover:bg-surface-2 hover:text-danger"><X className="size-4" /></button>
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {q!.options.map((o, i) => (
                      <div key={i} className={cn("flex items-center gap-2.5 rounded-lg border px-3 py-2 text-[14px]", open && i === q!.answer ? "border-success/40 bg-success-soft" : "border-line")}>
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[11.5px] font-semibold text-muted">{lang === "bn" ? L[i] : "ABCD"[i]}</span>
                        <span className="flex-1 text-ink-2">{o}</span>
                        {open && i === q!.answer && <CheckCircle2 className="size-4 text-success" />}
                      </div>
                    ))}
                  </div>
                  {open && <p className="mt-3 rounded-lg bg-surface-2 px-3.5 py-2.5 text-[13.5px] text-ink-2"><b className="text-ink">{t("ব্যাখ্যা: ", "Explanation: ")}</b>{q!.explanation}</p>}
                  <div className="mt-3 flex items-center gap-2">
                    <Button size="xs" variant="ghost" icon={<Eye className="size-3.5" />} onClick={() => setShown((x) => { const y = new Set(x); if (y.has(b.id)) y.delete(b.id); else y.add(b.id); return y; })}>{open ? t("উত্তর লুকান", "Hide answer") : t("উত্তর দেখুন", "Show answer")}</Button>
                    <Badge>{q!.difficulty === "easy" ? t("সহজ", "Easy") : q!.difficulty === "medium" ? t("মাঝারি", "Medium") : t("কঠিন", "Hard")}</Badge>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card><EmptyState icon={<BookMarked className="size-5" />} title={t("কোনো বুকমার্ক করা প্রশ্ন নেই", "No bookmarked questions")} body={t("পরীক্ষা বা ফলাফল পাতায় প্রশ্নের পাশে বুকমার্ক আইকনে চাপ দিন।", "Tap the bookmark icon next to a question in an exam or result.")} /></Card>
        )}
      </div>
    </div>
  );
}
