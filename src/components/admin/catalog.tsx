"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, Eye, EyeOff, Hash, Layers, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { SubjectIcon } from "@/components/brand";
import { PubBadge, SearchBox, TableWrap, Td, Th, Toolbar } from "@/components/admin/ui";
import { Badge, Button, Card, EmptyState, Field, Input, PageHeader, Select, Textarea } from "@/components/ui/primitives";
import { ConfirmDialog, Menu, MenuItem, Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import type { Chapter, PublishStatus, Subject, Topic } from "@/lib/types";
import { cn, uid } from "@/lib/utils";

const LOW_POOL = 3;
const ICONS = ["atom", "flask", "sigma", "leaf", "book", "languages"];
const COLORS = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)", "var(--c6)"];

function RowMenu({ status, onEdit, onToggle, onDelete }: { status: PublishStatus; onEdit: () => void; onToggle: () => void; onDelete: () => void }) {
  const t = useT();
  return (
    <Menu trigger={(_, toggle) => <button onClick={(e) => { e.stopPropagation(); toggle(); }} className="rounded-md p-1.5 text-subtle hover:bg-surface-2 hover:text-ink" aria-label={t("অ্যাকশন", "Actions")}><MoreHorizontal className="size-4" /></button>}>
      {(close) => (
        <>
          <MenuItem icon={<Pencil className="size-4" />} onClick={() => { close(); onEdit(); }}>{t("সম্পাদনা", "Edit")}</MenuItem>
          <MenuItem icon={status === "published" ? <EyeOff className="size-4" /> : <Eye className="size-4" />} onClick={() => { close(); onToggle(); }}>{status === "published" ? t("অপ্রকাশিত করুন", "Unpublish") : t("প্রকাশ করুন", "Publish")}</MenuItem>
          <MenuItem danger icon={<Trash2 className="size-4" />} onClick={() => { close(); onDelete(); }}>{t("মুছুন", "Delete")}</MenuItem>
        </>
      )}
    </Menu>
  );
}

