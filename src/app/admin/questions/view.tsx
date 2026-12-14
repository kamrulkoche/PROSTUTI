"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Eye, FileQuestion, FileUp, MoreHorizontal, Pencil, Plus, Trash2, XCircle } from "lucide-react";
import { MiniStat, PubBadge, SearchBox, TableWrap, Td, Th, Toolbar } from "@/components/admin/ui";
import { Badge, Button, Card, EmptyState, Field, Input, PageHeader, Select, Textarea } from "@/components/ui/primitives";
import { ConfirmDialog, Menu, MenuItem, Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import type { Difficulty, Question, QuestionKind, QuestionStatus } from "@/lib/types";
import { cn, downloadText, uid } from "@/lib/utils";

const L = ["ক", "খ", "গ", "ঘ"];
const DIFF: Record<Difficulty, [string, string, "success" | "warning" | "danger"]> = { easy: ["সহজ", "Easy", "success"], medium: ["মাঝারি", "Medium", "warning"], hard: ["কঠিন", "Hard", "danger"] };
const CSV_HEADER = "subject_id,chapter_id,topic_id,question,option_a,option_b,option_c,option_d,answer(A-D),explanation,difficulty(easy|medium|hard)";

/** Minimal RFC-4180 CSV parser (quoted fields, escaped quotes). */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}

type ImportRow = { line: number; q?: Question; errors: string[] };

