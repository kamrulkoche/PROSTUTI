"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Bookmark, CheckCircle2, CloudOff, Eraser, Flag, Grid3x3, LogOut, RefreshCw, Send, Timer, Wifi } from "lucide-react";
import { LogoMark } from "@/components/brand";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";
import { ConfirmDialog, Drawer, Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import { cn, fmtDuration } from "@/lib/utils";

const LETTERS_BN = ["ক", "খ", "গ", "ঘ"];
const LETTERS_EN = ["A", "B", "C", "D"];

export default function ExamTakingView() {
  const { exam: id } = useParams<{ exam: string }>();
  const t = useT();
  const n = useN();
  const toast = useToast();
  const router = useRouter();
  const lang = useStore((s) => s.lang);
  const exam = useStore((s) => s.activeExam);
  const questions = useStore((s) => s.questions);
  const subjects = useStore((s) => s.subjects);
  const bookmarks = useStore((s) => s.bookmarks);
  const { answerQuestion, clearAnswer, toggleMarked, goToQuestion, submitExam, abandonExam, toggleBookmark } = useStore.getState();

  const [now, setNow] = useState<number | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [palette, setPalette] = useState(false);
  const [online, setOnline] = useState(true);
  const [resumed, setResumed] = useState(false);
  const submitted = useRef(false);

  const valid = exam && exam.id === id;

  // clock (browser only)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);

  // Reconnect detection: arriving at an exam that already has progress saved
  useEffect(() => {
    if (!valid) return;
    const s = useStore.getState().activeExam!;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (Date.now() - s.startedAt > 4000 && (Object.keys(s.answers).length > 0 || s.current > 0)) setResumed(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOnline(navigator.onLine);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const remaining = valid && now ? Math.max(0, Math.round((exam.endsAt - now) / 1000)) : null;

  function doSubmit(auto = false) {
    if (submitted.current) return;
    submitted.current = true;
    const attemptId = submitExam(auto);
    if (attemptId) {
      toast(auto ? t("সময় শেষ — পরীক্ষা স্বয়ংক্রিয়ভাবে জমা হয়েছে", "Time's up — exam auto-submitted") : t("পরীক্ষা জমা হয়েছে", "Exam submitted"), { tone: auto ? "warning" : "success" });
      router.replace(`/dashboard/results/${attemptId}`);
    }
  }

  useEffect(() => {
    if (remaining === 0 && valid) doSubmit(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  // keyboard shortcuts
  useEffect(() => {
    if (!valid) return;
    const h = (e: KeyboardEvent) => {
      if (confirmSubmit || confirmQuit || (e.target as HTMLElement)?.tagName === "INPUT") return;
      const ex = useStore.getState().activeExam;
      if (!ex) return;
      const qid = ex.questionIds[ex.current];
      if (["1", "2", "3", "4"].includes(e.key)) answerQuestion(qid, Number(e.key) - 1);
      else if (e.key === "ArrowRight") goToQuestion(ex.current + 1);
      else if (e.key === "ArrowLeft") goToQuestion(ex.current - 1);
      else if (e.key.toLowerCase() === "m") toggleMarked(qid);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valid, confirmSubmit, confirmQuit]);

  if (!valid) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg p-4">
        <Card className="w-full max-w-md">
          <EmptyState
            icon={<Timer className="size-5" />}
            title={t("এই পরীক্ষাটি চলমান নেই", "This exam is not in progress")}
            body={t("পরীক্ষাটি জমা হয়ে গেছে বা বাতিল করা হয়েছে। ফলাফল পাতায় আপনার স্কোর দেখুন।", "It was submitted or cancelled. See your score on the results page.")}
            action={<div className="flex gap-2"><Button href="/dashboard/results" variant="outline">{t("ফলাফল", "Results")}</Button><Button href="/dashboard/exams">{t("নতুন পরীক্ষা", "New exam")}</Button></div>}
          />
        </Card>
      </div>
    );
  }

  const L = lang === "bn" ? LETTERS_BN : LETTERS_EN;
  const qid = exam.questionIds[exam.current];
  const q = questions.find((x) => x.id === qid)!;
  const selected = exam.answers[qid];
  const answered = Object.keys(exam.answers).length;
  const total = exam.questionIds.length;
  const marked = exam.marked.length;
  const subject = subjects.find((s) => s.id === exam.config.subjectId);
  const lowTime = remaining !== null && remaining <= 60;
  const isBookmarked = bookmarks.some((b) => b.kind === "question" && b.refId === qid);
  const savedAgo = now ? Math.max(0, Math.round((now - exam.lastSavedAt) / 1000)) : 0;

  const paletteGrid = (
    <div>
      <div className="grid grid-cols-5 gap-2">
        {exam.questionIds.map((x, i) => {
          const isAns = exam.answers[x] !== undefined;
          const isMarked = exam.marked.includes(x);
          const isCur = i === exam.current;
          return (
            <button
              key={x}
              onClick={() => { goToQuestion(i); setPalette(false); }}
              aria-label={t(`প্রশ্ন ${i + 1}`, `Question ${i + 1}`)}
              aria-current={isCur}
              className={cn(
                "relative flex h-10 items-center justify-center rounded-lg border text-[13px] font-semibold transition-colors",
                isAns ? "border-success/30 bg-success-soft text-success" : "border-line bg-surface text-ink-2 hover:bg-surface-2",
                isCur && "ring-2 ring-primary ring-offset-1 ring-offset-surface",
              )}
            >
              {n(i + 1)}
              {isMarked && <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-warning ring-2 ring-surface" />}
            </button>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 text-[12px] text-muted">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-success-soft ring-1 ring-success/30" /> {t(`উত্তর দেওয়া (${n(answered)})`, `Answered (${answered})`)}</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-surface ring-1 ring-line" /> {t(`বাকি (${n(total - answered)})`, `Unanswered (${total - answered})`)}</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-warning" /> {t(`রিভিউ (${n(marked)})`, `Review (${marked})`)}</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded ring-2 ring-primary" /> {t("বর্তমান", "Current")}</span>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      {/* Exam header */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <LogoMark size={28} className="hidden sm:block" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold text-ink">{exam.title}</p>
            <p className="flex items-center gap-1.5 text-[12px] text-muted">
              {online ? <CheckCircle2 className="size-3 text-success" /> : <CloudOff className="size-3 text-warning" />}
              {online ? t(savedAgo < 5 ? "অটোসেভ হয়েছে" : `সংরক্ষিত · ${n(savedAgo < 60 ? savedAgo : Math.floor(savedAgo / 60))}${savedAgo < 60 ? " সে" : " মি"} আগে`, savedAgo < 5 ? "Autosaved" : `Saved · ${savedAgo < 60 ? savedAgo + "s" : Math.floor(savedAgo / 60) + "m"} ago`) : t("অফলাইন — এই ডিভাইসে সংরক্ষিত হচ্ছে", "Offline — saving on this device")}
            </p>
          </div>
          <div className={cn("flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[16px] font-bold tabular-nums", lowTime ? "animate-pulse bg-danger-soft text-danger" : "bg-surface-2 text-ink")} role="timer" aria-live="off" aria-label={t("বাকি সময়", "Time remaining")}>
            <Timer className="size-4" />
            {remaining === null ? "--:--" : fmtDuration(remaining, lang)}
          </div>
          <Button size="sm" onClick={() => setConfirmSubmit(true)} icon={<Send className="size-4" />} className="hidden sm:inline-flex">{t("জমা দিন", "Submit")}</Button>
        </div>
        <div className="h-1 bg-surface-3"><div className="h-full bg-primary transition-[width]" style={{ width: `${(answered / total) * 100}%` }} /></div>
      </header>

      {(resumed || !online) && (
        <div className={cn("border-b text-[13px]", online ? "border-info/25 bg-info-soft" : "border-warning/30 bg-warning-soft")}>
          <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 sm:px-6">
            {online ? <RefreshCw className="size-4 text-info" /> : <CloudOff className="size-4 text-warning" />}
            <span className="flex-1 text-ink-2">
              {online
                ? t(`সংযোগ পুনঃস্থাপিত — আপনার ${n(answered)}টি উত্তর সংরক্ষিত ছিল, যেখানে ছিলেন সেখান থেকে চালিয়ে যান।`, `Reconnected — your ${answered} answers were saved. Continue where you left off.`)
                : t("ইন্টারনেট সংযোগ নেই। উত্তর এই ডিভাইসে সংরক্ষিত হচ্ছে; সংযোগ ফিরলে সিঙ্ক হবে।", "No internet. Answers are saved on this device and will sync when back online.")}
            </span>
            {online && <button onClick={() => setResumed(false)} className="text-xs font-medium text-info hover:underline">{t("ঠিক আছে", "Dismiss")}</button>}
            {!online && <Wifi className="size-4 text-subtle" />}
          </div>
        </div>
      )}

      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-6 pb-28 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:pb-8">
        <div className="min-w-0">
          {exam.poolShortage && exam.current === 0 && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-warning-soft px-3.5 py-2.5 text-[13px] text-ink-2">
              <AlertTriangle className="size-4 shrink-0 text-warning" />
              {t(`প্রশ্ন পুল সীমিত হওয়ায় পরীক্ষাটি ${n(total)}টি প্রশ্নে সাজানো হয়েছে।`, `Because the question pool is limited, this exam has ${total} questions.`)}
            </div>
          )}
          <Card className="p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-primary-soft px-2.5 py-1 text-[13px] font-semibold text-primary">{t(`প্রশ্ন ${n(exam.current + 1)} / ${n(total)}`, `Question ${exam.current + 1} of ${total}`)}</span>
                {subject && <span className="text-[12.5px] text-muted">{subject.name}</span>}
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => { toggleBookmark("question", qid); toast(isBookmarked ? t("বুকমার্ক সরানো হয়েছে", "Bookmark removed") : t("প্রশ্ন বুকমার্ক হয়েছে", "Question bookmarked"), { tone: "info" }); }} className={cn("rounded-lg p-2 hover:bg-surface-2", isBookmarked ? "text-primary" : "text-muted")} aria-label={t("বুকমার্ক", "Bookmark")}>
                  <Bookmark className={cn("size-4", isBookmarked && "fill-current")} />
                </button>
                <Button size="sm" variant={exam.marked.includes(qid) ? "soft" : "ghost"} icon={<Flag className={cn("size-4", exam.marked.includes(qid) && "text-warning")} />} onClick={() => toggleMarked(qid)}>
                  {exam.marked.includes(qid) ? t("রিভিউ চিহ্নিত", "Marked") : t("রিভিউর জন্য চিহ্ন", "Mark for review")}
                </Button>
              </div>
            </div>
            <h2 className="mt-5 text-[18px] font-medium leading-relaxed text-ink sm:text-[19px]">{q.text}</h2>
            <div className="mt-6 grid gap-2.5" role="radiogroup" aria-label={t("উত্তর বিকল্প", "Answer options")}>
              {q.options.map((opt, i) => {
                const active = selected === i;
                return (
                  <button
                    key={i}
                    role="radio"
                    aria-checked={active}
                    onClick={() => answerQuestion(qid, i)}
                    className={cn("flex items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left text-[15px] transition-all", active ? "border-primary bg-primary-soft text-ink ring-1 ring-primary" : "border-line bg-surface text-ink-2 hover:border-line-strong hover:bg-surface-2/60")}
                  >
                    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full border text-[13px] font-semibold", active ? "border-primary bg-primary text-primary-ink" : "border-line-strong text-muted")}>{L[i]}</span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-7 flex items-center justify-between gap-2 border-t border-line pt-5">
              <Button variant="outline" icon={<ArrowLeft className="size-4" />} disabled={exam.current === 0} onClick={() => goToQuestion(exam.current - 1)}>
                <span className="hidden sm:inline">{t("আগের", "Previous")}</span>
              </Button>
              {selected !== undefined && (
                <Button variant="ghost" size="sm" icon={<Eraser className="size-4" />} onClick={() => clearAnswer(qid)}>{t("উত্তর মুছুন", "Clear")}</Button>
              )}
              {exam.current < total - 1 ? (
                <Button onClick={() => goToQuestion(exam.current + 1)}>{t("পরের", "Next")} <ArrowRight className="size-4" /></Button>
              ) : (
                <Button variant="success" icon={<Send className="size-4" />} onClick={() => setConfirmSubmit(true)}>{t("জমা দিন", "Submit")}</Button>
              )}
            </div>
          </Card>
          <button onClick={() => setConfirmQuit(true)} className="mt-4 flex items-center gap-1.5 text-[13px] text-muted hover:text-danger">
            <LogOut className="size-4" /> {t("পরীক্ষা বাতিল করুন", "Cancel exam")}
          </button>
        </div>

        <aside className="hidden lg:block">
          <Card className="sticky top-24 p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[14px] font-semibold text-ink">{t("প্রশ্ন প্যালেট", "Question palette")}</p>
              <Badge tone="primary">{n(answered)}/{n(total)}</Badge>
            </div>
            {paletteGrid}
            <Button className="mt-5 w-full" icon={<Send className="size-4" />} onClick={() => setConfirmSubmit(true)}>{t("পরীক্ষা জমা দিন", "Submit exam")}</Button>
            <Button className="mt-2 w-full" variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>{t("বিরতি নিন (টাইমার চলবে)", "Take a break (timer keeps running)")}</Button>
          </Card>
        </aside>
      </div>

      {/* Mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-surface p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <Button variant="outline" className="flex-1" icon={<Grid3x3 className="size-4" />} onClick={() => setPalette(true)}>
          {t(`প্যালেট · ${n(answered)}/${n(total)}`, `Palette · ${answered}/${total}`)}
        </Button>
        <Button className="flex-1" icon={<Send className="size-4" />} onClick={() => setConfirmSubmit(true)}>{t("জমা দিন", "Submit")}</Button>
      </div>
      <Drawer open={palette} onClose={() => setPalette(false)} title={t("প্রশ্ন প্যালেট", "Question palette")} width="max-w-sm">
        <div className="p-5">{paletteGrid}</div>
      </Drawer>

      <Modal
        open={confirmSubmit}
        onClose={() => setConfirmSubmit(false)}
        title={t("পরীক্ষা জমা দেবেন?", "Submit the exam?")}
        size="sm"
        footer={<><Button variant="outline" onClick={() => setConfirmSubmit(false)}>{t("ফিরে যান", "Go back")}</Button><Button onClick={() => { setConfirmSubmit(false); doSubmit(false); }} icon={<Send className="size-4" />}>{t("হ্যাঁ, জমা দিন", "Yes, submit")}</Button></>}
      >
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            [t("উত্তর দেওয়া", "Answered"), answered, "text-success"],
            [t("উত্তর বাকি", "Unanswered"), total - answered, total - answered ? "text-danger" : "text-ink"],
            [t("রিভিউ চিহ্নিত", "Marked"), marked, marked ? "text-warning" : "text-ink"],
          ].map(([l, v, c]) => (
            <div key={l as string} className="rounded-xl bg-surface-2 py-3">
              <p className={cn("text-2xl font-bold", c as string)}>{n(v as number)}</p>
              <p className="text-[12px] text-muted">{l}</p>
            </div>
          ))}
        </div>
        {total - answered > 0 && <p className="mt-4 text-sm text-muted">{t("উত্তর না দেওয়া প্রশ্নগুলো ‘উত্তর দেননি’ হিসেবে গণ্য হবে।", "Unanswered questions will be counted as skipped.")}</p>}
        {remaining !== null && <p className="mt-2 text-sm text-muted">{t(`এখনো ${fmtDuration(remaining, "bn")} সময় বাকি আছে।`, `You still have ${fmtDuration(remaining, "en")} left.`)}</p>}
      </Modal>
      <ConfirmDialog
        open={confirmQuit}
        onClose={() => setConfirmQuit(false)}
        onConfirm={() => { abandonExam(); toast(t("পরীক্ষা বাতিল করা হয়েছে", "Exam cancelled"), { tone: "info" }); router.replace("/dashboard/exams"); }}
        title={t("পরীক্ষা বাতিল করবেন?", "Cancel this exam?")}
        body={t("আপনার উত্তর সংরক্ষিত হবে না এবং আজকের পরীক্ষার সীমা থেকে এটি বাদ যাবে না।", "Your answers won't be saved and this still counts toward today's limit.")}
        confirmLabel={t("বাতিল করুন", "Cancel exam")}
        cancelLabel={t("পরীক্ষায় থাকুন", "Stay")}
      />
    </div>
  );
}
