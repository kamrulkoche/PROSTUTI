"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Bookmark, CheckCircle2, Clock, EyeOff, MinusCircle, RotateCcw, Target, Trophy, XCircle, BookOpen } from "lucide-react";
import { HBars } from "@/components/charts";
import { Crumbs } from "@/components/student/learning";
import { Badge, Button, Card, CardHeader, EmptyState, Ring, Tabs } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useN, useT, useDate } from "@/lib/i18n";
import { cn, fmtDuration } from "@/lib/utils";

const L_BN = ["ক", "খ", "গ", "ঘ"];

export default function ResultView() {
  const { attempt: id } = useParams<{ attempt: string }>();
  const t = useT();
  const n = useN();
  const d = useDate();
  const toast = useToast();
  const router = useRouter();
  const lang = useStore((s) => s.lang);
  const attempt = useStore((s) => s.attempts.find((a) => a.id === id));
  const questions = useStore((s) => s.questions);
  const topics = useStore((s) => s.topics);
  const chapters = useStore((s) => s.chapters);
  const subjects = useStore((s) => s.subjects);
  const modelTests = useStore((s) => s.modelTests);
  const bookmarks = useStore((s) => s.bookmarks);
  const { startExam, toggleBookmark } = useStore.getState();
  const [filter, setFilter] = useState<"all" | "wrong" | "correct" | "skipped">("all");
  const [limitOpen, setLimitOpen] = useState(false);

  const topicRows = useMemo(() => {
    if (!attempt) return [];
    const m: Record<string, { a: number; c: number }> = {};
    attempt.items.forEach((it) => {
      const q = questions.find((x) => x.id === it.questionId);
      if (!q) return;
      m[q.topicId] = m[q.topicId] ?? { a: 0, c: 0 };
      m[q.topicId].a++;
      if (it.correct) m[q.topicId].c++;
    });
    return Object.entries(m).map(([tid, v]) => {
      const tp = topics.find((x) => x.id === tid);
      const s = subjects.find((x) => x.id === tp?.subjectId);
      return { label: tp?.name ?? tid, value: Math.round((v.c / v.a) * 100), color: s?.color ?? "var(--c1)", sub: `${n(v.c)}/${n(v.a)}` };
    }).sort((a, b) => a.value - b.value);
  }, [attempt, questions, topics, subjects, n]);

  if (!attempt) return <Card><EmptyState icon={<Trophy className="size-5" />} title={t("ফলাফল পাওয়া যায়নি", "Result not found")} action={<Button href="/dashboard/results">{t("সব ফলাফল", "All results")}</Button>} /></Card>;

  const mt = modelTests.find((m) => m.id === attempt.config.modelTestId);
  const hidden = mt?.answerRelease === "after-close" && mt.status !== "closed";
  const pct = Math.round((attempt.score / attempt.total) * 100);
  const msg = pct >= 80 ? t("অসাধারণ! দারুণ প্রস্তুতি 🎉", "Outstanding! Great preparation 🎉") : pct >= 60 ? t("ভালো করেছেন! আরেকটু অনুশীলনে আরও ভালো হবে 👍", "Well done! A bit more practice will push you higher 👍") : t("হতাশ হবেন না — ভুলগুলো রিভিশন করলেই উন্নতি হবে 💪", "Don't worry — revising your mistakes will help you improve 💪");
  const chapterNames = Array.from(new Set(attempt.items.map((it) => questions.find((q) => q.id === it.questionId)?.chapterId))).map((cid) => chapters.find((c) => c.id === cid)?.name).filter(Boolean);

  const items = attempt.items.filter((it) => filter === "all" || (filter === "wrong" && !it.correct && it.selected !== null) || (filter === "correct" && it.correct) || (filter === "skipped" && it.selected === null));

  function retry() {
    const r = startExam(attempt!.config, attempt!.config.modelTestId ? attempt!.items.map((i) => i.questionId) : undefined);
    if (!r.ok) return r.error === "limit" ? setLimitOpen(true) : toast(t("প্রশ্ন পাওয়া যায়নি", "No questions available"), { tone: "warning" });
    router.push(`/dashboard/exams/${r.id}`);
  }

  return (
    <div>
      <Crumbs items={[{ label: t("ফলাফল", "Results"), href: "/dashboard/results" }, { label: attempt.title }]} />
      <Card className="overflow-hidden">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[auto_1fr_auto] lg:items-center">
          <Ring value={pct} size={132} stroke={11} color={pct >= 75 ? "var(--success)" : pct >= 50 ? "var(--warning)" : "var(--danger)"}>
            <div className="text-center">
              <p className="text-[30px] font-bold leading-none text-ink">{n(attempt.score)}<span className="text-lg text-muted">/{n(attempt.total)}</span></p>
              <p className="mt-1 text-[11.5px] text-muted">{t("মোট নম্বর", "Total marks")}</p>
            </div>
          </Ring>
          <div>
            <p className="text-[12.5px] text-muted">{d(attempt.submittedAt.slice(0, 10))}{attempt.auto && <> · <Badge tone="warning">{t("সময় শেষে স্বয়ংক্রিয় জমা", "Auto-submitted")}</Badge></>}</p>
            <h1 className="mt-1 text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">{attempt.title}</h1>
            <p className="mt-1.5 text-[15px] text-ink-2">{msg}</p>
            {chapterNames.length > 0 && <p className="mt-1 text-[12.5px] text-muted">{chapterNames.join(" · ")}</p>}
          </div>
          <div className="flex flex-wrap gap-2 lg:flex-col">
            <Button icon={<RotateCcw className="size-4" />} onClick={retry}>{t("আবার পরীক্ষা দিন", "Retry exam")}</Button>
            {!hidden && attempt.wrong > 0 && <Button variant="outline" icon={<XCircle className="size-4" />} onClick={() => { setFilter("wrong"); document.getElementById("review")?.scrollIntoView({ behavior: "smooth" }); }}>{t("ভুলগুলো দেখুন", "Review mistakes")}</Button>}
            <Button variant="ghost" href="/dashboard/mistakes" icon={<BookOpen className="size-4" />}>Mistake Book</Button>
          </div>
        </div>
        <div className="grid grid-cols-2 border-t border-line sm:grid-cols-5">
          {[
            [CheckCircle2, t("সঠিক", "Correct"), n(attempt.correct), "text-success"],
            [XCircle, t("ভুল", "Incorrect"), n(attempt.wrong), "text-danger"],
            [MinusCircle, t("উত্তর দেননি", "Unanswered"), n(attempt.skipped), "text-muted"],
            [Target, t("নির্ভুলতা", "Accuracy"), `${n(attempt.accuracy)}%`, "text-primary"],
            [Clock, t("সময় লেগেছে", "Time spent"), fmtDuration(attempt.secondsSpent, lang), "text-violet"],
          ].map(([I, l, v, c], i) => {
            const Icon = I as typeof Clock;
            return (
              <div key={l as string} className={cn("flex items-center gap-3 border-line px-5 py-4", i % 2 === 1 && "border-l", i >= 2 && "border-t sm:border-t-0", i >= 1 && "sm:border-l", i === 4 && "col-span-2 sm:col-span-1")}>
                <Icon className={cn("size-5", c as string)} />
                <div><p className="text-[12px] text-muted">{l as string}</p><p className="text-[17px] font-bold text-ink">{v as string}</p></div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title={t("টপিকভিত্তিক পারফরম্যান্স", "Topic performance")} subtitle={t("কম নির্ভুলতার টপিক আগে", "Weakest topics first")} />
          <div className="p-5"><HBars rows={topicRows} /></div>
        </Card>
        <Card>
          <CardHeader title={t("প্রতি প্রশ্নে সময়", "Time per question")} subtitle={t("সবুজ = সঠিক, লাল = ভুল, ধূসর = উত্তর দেননি", "Green = correct, red = wrong, grey = skipped")} />
          <div className="flex h-[188px] items-end gap-1.5 px-5 pb-3 pt-6">
            {attempt.items.map((it, i) => {
              const max = Math.max(...attempt.items.map((x) => x.seconds), 1);
              return (
                <div key={it.questionId} className="flex flex-1 flex-col items-center gap-1" title={`${t("প্রশ্ন", "Q")} ${i + 1}: ${it.seconds}s`}>
                  <div className={cn("w-full max-w-7 rounded-t-[4px]", it.correct ? "bg-success" : it.selected === null ? "bg-line-strong" : "bg-danger")} style={{ height: `${Math.max(4, (it.seconds / max) * 130)}px` }} />
                  <span className="text-[10px] text-subtle">{n(i + 1)}</span>
                </div>
              );
            })}
          </div>
          <p className="px-5 pb-4 text-[12px] text-muted">{t("খুব কম সময়ে ভুল উত্তর সাধারণত অসাবধানতার ভুল হিসেবে চিহ্নিত হয়।", "Wrong answers given very quickly are flagged as careless mistakes.")}</p>
        </Card>
      </div>

      <div id="review" className="scroll-mt-24">
        <div className="mb-4 mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-[18px] font-semibold text-ink">{t("উত্তর ও ব্যাখ্যা", "Answers & explanations")}</h2>
        </div>
        {hidden ? (
          <Card><EmptyState icon={<EyeOff className="size-5" />} title={t("উত্তর এখনো প্রকাশিত হয়নি", "Answers not released yet")} body={t("এই মডেল টেস্টের সঠিক উত্তর ও ব্যাখ্যা পরীক্ষা বন্ধ হওয়ার পর প্রকাশিত হবে।", "Correct answers and explanations for this model test are released after it closes.")} /></Card>
        ) : (
          <>
            <Tabs value={filter} onChange={setFilter} options={[
              { value: "all", label: t("সব", "All"), count: attempt.total },
              { value: "wrong", label: t("ভুল", "Wrong"), count: attempt.wrong },
              { value: "correct", label: t("সঠিক", "Correct"), count: attempt.correct },
              { value: "skipped", label: t("উত্তর দেননি", "Skipped"), count: attempt.skipped },
            ]} />
            <div className="mt-4 space-y-3">
              {items.map((it) => {
                const q = questions.find((x) => x.id === it.questionId);
                if (!q) return null;
                const idx = attempt.items.indexOf(it);
                const bm = bookmarks.some((b) => b.kind === "question" && b.refId === q.id);
                return (
                  <Card key={it.questionId} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold text-muted">{t(`প্রশ্ন ${n(idx + 1)}`, `Q${idx + 1}`)}</span>
                        {it.correct ? <Badge tone="success">{t("সঠিক", "Correct")}</Badge> : it.selected === null ? <Badge>{t("উত্তর দেননি", "Skipped")}</Badge> : <Badge tone="danger">{t("ভুল", "Wrong")}</Badge>}
                        <span className="text-[12px] text-subtle">{topics.find((x) => x.id === q.topicId)?.name}</span>
                      </div>
                      <button onClick={() => toggleBookmark("question", q.id)} aria-label={t("বুকমার্ক", "Bookmark")} className={cn("rounded p-1", bm ? "text-primary" : "text-subtle hover:text-ink")}>
                        <Bookmark className={cn("size-4", bm && "fill-current")} />
                      </button>
                    </div>
                    <p className="mt-2.5 text-[15.5px] font-medium leading-relaxed text-ink">{q.text}</p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {q.options.map((o, i) => {
                        const isAns = i === q.answer;
                        const isMine = i === it.selected;
                        return (
                          <div key={i} className={cn("flex items-center gap-2.5 rounded-lg border px-3 py-2 text-[14px]", isAns ? "border-success/40 bg-success-soft text-ink" : isMine ? "border-danger/40 bg-danger-soft text-ink" : "border-line text-ink-2")}>
                            <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full text-[11.5px] font-semibold", isAns ? "bg-success text-white" : isMine ? "bg-danger text-white" : "bg-surface-2 text-muted")}>{lang === "bn" ? L_BN[i] : "ABCD"[i]}</span>
                            <span className="flex-1">{o}</span>
                            {isAns && <CheckCircle2 className="size-4 text-success" />}
                            {isMine && !isAns && <XCircle className="size-4 text-danger" />}
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-3 rounded-lg bg-surface-2 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink-2">
                      <b className="text-ink">{t("ব্যাখ্যা: ", "Explanation: ")}</b>{q.explanation}
                    </div>
                  </Card>
                );
              })}
              {!items.length && <Card><EmptyState icon={<CheckCircle2 className="size-5" />} title={t("এই তালিকায় কোনো প্রশ্ন নেই", "No questions in this list")} /></Card>}
            </div>
          </>
        )}
      </div>

      <Modal open={limitOpen} onClose={() => setLimitOpen(false)} title={t("আজকের পরীক্ষার সীমা শেষ", "Daily exam limit reached")} size="sm" footer={<><Button variant="outline" onClick={() => setLimitOpen(false)}>{t("ঠিক আছে", "OK")}</Button><Button href="/dashboard/membership">{t("আপগ্রেড", "Upgrade")}</Button></>}>
        <p className="text-sm text-muted">{t("আগামীকাল আবার চেষ্টা করুন অথবা বেশি সীমার প্ল্যানে আপগ্রেড করুন।", "Try again tomorrow or upgrade to a plan with a higher limit.")}</p>
      </Modal>
    </div>
  );
}