export default function QuestionBank() {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const params = useSearchParams();
  const lang = useStore((s) => s.lang);
  const subjects = useStore((s) => s.subjects);
  const chapters = useStore((s) => s.chapters);
  const topics = useStore((s) => s.topics);
  const questions = useStore((s) => s.questions);
  const modelTests = useStore((s) => s.modelTests);
  const { upsertQuestion, deleteQuestion, importQuestions, setQuestionStatus, log } = useStore.getState();

  const [q, setQ] = useState(params.get("q") ?? "");
  const [subj, setSubj] = useState("all");
  const [chap, setChap] = useState("all");
  const [topic, setTopic] = useState("all");
  const [diff, setDiff] = useState("all");
  const [status, setStatus] = useState(params.get("status") ?? "all");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [edit, setEdit] = useState<Question | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [view, setView] = useState<Question | null>(null);
  const [del, setDel] = useState<string[] | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importRows, setImportRows] = useState<ImportRow[] | null>(null);
  const [fileName, setFileName] = useState("");
  const [page, setPage] = useState(1);
  const fileRef = useRef<HTMLInputElement>(null);
  const PER = 15;

  const list = useMemo(
    () =>
      questions.filter(
        (x) =>
          (subj === "all" || x.subjectId === subj) &&
          (chap === "all" || x.chapterId === chap) &&
          (topic === "all" || x.topicId === topic) &&
          (diff === "all" || x.difficulty === diff) &&
          (status === "all" || x.status === status) &&
          (x.text + x.id + x.options.join(" ")).toLowerCase().includes(q.toLowerCase()),
      ),
    [questions, subj, chap, topic, diff, status, q],
  );
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const shown = list.slice((page - 1) * PER, page * PER);
  const allSel = shown.length > 0 && shown.every((x) => sel.has(x.id));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [subj, chap, topic, diff, status, q]);
  useEffect(() => {
    if (params.get("new") === "1") openNew();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openNew() {
    const sid = subj !== "all" ? subj : "physics";
    const ch = chap !== "all" ? chap : chapters.find((c) => c.subjectId === sid)!.id;
    const tp = topic !== "all" ? topic : topics.find((x) => x.chapterId === ch)?.id ?? "";
    setErrors({});
    setEdit({ id: uid("q"), subjectId: sid, chapterId: ch, topicId: tp, level: "HSC", text: "", options: ["", "", "", ""], answer: 0, explanation: "", difficulty: "medium", kind: "concept", status: "draft", createdAt: new Date().toISOString() });
  }

  function save() {
    if (!edit) return;
    const e: Record<string, string> = {};
    if (edit.text.trim().length < 8) e.text = t("প্রশ্ন লিখুন (কমপক্ষে ৮ অক্ষর)", "Write the question (8+ characters)");
    edit.options.forEach((o, i) => { if (!o.trim()) e[`o${i}`] = t("বিকল্প খালি", "Option empty"); });
    if (new Set(edit.options.map((o) => o.trim())).size < 4 && !e.o0) e.o0 = t("বিকল্পগুলো আলাদা হতে হবে", "Options must be different");
    if (edit.explanation.trim().length < 5) e.explanation = t("ব্যাখ্যা দিন — শিক্ষার্থীরা ফলাফলে এটি দেখবে", "Add an explanation — students see it in results");
    if (!edit.topicId) e.topic = t("টপিক নির্বাচন করুন", "Choose a topic");
    setErrors(e);
    if (Object.keys(e).length) return;
    const isNew = !questions.some((x) => x.id === edit.id);
    upsertQuestion({ ...edit, text: edit.text.trim(), explanation: edit.explanation.trim(), options: edit.options.map((o) => o.trim()) as Question["options"] });
    log(isNew ? "প্রশ্ন যোগ" : "প্রশ্ন আপডেট", `${edit.id} (${subjects.find((s) => s.id === edit.subjectId)?.name})`);
    toast(isNew ? t("প্রশ্ন যোগ হয়েছে", "Question added") : t("প্রশ্ন আপডেট হয়েছে", "Question updated"), { body: edit.status === "published" ? t("শিক্ষার্থীদের পরীক্ষায় এখন ব্যবহারযোগ্য", "Now available in student exams") : t("প্রকাশ না করা পর্যন্ত পরীক্ষায় আসবে না", "Won't appear in exams until published") });
    setEdit(null);
  }

  function bulk(st: QuestionStatus) {
    const ids = [...sel];
    setQuestionStatus(ids, st);
    log(st === "published" ? "প্রশ্ন প্রকাশ (বাল্ক)" : "প্রশ্ন অবস্থা পরিবর্তন", t(`${n(ids.length)}টি প্রশ্ন`, `${ids.length} questions`));
    toast(t(`${n(ids.length)}টি প্রশ্ন আপডেট হয়েছে`, `${ids.length} questions updated`));
    setSel(new Set());
  }

  function handleFile(f: File) {
    setFileName(f.name);
    const reader = new FileReader();
    reader.onload = () => {
      const rows = parseCsv(String(reader.result).replace(/^﻿/, ""));
      const body = rows[0]?.[0]?.toLowerCase().startsWith("subject") ? rows.slice(1) : rows;
      const existing = new Set(questions.map((x) => x.text.trim()));
      const seenTexts = new Set<string>();
      const parsed: ImportRow[] = body.map((r, i) => {
        const errs: string[] = [];
        const [sid, cid, tid, text, a, b, c, d, ans, exp, df] = r.map((x) => (x ?? "").trim());
        if (r.length < 11) errs.push(t("কলাম কম", "Missing columns"));
        if (!subjects.some((s) => s.id === sid)) errs.push(t(`অজানা বিষয় "${sid}"`, `Unknown subject "${sid}"`));
        const ch = chapters.find((x) => x.id === cid);
        if (!ch || ch.subjectId !== sid) errs.push(t(`অধ্যায় "${cid}" মেলেনি`, `Chapter "${cid}" doesn't match`));
        const tp = topics.find((x) => x.id === tid);
        if (!tp || tp.chapterId !== cid) errs.push(t(`টপিক "${tid}" মেলেনি`, `Topic "${tid}" doesn't match`));
        if (!text || text.length < 8) errs.push(t("প্রশ্ন খুব ছোট", "Question too short"));
        if ([a, b, c, d].some((o) => !o)) errs.push(t("৪টি বিকল্প প্রয়োজন", "4 options required"));
        const ai = "ABCD".indexOf((ans || "").toUpperCase());
        if (ai < 0) errs.push(t("উত্তর A–D হতে হবে", "Answer must be A–D"));
        if (!exp) errs.push(t("ব্যাখ্যা নেই", "Explanation missing"));
        if (!["easy", "medium", "hard"].includes(df)) errs.push(t("কাঠিন্য easy/medium/hard", "Difficulty must be easy/medium/hard"));
        if (text && (existing.has(text) || seenTexts.has(text))) errs.push(t("ডুপ্লিকেট প্রশ্ন", "Duplicate question"));
        seenTexts.add(text);
        return {
          line: i + 2,
          errors: errs,
          q: errs.length ? undefined : { id: uid("q"), subjectId: sid, chapterId: cid, topicId: tid, level: "HSC", text, options: [a, b, c, d], answer: ai as 0 | 1 | 2 | 3, explanation: exp, difficulty: df as Difficulty, kind: "concept", status: "review", createdAt: new Date().toISOString() },
        };
      });
      setImportRows(parsed);
    };
    reader.readAsText(f);
  }

  function sampleCsv() {
    const rows = [
      CSV_HEADER,
      `physics,p3,p3-t1,"স্থির অবস্থা থেকে 4 m/s² ত্বরণে 3 s পরে বেগ কত?",4 m/s,7 m/s,12 m/s,16 m/s,C,"v = u + at = 0 + 4 × 3 = 12 m/s",easy`,
      `chemistry,c2,c2-t1,"পরমাণুর নিউক্লিয়াসে কোন কণা থাকে?",ইলেকট্রন ও প্রোটন,প্রোটন ও নিউট্রন,শুধু ইলেকট্রন,নিউট্রন ও ইলেকট্রন,B,"নিউক্লিয়াসে প্রোটন ও নিউট্রন থাকে; ইলেকট্রন কক্ষপথে ঘোরে।",easy`,
      `biology,b1,b1-t1,"কোষের শক্তিঘর কোনটি?",রাইবোসোম,মাইটোকন্ড্রিয়া,গলজি বস্তু,লাইসোসোম,B,"মাইটোকন্ড্রিয়ায় শ্বসনের মাধ্যমে ATP তৈরি হয়।",easy`,
      `physics,p3,p3-t9,"ভুল টপিকসহ একটি নমুনা সারি",a,b,c,d,E,,extreme`,
    ];
    downloadText("prostuti-question-import-sample.csv", rows.join("\n"));
  }

  const valid = importRows?.filter((r) => r.q) ?? [];
  const usedIn = (id: string) => modelTests.filter((m) => m.questionIds.includes(id)).length;

  return (
    <div>
      <PageHeader
        title={t("প্রশ্নব্যাংক", "Question bank")}
        subtitle={t("যাচাইকৃত MCQ — শুধু ‘প্রকাশিত’ প্রশ্ন শিক্ষার্থীদের পরীক্ষায় আসে। পরীক্ষার সময় লাইভ প্রশ্ন তৈরি হয় না।", "Verified MCQs — only ‘published’ questions appear in student exams. No questions are generated live during exams.")}
        actions={<><Button variant="outline" icon={<FileUp className="size-4" />} onClick={() => { setImportRows(null); setFileName(""); setImportOpen(true); }}>{t("CSV ইমপোর্ট", "Import CSV")}</Button><Button icon={<Plus className="size-4" />} onClick={openNew}>{t("প্রশ্ন যোগ করুন", "Add question")}</Button></>}
      />
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <MiniStat label={t("মোট প্রশ্ন", "Total")} value={n(questions.length)} />
        <MiniStat label={t("প্রকাশিত", "Published")} value={n(questions.filter((x) => x.status === "published").length)} tone="success" />
        <MiniStat label={t("রিভিউ বাকি", "In review")} value={n(questions.filter((x) => x.status === "review").length)} tone="warning" />
        <MiniStat label={t("খসড়া", "Draft")} value={n(questions.filter((x) => x.status === "draft").length)} />
      </div>

      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder={t("প্রশ্ন বা ID খুঁজুন", "Search question or ID")} className="md:w-64" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:flex md:flex-wrap">
            <Select value={subj} onChange={(e) => { setSubj(e.target.value); setChap("all"); setTopic("all"); }} className="h-10 md:w-36" aria-label="Subject"><option value="all">{t("সব বিষয়", "All subjects")}</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
            <Select value={chap} onChange={(e) => { setChap(e.target.value); setTopic("all"); }} className="h-10 md:w-44" aria-label="Chapter" disabled={subj === "all"}><option value="all">{t("সব অধ্যায়", "All chapters")}</option>{chapters.filter((c) => c.subjectId === subj).map((c) => <option key={c.id} value={c.id}>{c.order}. {c.name}</option>)}</Select>
            <Select value={topic} onChange={(e) => setTopic(e.target.value)} className="h-10 md:w-40" aria-label="Topic" disabled={chap === "all"}><option value="all">{t("সব টপিক", "All topics")}</option>{topics.filter((x) => x.chapterId === chap).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>
            <Select value={diff} onChange={(e) => setDiff(e.target.value)} className="h-10 md:w-32" aria-label="Difficulty"><option value="all">{t("সব কাঠিন্য", "Any difficulty")}</option>{(Object.keys(DIFF) as Difficulty[]).map((d) => <option key={d} value={d}>{t(DIFF[d][0], DIFF[d][1])}</option>)}</Select>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 md:w-32" aria-label="Status"><option value="all">{t("সব অবস্থা", "All statuses")}</option><option value="published">{t("প্রকাশিত", "Published")}</option><option value="review">{t("রিভিউ", "Review")}</option><option value="draft">{t("খসড়া", "Draft")}</option></Select>
          </div>
        </Toolbar>
        {sel.size > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-line bg-primary-soft/50 px-4 py-2.5">
            <span className="text-[13px] font-medium text-primary">{t(`${n(sel.size)}টি নির্বাচিত`, `${sel.size} selected`)}</span>
            <Button size="xs" variant="success" icon={<CheckCircle2 className="size-3.5" />} onClick={() => bulk("published")}>{t("প্রকাশ", "Publish")}</Button>
            <Button size="xs" variant="outline" onClick={() => bulk("review")}>{t("রিভিউতে পাঠান", "Send to review")}</Button>
            <Button size="xs" variant="outline" onClick={() => bulk("draft")}>{t("খসড়া", "Draft")}</Button>
            <Button size="xs" variant="danger" icon={<Trash2 className="size-3.5" />} onClick={() => setDel([...sel])}>{t("মুছুন", "Delete")}</Button>
            <button className="ml-auto text-[12.5px] text-muted hover:text-ink" onClick={() => setSel(new Set())}>{t("বাতিল", "Clear")}</button>
          </div>
        )}
        {list.length === 0 ? <EmptyState icon={<FileQuestion className="size-5" />} title={t("কোনো প্রশ্ন পাওয়া যায়নি", "No questions found")} action={<Button onClick={openNew}>{t("প্রশ্ন যোগ করুন", "Add question")}</Button>} /> : (
          <>
            <TableWrap>
              <thead>
                <tr>
                  <Th className="w-10"><input type="checkbox" checked={allSel} onChange={() => setSel((s) => { const x = new Set(s); shown.forEach((y) => (allSel ? x.delete(y.id) : x.add(y.id))); return x; })} className="size-4 accent-[var(--primary)]" aria-label={t("সব নির্বাচন", "Select all")} /></Th>
                  <Th>{t("প্রশ্ন", "Question")}</Th><Th>{t("বিষয় · টপিক", "Subject · Topic")}</Th><Th>{t("কাঠিন্য", "Difficulty")}</Th><Th>{t("উত্তর", "Answer")}</Th><Th>{t("অবস্থা", "Status")}</Th><Th />
                </tr>
              </thead>
              <tbody>
                {shown.map((x) => {
                  const s = subjects.find((y) => y.id === x.subjectId);
                  const tp = topics.find((y) => y.id === x.topicId);
                  return (
                    <tr key={x.id} className={cn("hover:bg-surface-2/50", sel.has(x.id) && "bg-primary-soft/30")}>
                      <Td><input type="checkbox" checked={sel.has(x.id)} onChange={() => setSel((p) => { const y = new Set(p); if (y.has(x.id)) y.delete(x.id); else y.add(x.id); return y; })} className="size-4 accent-[var(--primary)]" aria-label={x.id} /></Td>
                      <Td className="max-w-[380px]"><button onClick={() => setView(x)} className="line-clamp-2 text-left font-medium text-ink hover:text-primary">{x.text}</button><p className="text-[11.5px] text-subtle">{x.id}{usedIn(x.id) > 0 && ` · ${t(`${n(usedIn(x.id))}টি মডেল টেস্টে`, `in ${usedIn(x.id)} model test(s)`)}`}</p></Td>
                      <Td><p className="whitespace-nowrap font-medium" style={{ color: s?.color }}>{s?.name}</p><p className="max-w-[180px] truncate text-[12px] text-muted">{tp?.name}</p></Td>
                      <Td><Badge tone={DIFF[x.difficulty][2]}>{t(DIFF[x.difficulty][0], DIFF[x.difficulty][1])}</Badge></Td>
                      <Td className="max-w-[140px]"><span className="flex items-center gap-1.5"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-[10.5px] font-bold text-white">{lang === "bn" ? L[x.answer] : "ABCD"[x.answer]}</span><span className="truncate">{x.options[x.answer]}</span></span></Td>
                      <Td><PubBadge status={x.status} /></Td>
                      <Td className="text-right">
                        <Menu trigger={(_, toggle) => <button onClick={toggle} className="rounded-md p-1.5 text-subtle hover:bg-surface-2 hover:text-ink" aria-label={t("অ্যাকশন", "Actions")}><MoreHorizontal className="size-4" /></button>}>
                          {(close) => (
                            <>
                              <MenuItem icon={<Eye className="size-4" />} onClick={() => { close(); setView(x); }}>{t("প্রিভিউ", "Preview")}</MenuItem>
                              <MenuItem icon={<Pencil className="size-4" />} onClick={() => { close(); setErrors({}); setEdit(x); }}>{t("সম্পাদনা", "Edit")}</MenuItem>
                              {x.status !== "published" && <MenuItem icon={<CheckCircle2 className="size-4" />} onClick={() => { close(); setQuestionStatus([x.id], "published"); log("প্রশ্ন প্রকাশ", x.id); toast(t("প্রশ্ন প্রকাশিত হয়েছে", "Question published")); }}>{t("প্রকাশ করুন", "Publish")}</MenuItem>}
                              {x.status === "published" && <MenuItem icon={<XCircle className="size-4" />} onClick={() => { close(); setQuestionStatus([x.id], "draft"); log("প্রশ্ন অপ্রকাশ", x.id); toast(t("অপ্রকাশিত করা হয়েছে", "Unpublished"), { tone: "info" }); }}>{t("অপ্রকাশিত করুন", "Unpublish")}</MenuItem>}
                              <MenuItem danger icon={<Trash2 className="size-4" />} onClick={() => { close(); setDel([x.id]); }}>{t("মুছুন", "Delete")}</MenuItem>
                            </>
                          )}
                        </Menu>
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </TableWrap>
            <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-muted">
              <span>{t(`${n(list.length)}টির মধ্যে ${n((page - 1) * PER + 1)}–${n(Math.min(page * PER, list.length))}`, `${(page - 1) * PER + 1}–${Math.min(page * PER, list.length)} of ${list.length}`)}</span>
              <div className="flex items-center gap-1">
                <Button size="xs" variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>{t("আগের", "Prev")}</Button>
                <span className="px-2 tabular-nums">{n(page)}/{n(pages)}</span>
                <Button size="xs" variant="outline" disabled={page === pages} onClick={() => setPage(page + 1)}>{t("পরের", "Next")}</Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Add / edit */}
      <Modal open={!!edit} onClose={() => setEdit(null)} size="lg" title={edit && questions.some((x) => x.id === edit.id) ? t("প্রশ্ন সম্পাদনা", "Edit question") : t("নতুন প্রশ্ন", "New question")} footer={<><Button variant="outline" onClick={() => setEdit(null)}>{t("বাতিল", "Cancel")}</Button><Button onClick={save}>{t("সংরক্ষণ", "Save")}</Button></>}>
        {edit && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={t("বিষয়", "Subject")}><Select value={edit.subjectId} onChange={(e) => { const ch = chapters.find((c) => c.subjectId === e.target.value)!; setEdit({ ...edit, subjectId: e.target.value, chapterId: ch.id, topicId: topics.find((x) => x.chapterId === ch.id)?.id ?? "" }); }}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
              <Field label={t("অধ্যায়", "Chapter")}><Select value={edit.chapterId} onChange={(e) => setEdit({ ...edit, chapterId: e.target.value, topicId: topics.find((x) => x.chapterId === e.target.value)?.id ?? "" })}>{chapters.filter((c) => c.subjectId === edit.subjectId).map((c) => <option key={c.id} value={c.id}>{c.order}. {c.name}</option>)}</Select></Field>
              <Field label={t("টপিক", "Topic")} error={errors.topic}><Select value={edit.topicId} onChange={(e) => setEdit({ ...edit, topicId: e.target.value })}>{topics.filter((x) => x.chapterId === edit.chapterId).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select></Field>
            </div>
            <Field label={t("প্রশ্ন", "Question")} required error={errors.text}><Textarea rows={3} value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} /></Field>
            <div>
              <p className="mb-1.5 text-[13px] font-medium text-ink-2">{t("বিকল্প ও সঠিক উত্তর", "Options & correct answer")} <span className="text-danger">*</span></p>
              <div className="grid gap-2 sm:grid-cols-2">
                {edit.options.map((o, i) => (
                  <div key={i} className={cn("flex items-center gap-2 rounded-xl border p-1.5 pl-2.5", edit.answer === i ? "border-success bg-success-soft/50" : "border-line", errors[`o${i}`] && "border-danger")}>
                    <input type="radio" name="answer" checked={edit.answer === i} onChange={() => setEdit({ ...edit, answer: i as 0 | 1 | 2 | 3 })} className="size-4 accent-[var(--success)]" aria-label={t(`সঠিক উত্তর ${L[i]}`, `Correct answer ${"ABCD"[i]}`)} />
                    <span className="w-4 text-[13px] font-semibold text-muted">{lang === "bn" ? L[i] : "ABCD"[i]}</span>
                    <Input value={o} onChange={(e) => { const opts = [...edit.options] as Question["options"]; opts[i] = e.target.value; setEdit({ ...edit, options: opts }); }} className="h-9 flex-1 border-0 bg-transparent shadow-none focus:ring-0" placeholder={t(`বিকল্প ${L[i]}`, `Option ${"ABCD"[i]}`)} />
                  </div>
                ))}
              </div>
              {(errors.o0 || errors.o1 || errors.o2 || errors.o3) && <p className="mt-1.5 text-[12px] text-danger">{errors.o0 || errors.o1 || errors.o2 || errors.o3}</p>}
              <p className="mt-1.5 text-[11.5px] text-subtle">{t("রেডিও বাটনে সঠিক উত্তর চিহ্নিত করুন।", "Mark the correct answer with the radio button.")}</p>
            </div>
            <Field label={t("ব্যাখ্যা", "Explanation")} required error={errors.explanation}><Textarea rows={3} value={edit.explanation} onChange={(e) => setEdit({ ...edit, explanation: e.target.value })} /></Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={t("কাঠিন্য", "Difficulty")}><Select value={edit.difficulty} onChange={(e) => setEdit({ ...edit, difficulty: e.target.value as Difficulty })}>{(Object.keys(DIFF) as Difficulty[]).map((d) => <option key={d} value={d}>{t(DIFF[d][0], DIFF[d][1])}</option>)}</Select></Field>
              <Field label={t("প্রশ্নের ধরন", "Question type")} hint={t("ভুলের ধরন শনাক্তে ব্যবহৃত", "Used to classify mistakes")}><Select value={edit.kind} onChange={(e) => setEdit({ ...edit, kind: e.target.value as QuestionKind })}><option value="concept">{t("ধারণাগত", "Conceptual")}</option><option value="calc">{t("গাণিতিক", "Calculation")}</option><option value="fact">{t("তথ্যভিত্তিক", "Factual")}</option></Select></Field>
              <Field label={t("অবস্থা", "Status")}><Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as QuestionStatus })}><option value="draft">{t("খসড়া", "Draft")}</option><option value="review">{t("রিভিউ", "Review")}</option><option value="published">{t("প্রকাশিত", "Published")}</option></Select></Field>
            </div>
          </div>
        )}
      </Modal>

      {/* Preview */}
      <Modal open={!!view} onClose={() => setView(null)} title={t("প্রশ্ন প্রিভিউ", "Question preview")} footer={view && <><Button variant="outline" onClick={() => setView(null)}>{t("বন্ধ", "Close")}</Button><Button icon={<Pencil className="size-4" />} onClick={() => { setErrors({}); setEdit(view); setView(null); }}>{t("সম্পাদনা", "Edit")}</Button></>}>
        {view && (
          <div>
            <div className="flex flex-wrap gap-1.5"><PubBadge status={view.status} /><Badge tone={DIFF[view.difficulty][2]}>{t(DIFF[view.difficulty][0], DIFF[view.difficulty][1])}</Badge><Badge>{view.id}</Badge></div>
            <p className="mt-3 text-[16px] font-medium leading-relaxed text-ink">{view.text}</p>
            <div className="mt-3 grid gap-2">
              {view.options.map((o, i) => (
                <div key={i} className={cn("flex items-center gap-2.5 rounded-lg border px-3 py-2 text-[14px]", i === view.answer ? "border-success/40 bg-success-soft" : "border-line")}>
                  <span className={cn("flex size-6 items-center justify-center rounded-full text-[11.5px] font-semibold", i === view.answer ? "bg-success text-white" : "bg-surface-2 text-muted")}>{lang === "bn" ? L[i] : "ABCD"[i]}</span>{o}
                </div>
              ))}
            </div>
            <p className="mt-3 rounded-lg bg-surface-2 px-3.5 py-2.5 text-[13.5px] text-ink-2"><b className="text-ink">{t("ব্যাখ্যা: ", "Explanation: ")}</b>{view.explanation}</p>
          </div>
        )}
      </Modal>

      {/* CSV import */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        size="lg"
        title={t("CSV থেকে প্রশ্ন ইমপোর্ট", "Import questions from CSV")}
        footer={<><Button variant="outline" onClick={() => setImportOpen(false)}>{t("বাতিল", "Cancel")}</Button><Button disabled={!valid.length} onClick={() => { importQuestions(valid.map((r) => r.q!)); log("CSV ইমপোর্ট", t(`${n(valid.length)}টি প্রশ্ন`, `${valid.length} questions`)); toast(t(`${n(valid.length)}টি প্রশ্ন ইমপোর্ট হয়েছে`, `${valid.length} questions imported`), { body: t("প্রকাশের আগে রিভিউ তালিকায় যাচাই করুন।", "Verify them in the review list before publishing.") }); setImportOpen(false); setStatus("review"); }}>{t(`${n(valid.length)}টি বৈধ প্রশ্ন ইমপোর্ট`, `Import ${valid.length} valid`)}</Button></>}
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl bg-surface-2 p-4 text-[13px] text-ink-2 sm:flex-row sm:items-center">
            <p className="flex-1">{t("কলাম ক্রম: ", "Column order: ")}<code className="break-all text-[12px] text-muted">{CSV_HEADER}</code></p>
            <Button size="sm" variant="outline" icon={<Download className="size-4" />} onClick={sampleCsv}>{t("নমুনা CSV", "Sample CSV")}</Button>
          </div>
          <button onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line-strong px-6 py-8 text-center hover:border-primary hover:bg-primary-soft/30" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}>
            <FileUp className="size-7 text-muted" />
            <span className="text-[14px] font-medium text-ink">{fileName || t("CSV ফাইল বেছে নিন বা এখানে টেনে আনুন", "Choose a CSV file or drop it here")}</span>
            <span className="text-[12px] text-muted">{t("UTF-8, বাংলা সাপোর্টেড · ইমপোর্ট করা প্রশ্ন ‘রিভিউ’ অবস্থায় যাবে", "UTF-8, Bangla supported · imported questions go to ‘review’")}</span>
          </button>
          <input ref={fileRef} type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }} />
          {importRows && (
            <div>
              <div className="mb-2 flex gap-2 text-[13px]"><Badge tone="success">{t(`${n(valid.length)} বৈধ`, `${valid.length} valid`)}</Badge>{importRows.length - valid.length > 0 && <Badge tone="danger">{t(`${n(importRows.length - valid.length)} ত্রুটিপূর্ণ`, `${importRows.length - valid.length} with errors`)}</Badge>}</div>
              <ul className="max-h-60 divide-y divide-line overflow-y-auto rounded-xl border border-line">
                {importRows.map((r) => (
                  <li key={r.line} className="flex items-start gap-2.5 px-3.5 py-2.5 text-[13px]">
                    {r.q ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-danger" />}
                    <div className="min-w-0 flex-1">
                      <p className="text-muted">{t(`সারি ${n(r.line)}`, `Row ${r.line}`)}{r.q && <span className="text-ink-2"> · {r.q.text}</span>}</p>
                      {r.errors.length > 0 && <p className="text-danger">{r.errors.join(" · ")}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        onConfirm={() => { if (!del) return; del.forEach((id) => deleteQuestion(id)); log("প্রশ্ন মুছে ফেলা", t(`${n(del.length)}টি`, `${del.length}`)); toast(t(`${n(del.length)}টি প্রশ্ন মুছে ফেলা হয়েছে`, `${del.length} question(s) deleted`), { tone: "info" }); setSel(new Set()); }}
        title={t(`${n(del?.length ?? 0)}টি প্রশ্ন মুছবেন?`, `Delete ${del?.length ?? 0} question(s)?`)}
        body={del && del.some((id) => usedIn(id) > 0) ? t("সতর্কতা: কিছু প্রশ্ন মডেল টেস্টে ব্যবহৃত হচ্ছে। পুরনো ফলাফল প্রভাবিত হবে না, তবে টেস্ট থেকে সরে যাবে।", "Warning: some are used in model tests. Past results stay, but they'll be removed from those tests.") : t("এই কাজটি ফিরিয়ে আনা যাবে না।", "This can't be undone.")}
        confirmLabel={t("মুছুন", "Delete")}
      />
    </div>
  );
}
