"use client";

import { useMemo, useState } from "react";
import { CalendarClock, CheckCircle2, ClipboardList, Clock, Lock, MoreHorizontal, Pencil, Play, Plus, Shuffle, Trash2, Users, Wand2 } from "lucide-react";
import { SubjectIcon } from "@/components/brand";
import { MiniStat, PubBadge } from "@/components/admin/ui";
import { Badge, Button, Card, EmptyState, Field, Input, PageHeader, Select, Tabs } from "@/components/ui/primitives";
import { ConfirmDialog, Menu, MenuItem, Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useDate, useN, useT } from "@/lib/i18n";
import type { ModelTest } from "@/lib/types";
import { addDays, cn, isoDate, shuffle, uid } from "@/lib/utils";

export default function ExamsAdmin() {
  const t = useT();
  const n = useN();
  const d = useDate();
  const toast = useToast();
  const subjects = useStore((s) => s.subjects);
  const chapters = useStore((s) => s.chapters);
  const topics = useStore((s) => s.topics);
  const questions = useStore((s) => s.questions);
  const tests = useStore((s) => s.modelTests);
  const { upsert, remove, log } = useStore.getState();
  const [tab, setTab] = useState<"all" | ModelTest["status"]>("all");
  const [edit, setEdit] = useState<ModelTest | null>(null);
  const [err, setErr] = useState("");
  const [del, setDel] = useState<ModelTest | null>(null);
  const [qFilter, setQFilter] = useState("all");
  const [autoN, setAutoN] = useState(10);

  const list = tests.filter((m) => tab === "all" || m.status === tab);
  const pool = useMemo(() => (edit ? questions.filter((q) => q.status === "published" && q.subjectId === edit.subjectId && (edit.chapterIds.length === 0 || edit.chapterIds.includes(q.chapterId)) && (qFilter === "all" || q.difficulty === qFilter)) : []), [edit, questions, qFilter]);

  function setStatus(m: ModelTest, status: ModelTest["status"]) {
    if (status === "published" && m.questionIds.length === 0) return toast(t("প্রশ্ন ছাড়া পরীক্ষা প্রকাশ করা যাবে না", "Can't publish an exam without questions"), { tone: "warning" });
    upsert("modelTests", { ...m, status });
    log(status === "published" ? "পরীক্ষা প্রকাশ" : status === "closed" ? "পরীক্ষা বন্ধ" : status === "scheduled" ? "পরীক্ষা নির্ধারণ" : "পরীক্ষা খসড়া", m.title);
    toast(status === "published" ? t("পরীক্ষা প্রকাশিত — শিক্ষার্থীরা এখন দিতে পারবে", "Exam published — students can take it now") : status === "closed" ? t("পরীক্ষা বন্ধ — উত্তর প্রকাশিত হবে", "Exam closed — answers will be released") : t("অবস্থা পরিবর্তিত", "Status changed"));
  }

  function save() {
    if (!edit) return;
    if (edit.title.trim().length < 4) return setErr(t("শিরোনাম দিন", "Add a title"));
    if (edit.status === "published" && !edit.questionIds.length) return setErr(t("প্রকাশের আগে প্রশ্ন যোগ করুন", "Add questions before publishing"));
    const isNew = !tests.some((m) => m.id === edit.id);
    upsert("modelTests", { ...edit, title: edit.title.trim() });
    log(isNew ? "পরীক্ষা তৈরি" : "পরীক্ষা আপডেট", edit.title);
    toast(isNew ? t("পরীক্ষা তৈরি হয়েছে", "Exam created") : t("পরীক্ষা আপডেট হয়েছে", "Exam updated"));
    setEdit(null);
  }

  return (
    <div>
      <PageHeader title={t("পরীক্ষা ব্যবস্থাপনা", "Exam management")} subtitle={t("মডেল টেস্ট তৈরি, প্রশ্ন নির্ধারণ, সময়সূচি, প্রকাশ ও উত্তর প্রকাশের নিয়ম।", "Create model tests, assign questions, schedule, publish and control answer release.")} actions={<Button icon={<Plus className="size-4" />} onClick={() => { setErr(""); setQFilter("all"); setEdit({ id: uid("mt"), title: "", subjectId: "physics", chapterIds: [], questionIds: [], durationMin: 20, scheduledAt: addDays(isoDate(), 3), status: "draft", answerRelease: "instant", attempts: 0 }); }}>{t("নতুন পরীক্ষা", "New exam")}</Button>} />
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <MiniStat label={t("প্রকাশিত", "Published")} value={n(tests.filter((m) => m.status === "published").length)} tone="success" />
        <MiniStat label={t("নির্ধারিত", "Scheduled")} value={n(tests.filter((m) => m.status === "scheduled").length)} />
        <MiniStat label={t("খসড়া", "Draft")} value={n(tests.filter((m) => m.status === "draft").length)} tone="warning" />
        <MiniStat label={t("মোট অংশগ্রহণ", "Total attempts")} value={n(tests.reduce((a, m) => a + m.attempts, 0))} />
      </div>
      <Tabs value={tab} onChange={setTab} options={[{ value: "all", label: t("সব", "All"), count: tests.length }, { value: "published", label: t("প্রকাশিত", "Published") }, { value: "scheduled", label: t("নির্ধারিত", "Scheduled") }, { value: "draft", label: t("খসড়া", "Draft") }, { value: "closed", label: t("বন্ধ", "Closed") }]} />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {list.map((m) => {
          const s = subjects.find((x) => x.id === m.subjectId);
          return (
            <Card key={m.id} className="p-5">
              <div className="flex items-start gap-3">
                {s && <SubjectIcon icon={s.icon} color={s.color} size={42} />}
                <div className="min-w-0 flex-1">
                  <p className="text-[15.5px] font-semibold text-ink">{m.title}</p>
                  <p className="text-[12.5px] text-muted">{s?.name} · {m.chapterIds.length ? m.chapterIds.map((c) => chapters.find((x) => x.id === c)?.name).join(", ") : t("সব অধ্যায়", "All chapters")}</p>
                </div>
                <Menu trigger={(_, toggle) => <button onClick={toggle} className="rounded-md p-1.5 text-subtle hover:bg-surface-2 hover:text-ink" aria-label={t("অ্যাকশন", "Actions")}><MoreHorizontal className="size-4" /></button>}>
                  {(close) => (
                    <>
                      <MenuItem icon={<Pencil className="size-4" />} onClick={() => { close(); setErr(""); setQFilter("all"); setEdit(m); }}>{t("সম্পাদনা ও প্রশ্ন", "Edit & questions")}</MenuItem>
                      {m.status !== "published" && <MenuItem icon={<Play className="size-4" />} onClick={() => { close(); setStatus(m, "published"); }}>{t("এখনই প্রকাশ", "Publish now")}</MenuItem>}
                      {m.status === "draft" && <MenuItem icon={<CalendarClock className="size-4" />} onClick={() => { close(); setStatus(m, "scheduled"); }}>{t("নির্ধারণ করুন", "Schedule")}</MenuItem>}
                      {m.status === "published" && <MenuItem icon={<Lock className="size-4" />} onClick={() => { close(); setStatus(m, "closed"); }}>{t("বন্ধ করুন", "Close")}</MenuItem>}
                      <MenuItem danger icon={<Trash2 className="size-4" />} onClick={() => { close(); setDel(m); }}>{t("মুছুন", "Delete")}</MenuItem>
                    </>
                  )}
                </Menu>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-muted">
                <span className="flex items-center gap-1.5"><ClipboardList className="size-3.5" />{t(`${n(m.questionIds.length)}টি প্রশ্ন`, `${m.questionIds.length} questions`)}</span>
                <span className="flex items-center gap-1.5"><Clock className="size-3.5" />{t(`${n(m.durationMin)} মিনিট`, `${m.durationMin} min`)}</span>
                <span className="flex items-center gap-1.5"><CalendarClock className="size-3.5" />{d(m.scheduledAt)}</span>
                <span className="flex items-center gap-1.5"><Users className="size-3.5" />{t(`${n(m.attempts)} অংশগ্রহণ`, `${m.attempts} attempts`)}</span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <PubBadge status={m.status} />
                <Badge tone={m.answerRelease === "instant" ? "info" : "violet"}>{m.answerRelease === "instant" ? t("উত্তর: সাথে সাথে", "Answers: instant") : t("উত্তর: বন্ধের পর", "Answers: after close")}</Badge>
                {m.questionIds.length === 0 && <Badge tone="warning">{t("প্রশ্ন নেই", "No questions")}</Badge>}
                <div className="ml-auto flex gap-2">
                  {m.status === "draft" || m.status === "scheduled" ? <Button size="xs" variant="success" onClick={() => setStatus(m, "published")}>{t("প্রকাশ", "Publish")}</Button> : m.status === "published" ? <Button size="xs" variant="outline" onClick={() => setStatus(m, "closed")}>{t("বন্ধ", "Close")}</Button> : <Button size="xs" variant="outline" onClick={() => setStatus(m, "published")}>{t("আবার খুলুন", "Reopen")}</Button>}
                </div>
              </div>
            </Card>
          );
        })}
        {!list.length && <Card className="lg:col-span-2"><EmptyState icon={<ClipboardList className="size-5" />} title={t("এই তালিকায় কোনো পরীক্ষা নেই", "No exams in this list")} /></Card>}
      </div>

      <Modal open={!!edit} onClose={() => setEdit(null)} size="xl" title={edit && tests.some((m) => m.id === edit.id) ? t("পরীক্ষা সম্পাদনা", "Edit exam") : t("নতুন পরীক্ষা", "New exam")} footer={<><Button variant="outline" onClick={() => setEdit(null)}>{t("বাতিল", "Cancel")}</Button><Button onClick={save}>{t("সংরক্ষণ", "Save")}</Button></>}>
        {edit && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
            <div className="space-y-4">
              <Field label={t("শিরোনাম", "Title")} required error={err}><Input value={edit.title} onChange={(e) => { setEdit({ ...edit, title: e.target.value }); setErr(""); }} placeholder={t("যেমন: পদার্থবিজ্ঞান সাপ্তাহিক মডেল টেস্ট — ৪", "e.g. Physics weekly model test — 4")} /></Field>
              <Field label={t("বিষয়", "Subject")}><Select value={edit.subjectId} onChange={(e) => setEdit({ ...edit, subjectId: e.target.value, chapterIds: [], questionIds: [] })}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
              <Field label={t("অধ্যায় (ঐচ্ছিক)", "Chapters (optional)")}>
                <div className="flex flex-wrap gap-1.5">
                  {chapters.filter((c) => c.subjectId === edit.subjectId).map((c) => {
                    const on = edit.chapterIds.includes(c.id);
                    return <button key={c.id} type="button" onClick={() => setEdit({ ...edit, chapterIds: on ? edit.chapterIds.filter((x) => x !== c.id) : [...edit.chapterIds, c.id] })} aria-pressed={on} className={cn("rounded-full border px-2.5 py-1 text-[12px]", on ? "border-primary bg-primary-soft text-primary" : "border-line text-muted hover:text-ink")}>{n(c.order)}. {c.name}</button>;
                  })}
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={t("সময় (মিনিট)", "Duration (min)")}><Input type="number" min={5} value={edit.durationMin} onChange={(e) => setEdit({ ...edit, durationMin: Math.max(5, Number(e.target.value)) })} /></Field>
                <Field label={t("তারিখ", "Date")}><Input type="date" value={edit.scheduledAt} onChange={(e) => setEdit({ ...edit, scheduledAt: e.target.value })} /></Field>
                <Field label={t("উত্তর প্রকাশ", "Answer release")}><Select value={edit.answerRelease} onChange={(e) => setEdit({ ...edit, answerRelease: e.target.value as ModelTest["answerRelease"] })}><option value="instant">{t("জমার পরই", "After submit")}</option><option value="after-close">{t("পরীক্ষা বন্ধের পর", "After close")}</option></Select></Field>
                <Field label={t("অবস্থা", "Status")}><Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as ModelTest["status"] })}><option value="draft">{t("খসড়া", "Draft")}</option><option value="scheduled">{t("নির্ধারিত", "Scheduled")}</option><option value="published">{t("প্রকাশিত", "Published")}</option><option value="closed">{t("বন্ধ", "Closed")}</option></Select></Field>
              </div>
              <div className="rounded-xl bg-surface-2 p-4 text-[13px] text-ink-2">
                <p className="font-semibold text-ink">{t("নির্বাচিত প্রশ্ন", "Selected questions")}: {n(edit.questionIds.length)}</p>
                <p className="mt-1 text-muted">{t(`প্রস্তাবিত সময়: ${n(Math.ceil(edit.questionIds.length * 1.2))} মিনিট (প্রতি প্রশ্নে ~৭২ সেকেন্ড)`, `Suggested duration: ${Math.ceil(edit.questionIds.length * 1.2)} min (~72s per question)`)}</p>
              </div>
            </div>
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <p className="mr-auto text-[13px] font-medium text-ink-2">{t(`প্রশ্ন নির্ধারণ — ${n(pool.length)}টি অনুমোদিত প্রশ্ন`, `Assign questions — ${pool.length} approved`)}</p>
                <Select value={qFilter} onChange={(e) => setQFilter(e.target.value)} className="h-8 w-28 text-[12.5px]" aria-label="Difficulty"><option value="all">{t("সব", "All")}</option><option value="easy">{t("সহজ", "Easy")}</option><option value="medium">{t("মাঝারি", "Medium")}</option><option value="hard">{t("কঠিন", "Hard")}</option></Select>
                <Input type="number" min={1} value={autoN} onChange={(e) => setAutoN(Math.max(1, Number(e.target.value)))} className="h-8 w-16 text-[12.5px]" aria-label={t("সংখ্যা", "Count")} />
                <Button size="xs" variant="soft" icon={<Wand2 className="size-3.5" />} onClick={() => { const ids = shuffle(pool.map((q) => q.id), Date.now() % 997).slice(0, autoN); setEdit({ ...edit, questionIds: ids }); toast(t(`${n(ids.length)}টি প্রশ্ন স্বয়ংক্রিয়ভাবে নির্বাচিত`, `${ids.length} questions auto-picked`), { tone: "info" }); }}>{t("অটো-পিক", "Auto-pick")}</Button>
              </div>
              {pool.length < autoN && <p className="mb-2 flex items-center gap-1.5 text-[12px] text-warning"><Shuffle className="size-3.5" />{t("প্রশ্ন পুল ছোট — রিপিট এড়াতে আরও প্রশ্ন যোগ করুন", "Small pool — add more questions to avoid repeats")}</p>}
              <ul className="max-h-[420px] divide-y divide-line overflow-y-auto rounded-xl border border-line">
                {pool.map((q) => {
                  const on = edit.questionIds.includes(q.id);
                  return (
                    <li key={q.id}>
                      <label className={cn("flex cursor-pointer items-start gap-3 px-3.5 py-2.5", on && "bg-primary-soft/40")}>
                        <input type="checkbox" checked={on} onChange={() => setEdit({ ...edit, questionIds: on ? edit.questionIds.filter((x) => x !== q.id) : [...edit.questionIds, q.id] })} className="mt-1 size-4 accent-[var(--primary)]" />
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-2 text-[13.5px] text-ink">{q.text}</span>
                          <span className="text-[11.5px] text-muted">{topics.find((x) => x.id === q.topicId)?.name} · {q.difficulty === "easy" ? t("সহজ", "Easy") : q.difficulty === "medium" ? t("মাঝারি", "Medium") : t("কঠিন", "Hard")}</span>
                        </span>
                        {on && <CheckCircle2 className="mt-0.5 size-4 text-primary" />}
                      </label>
                    </li>
                  );
                })}
                {!pool.length && <li className="px-4 py-8 text-center text-[13px] text-muted">{t("এই বিষয়ে কোনো প্রকাশিত প্রশ্ন নেই", "No published questions for this subject")}</li>}
              </ul>
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={() => { if (!del) return; remove("modelTests", del.id); log("পরীক্ষা মুছে ফেলা", del.title); toast(t("পরীক্ষা মুছে ফেলা হয়েছে", "Exam deleted"), { tone: "info" }); }} title={t("পরীক্ষাটি মুছবেন?", "Delete this exam?")} body={del && del.attempts > 0 ? t(`${n(del.attempts)} জন শিক্ষার্থী এটি দিয়েছে; তাদের ফলাফল সংরক্ষিত থাকবে।`, `${del.attempts} students took it; their results are kept.`) : del?.title} confirmLabel={t("মুছুন", "Delete")} />
    </div>
  );
}