/* ───────────────────────── Subjects ───────────────────────── */
export function SubjectsAdmin() {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const subjects = useStore((s) => s.subjects);
  const chapters = useStore((s) => s.chapters);
  const topics = useStore((s) => s.topics);
  const lessons = useStore((s) => s.lessons);
  const questions = useStore((s) => s.questions);
  const { upsert, remove, log } = useStore.getState();
  const [edit, setEdit] = useState<Subject | null>(null);
  const [del, setDel] = useState<Subject | null>(null);
  const [err, setErr] = useState("");

  function save() {
    if (!edit) return;
    if (edit.name.trim().length < 2 || edit.nameEn.trim().length < 2) return setErr(t("বাংলা ও ইংরেজি নাম দিন", "Enter Bangla and English names"));
    const isNew = !subjects.some((s) => s.id === edit.id);
    upsert("subjects", { ...edit, name: edit.name.trim(), nameEn: edit.nameEn.trim() });
    log(isNew ? "বিষয় যোগ" : "বিষয় আপডেট", edit.name);
    toast(isNew ? t("বিষয় যোগ হয়েছে", "Subject added") : t("বিষয় আপডেট হয়েছে", "Subject updated"));
    setEdit(null);
  }

  return (
    <div>
      <PageHeader title={t("বিষয়", "Subjects")} subtitle={t("সিলেবাসের শীর্ষ স্তর। অপ্রকাশিত বিষয় শিক্ষার্থীরা দেখতে পায় না।", "The top level of the syllabus. Unpublished subjects are hidden from students.")} actions={<Button icon={<Plus className="size-4" />} onClick={() => { setErr(""); setEdit({ id: uid("sub"), name: "", nameEn: "", paper: "১ম পত্র", icon: "book", color: "var(--c1)", level: "HSC", status: "draft" }); }}>{t("নতুন বিষয়", "New subject")}</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {subjects.map((s) => {
          const ch = chapters.filter((c) => c.subjectId === s.id).length;
          const tp = topics.filter((x) => x.subjectId === s.id).length;
          const ls = lessons.filter((l) => l.subjectId === s.id).length;
          const qs = questions.filter((q) => q.subjectId === s.id && q.status === "published").length;
          return (
            <Card key={s.id} className="p-5">
              <div className="flex items-start gap-3">
                <SubjectIcon icon={s.icon} color={s.color} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] font-semibold text-ink">{s.name}</p>
                  <p className="text-[12.5px] text-muted">{s.nameEn} · {s.paper} · {s.level}</p>
                </div>
                <RowMenu status={s.status} onEdit={() => { setErr(""); setEdit(s); }} onToggle={() => { upsert("subjects", { ...s, status: s.status === "published" ? "draft" : "published" }); log(s.status === "published" ? "বিষয় অপ্রকাশ" : "বিষয় প্রকাশ", s.name); toast(t("অবস্থা পরিবর্তিত", "Status changed"), { tone: "info" }); }} onDelete={() => setDel(s)} />
              </div>
              <div className="mt-4 grid grid-cols-4 gap-1 rounded-xl bg-surface-2 py-2 text-center">
                {[[ch, t("অধ্যায়", "Chap.")], [tp, t("টপিক", "Topics")], [ls, t("কনটেন্ট", "Content")], [qs, "MCQ"]].map(([v, l]) => (
                  <div key={l as string}><p className="text-[15px] font-bold text-ink">{n(v as number)}</p><p className="text-[11px] text-muted">{l}</p></div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <PubBadge status={s.status} />
                {qs < 15 && <span className="flex items-center gap-1 text-[12px] text-warning"><AlertTriangle className="size-3.5" /> {t("প্রশ্ন পুল কম", "Low question pool")}</span>}
                <Link href={`/admin/chapters?subject=${s.id}`} className="text-[12.5px] font-medium text-primary hover:underline">{t("অধ্যায় →", "Chapters →")}</Link>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit && subjects.some((s) => s.id === edit.id) ? t("বিষয় সম্পাদনা", "Edit subject") : t("নতুন বিষয়", "New subject")} footer={<><Button variant="outline" onClick={() => setEdit(null)}>{t("বাতিল", "Cancel")}</Button><Button onClick={save}>{t("সংরক্ষণ", "Save")}</Button></>}>
        {edit && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("নাম (বাংলা)", "Name (Bangla)")} required error={err}><Input value={edit.name} onChange={(e) => { setEdit({ ...edit, name: e.target.value }); setErr(""); }} /></Field>
            <Field label={t("নাম (ইংরেজি)", "Name (English)")} required><Input value={edit.nameEn} onChange={(e) => { setEdit({ ...edit, nameEn: e.target.value }); setErr(""); }} /></Field>
            <Field label={t("পত্র", "Paper")}><Input value={edit.paper ?? ""} onChange={(e) => setEdit({ ...edit, paper: e.target.value })} /></Field>
            <Field label={t("স্তর", "Level")}><Select value={edit.level} onChange={(e) => setEdit({ ...edit, level: e.target.value })}>{["HSC", "SSC", "ভর্তি"].map((x) => <option key={x}>{x}</option>)}</Select></Field>
            <Field label={t("আইকন", "Icon")}>
              <div className="flex flex-wrap gap-2">{ICONS.map((i) => <button key={i} type="button" onClick={() => setEdit({ ...edit, icon: i })} aria-pressed={edit.icon === i} className={cn("rounded-xl p-0.5", edit.icon === i && "ring-2 ring-primary")}><SubjectIcon icon={i} color={edit.color} size={34} /></button>)}</div>
            </Field>
            <Field label={t("রং", "Colour")}>
              <div className="flex flex-wrap gap-2">{COLORS.map((c) => <button key={c} type="button" onClick={() => setEdit({ ...edit, color: c })} aria-label={c} aria-pressed={edit.color === c} className={cn("size-8 rounded-full ring-offset-2 ring-offset-surface", edit.color === c && "ring-2 ring-ink")} style={{ background: c }} />)}</div>
            </Field>
            <Field label={t("অবস্থা", "Status")}><Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as PublishStatus })}><option value="draft">{t("খসড়া", "Draft")}</option><option value="published">{t("প্রকাশিত", "Published")}</option></Select></Field>
          </div>
        )}
      </Modal>
      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        onConfirm={() => {
          if (!del) return;
          if (chapters.some((c) => c.subjectId === del.id)) return toast(t("আগে এই বিষয়ের অধ্যায়গুলো সরান", "Remove this subject's chapters first"), { tone: "warning" });
          remove("subjects", del.id);
          log("বিষয় মুছে ফেলা", del.name);
          toast(t("বিষয় মুছে ফেলা হয়েছে", "Subject deleted"), { tone: "info" });
        }}
        title={t("বিষয়টি মুছবেন?", "Delete this subject?")}
        body={t("যে বিষয়ে অধ্যায় আছে তা মোছা যাবে না — আগে অধ্যায় সরান বা অপ্রকাশিত করুন।", "Subjects that still have chapters can't be deleted — remove or unpublish chapters first.")}
        confirmLabel={t("মুছুন", "Delete")}
      />
    </div>
  );
}

/* ───────────────────────── Chapters ───────────────────────── */
export function ChaptersAdmin({ initialSubject }: { initialSubject?: string }) {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const subjects = useStore((s) => s.subjects);
  const chapters = useStore((s) => s.chapters);
  const topics = useStore((s) => s.topics);
  const lessons = useStore((s) => s.lessons);
  const questions = useStore((s) => s.questions);
  const { upsert, remove, log } = useStore.getState();
  const [subj, setSubj] = useState(initialSubject ?? "all");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Chapter | null>(null);
  const [del, setDel] = useState<Chapter | null>(null);
  const [err, setErr] = useState("");
  const list = useMemo(() => chapters.filter((c) => (subj === "all" || c.subjectId === subj) && c.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.subjectId.localeCompare(b.subjectId) || a.order - b.order), [chapters, subj, q]);

  function save() {
    if (!edit) return;
    if (edit.name.trim().length < 2) return setErr(t("অধ্যায়ের নাম দিন", "Enter a chapter name"));
    const isNew = !chapters.some((c) => c.id === edit.id);
    upsert("chapters", { ...edit, name: edit.name.trim() });
    log(isNew ? "অধ্যায় যোগ" : "অধ্যায় আপডেট", edit.name);
    toast(isNew ? t("অধ্যায় যোগ হয়েছে", "Chapter added") : t("অধ্যায় আপডেট হয়েছে", "Chapter updated"));
    setEdit(null);
  }

  return (
    <div>
      <PageHeader title={t("অধ্যায়", "Chapters")} subtitle={t("প্রতিটি বিষয়ের অধ্যায়, ক্রম ও প্রকাশের অবস্থা।", "Chapters per subject, their order and publish status.")} actions={<Button icon={<Plus className="size-4" />} onClick={() => { const sid = subj === "all" ? subjects[0].id : subj; setErr(""); setEdit({ id: uid("ch"), subjectId: sid, order: chapters.filter((c) => c.subjectId === sid).length + 1, name: "", summary: "", status: "draft" }); }}>{t("নতুন অধ্যায়", "New chapter")}</Button>} />
      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder={t("অধ্যায় খুঁজুন", "Search chapters")} className="md:w-72" />
          <Select value={subj} onChange={(e) => setSubj(e.target.value)} className="h-10 md:w-48" aria-label="Subject"><option value="all">{t("সব বিষয়", "All subjects")}</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
          <p className="text-[12.5px] text-muted md:ml-auto">{t(`${n(list.length)}টি অধ্যায়`, `${list.length} chapters`)}</p>
        </Toolbar>
        {list.length === 0 ? <EmptyState icon={<Layers className="size-5" />} title={t("কোনো অধ্যায় নেই", "No chapters")} /> : (
          <TableWrap>
            <thead><tr><Th>#</Th><Th>{t("অধ্যায়", "Chapter")}</Th><Th>{t("বিষয়", "Subject")}</Th><Th className="text-right">{t("টপিক", "Topics")}</Th><Th className="text-right">{t("কনটেন্ট", "Content")}</Th><Th className="text-right">MCQ</Th><Th>{t("অবস্থা", "Status")}</Th><Th /></tr></thead>
            <tbody>
              {list.map((c) => {
                const s = subjects.find((x) => x.id === c.subjectId);
                const qc = questions.filter((x) => x.chapterId === c.id && x.status === "published").length;
                return (
                  <tr key={c.id} className="hover:bg-surface-2/50">
                    <Td className="w-12 font-semibold tabular-nums text-ink">{n(c.order)}</Td>
                    <Td><p className="font-medium text-ink">{c.name}</p><p className="max-w-md truncate text-[12px] text-muted">{c.summary}</p></Td>
                    <Td><span style={{ color: s?.color }} className="whitespace-nowrap font-medium">{s?.name}</span></Td>
                    <Td className="text-right tabular-nums"><Link href={`/admin/topics?chapter=${c.id}`} className="hover:text-primary">{n(topics.filter((x) => x.chapterId === c.id).length)}</Link></Td>
                    <Td className="text-right tabular-nums">{n(lessons.filter((l) => l.chapterId === c.id).length)}</Td>
                    <Td className="text-right tabular-nums"><span className={cn(qc < LOW_POOL && "font-semibold text-warning")}>{n(qc)}</span></Td>
                    <Td><PubBadge status={c.status} /></Td>
                    <Td className="text-right"><RowMenu status={c.status} onEdit={() => { setErr(""); setEdit(c); }} onToggle={() => { upsert("chapters", { ...c, status: c.status === "published" ? "draft" : "published" }); log(c.status === "published" ? "অধ্যায় অপ্রকাশ" : "অধ্যায় প্রকাশ", c.name); toast(t("অবস্থা পরিবর্তিত", "Status changed"), { tone: "info" }); }} onDelete={() => setDel(c)} /></Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit && chapters.some((c) => c.id === edit.id) ? t("অধ্যায় সম্পাদনা", "Edit chapter") : t("নতুন অধ্যায়", "New chapter")} footer={<><Button variant="outline" onClick={() => setEdit(null)}>{t("বাতিল", "Cancel")}</Button><Button onClick={save}>{t("সংরক্ষণ", "Save")}</Button></>}>
        {edit && (
          <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
            <Field label={t("বিষয়", "Subject")}><Select value={edit.subjectId} onChange={(e) => setEdit({ ...edit, subjectId: e.target.value })}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
            <Field label={t("ক্রম", "Order")}><Input type="number" min={1} value={edit.order} onChange={(e) => setEdit({ ...edit, order: Math.max(1, Number(e.target.value)) })} /></Field>
            <Field label={t("অধ্যায়ের নাম", "Chapter name")} required error={err} className="sm:col-span-2"><Input value={edit.name} onChange={(e) => { setEdit({ ...edit, name: e.target.value }); setErr(""); }} /></Field>
            <Field label={t("সংক্ষিপ্ত বিবরণ", "Summary")} className="sm:col-span-2"><Textarea rows={3} value={edit.summary} onChange={(e) => setEdit({ ...edit, summary: e.target.value })} /></Field>
            <Field label={t("অবস্থা", "Status")}><Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as PublishStatus })}><option value="draft">{t("খসড়া", "Draft")}</option><option value="published">{t("প্রকাশিত", "Published")}</option></Select></Field>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={() => { if (!del) return; if (topics.some((x) => x.chapterId === del.id)) return toast(t("আগে এই অধ্যায়ের টপিকগুলো সরান", "Remove this chapter's topics first"), { tone: "warning" }); remove("chapters", del.id); log("অধ্যায় মুছে ফেলা", del.name); toast(t("অধ্যায় মুছে ফেলা হয়েছে", "Chapter deleted"), { tone: "info" }); }} title={t("অধ্যায়টি মুছবেন?", "Delete this chapter?")} body={t("টপিক থাকা অধ্যায় মোছা যাবে না।", "Chapters with topics can't be deleted.")} confirmLabel={t("মুছুন", "Delete")} />
    </div>
  );
}

/* ───────────────────────── Topics ───────────────────────── */
export function TopicsAdmin({ initialChapter }: { initialChapter?: string }) {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const subjects = useStore((s) => s.subjects);
  const chapters = useStore((s) => s.chapters);
  const topics = useStore((s) => s.topics);
  const lessons = useStore((s) => s.lessons);
  const questions = useStore((s) => s.questions);
  const { upsert, remove, log } = useStore.getState();
  const initCh = chapters.find((c) => c.id === initialChapter);
  const [subj, setSubj] = useState(initCh?.subjectId ?? "all");
  const [chap, setChap] = useState(initCh?.id ?? "all");
  const [lowOnly, setLowOnly] = useState(false);
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Topic | null>(null);
  const [del, setDel] = useState<Topic | null>(null);
  const [err, setErr] = useState("");
  const qCount = (id: string) => questions.filter((x) => x.topicId === id && x.status === "published").length;
  const list = topics.filter((x) => (subj === "all" || x.subjectId === subj) && (chap === "all" || x.chapterId === chap) && (!lowOnly || qCount(x.id) < LOW_POOL) && x.name.toLowerCase().includes(q.toLowerCase()));
  const lowTotal = topics.filter((x) => x.status === "published" && qCount(x.id) < LOW_POOL).length;

  function save() {
    if (!edit) return;
    if (edit.name.trim().length < 2) return setErr(t("টপিকের নাম দিন", "Enter a topic name"));
    const ch = chapters.find((c) => c.id === edit.chapterId)!;
    const isNew = !topics.some((x) => x.id === edit.id);
    upsert("topics", { ...edit, name: edit.name.trim(), subjectId: ch.subjectId });
    log(isNew ? "টপিক যোগ" : "টপিক আপডেট", edit.name);
    toast(isNew ? t("টপিক যোগ হয়েছে", "Topic added") : t("টপিক আপডেট হয়েছে", "Topic updated"));
    setEdit(null);
  }

  return (
    <div>
      <PageHeader title={t("টপিক", "Topics")} subtitle={t("প্রশ্ন ও লেসন টপিকের সাথে যুক্ত থাকে। কম প্রশ্নের টপিক চিহ্নিত করা হয় যাতে পরীক্ষায় রিপিট কম হয়।", "Questions and lessons attach to topics. Topics with few questions are flagged to reduce repeats in exams.")} actions={<Button icon={<Plus className="size-4" />} onClick={() => { const ch = chap !== "all" ? chap : chapters.find((c) => subj === "all" || c.subjectId === subj)!.id; setErr(""); setEdit({ id: uid("tp"), chapterId: ch, subjectId: "", name: "", status: "draft" }); }}>{t("নতুন টপিক", "New topic")}</Button>} />
      {lowTotal > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-[13.5px] text-ink-2">
          <AlertTriangle className="size-4 shrink-0 text-warning" />
          <span className="flex-1">{t(`${n(lowTotal)}টি প্রকাশিত টপিকে ${n(LOW_POOL)}টির কম অনুমোদিত প্রশ্ন আছে। শিক্ষার্থীরা একই প্রশ্ন বারবার পেতে পারে।`, `${lowTotal} published topics have fewer than ${LOW_POOL} approved questions. Students may see repeats.`)}</span>
          <Button size="xs" variant={lowOnly ? "primary" : "outline"} onClick={() => setLowOnly(!lowOnly)}>{lowOnly ? t("সব দেখান", "Show all") : t("শুধু এগুলো দেখান", "Show only these")}</Button>
        </div>
      )}
      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder={t("টপিক খুঁজুন", "Search topics")} className="md:w-64" />
          <div className="grid grid-cols-2 gap-2 md:flex">
            <Select value={subj} onChange={(e) => { setSubj(e.target.value); setChap("all"); }} className="h-10 md:w-44" aria-label="Subject"><option value="all">{t("সব বিষয়", "All subjects")}</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
            <Select value={chap} onChange={(e) => setChap(e.target.value)} className="h-10 md:w-56" aria-label="Chapter" disabled={subj === "all"}><option value="all">{t("সব অধ্যায়", "All chapters")}</option>{chapters.filter((c) => c.subjectId === subj).map((c) => <option key={c.id} value={c.id}>{c.order}. {c.name}</option>)}</Select>
          </div>
          <p className="text-[12.5px] text-muted md:ml-auto">{t(`${n(list.length)}টি টপিক`, `${list.length} topics`)}</p>
        </Toolbar>
        {list.length === 0 ? <EmptyState icon={<Hash className="size-5" />} title={t("কোনো টপিক নেই", "No topics")} /> : (
          <TableWrap>
            <thead><tr><Th>{t("টপিক", "Topic")}</Th><Th>{t("অধ্যায়", "Chapter")}</Th><Th className="text-right">{t("লেসন", "Lessons")}</Th><Th className="text-right">{t("অনুমোদিত MCQ", "Approved MCQs")}</Th><Th>{t("অবস্থা", "Status")}</Th><Th /></tr></thead>
            <tbody>
              {list.map((x) => {
                const ch = chapters.find((c) => c.id === x.chapterId);
                const s = subjects.find((y) => y.id === x.subjectId);
                const qc = qCount(x.id);
                return (
                  <tr key={x.id} className="hover:bg-surface-2/50">
                    <Td className="font-medium text-ink">{x.name}</Td>
                    <Td><p className="whitespace-nowrap">{ch?.order}. {ch?.name}</p><p className="text-[12px]" style={{ color: s?.color }}>{s?.name}</p></Td>
                    <Td className="text-right tabular-nums">{n(lessons.filter((l) => l.topicId === x.id).length)}</Td>
                    <Td className="text-right">{qc < LOW_POOL ? <Badge tone="warning"><AlertTriangle className="size-3" /> {n(qc)} · {t("কম", "low")}</Badge> : <span className="tabular-nums">{n(qc)}</span>}</Td>
                    <Td><PubBadge status={x.status} /></Td>
                    <Td className="text-right"><RowMenu status={x.status} onEdit={() => { setErr(""); setEdit(x); }} onToggle={() => { upsert("topics", { ...x, status: x.status === "published" ? "draft" : "published" }); toast(t("অবস্থা পরিবর্তিত", "Status changed"), { tone: "info" }); }} onDelete={() => setDel(x)} /></Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit && topics.some((x) => x.id === edit.id) ? t("টপিক সম্পাদনা", "Edit topic") : t("নতুন টপিক", "New topic")} footer={<><Button variant="outline" onClick={() => setEdit(null)}>{t("বাতিল", "Cancel")}</Button><Button onClick={save}>{t("সংরক্ষণ", "Save")}</Button></>}>
        {edit && (
          <div className="space-y-4">
            <Field label={t("অধ্যায়", "Chapter")}><Select value={edit.chapterId} onChange={(e) => setEdit({ ...edit, chapterId: e.target.value })}>{subjects.map((s) => <optgroup key={s.id} label={s.name}>{chapters.filter((c) => c.subjectId === s.id).map((c) => <option key={c.id} value={c.id}>{c.order}. {c.name}</option>)}</optgroup>)}</Select></Field>
            <Field label={t("টপিকের নাম", "Topic name")} required error={err}><Input value={edit.name} onChange={(e) => { setEdit({ ...edit, name: e.target.value }); setErr(""); }} /></Field>
            <Field label={t("অবস্থা", "Status")}><Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as PublishStatus })}><option value="draft">{t("খসড়া", "Draft")}</option><option value="published">{t("প্রকাশিত", "Published")}</option></Select></Field>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={() => { if (!del) return; if (questions.some((x) => x.topicId === del.id)) return toast(t("এই টপিকে প্রশ্ন আছে — আগে প্রশ্ন সরান বা অপ্রকাশিত করুন", "This topic has questions — move or unpublish them first"), { tone: "warning" }); remove("topics", del.id); log("টপিক মুছে ফেলা", del.name); toast(t("টপিক মুছে ফেলা হয়েছে", "Topic deleted"), { tone: "info" }); }} title={t("টপিকটি মুছবেন?", "Delete this topic?")} body={t("প্রশ্ন যুক্ত থাকা টপিক মোছা যাবে না।", "Topics with linked questions can't be deleted.")} confirmLabel={t("মুছুন", "Delete")} />
    </div>
  );
}


