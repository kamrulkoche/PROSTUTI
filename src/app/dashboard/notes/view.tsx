"use client";

import Link from "next/link";
import { useState } from "react";
import { BookOpenText, NotebookPen, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button, Card, EmptyState, Field, Input, PageHeader, Select, Textarea } from "@/components/ui/primitives";
import { ConfirmDialog, Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import type { Note } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";

const COLORS: Record<Note["color"], string> = {
  default: "border-line",
  primary: "border-t-[3px] border-t-primary border-line",
  success: "border-t-[3px] border-t-success border-line",
  warning: "border-t-[3px] border-t-warning border-line",
};
const DOT: Record<Note["color"], string> = { default: "bg-line-strong", primary: "bg-primary", success: "bg-success", warning: "bg-warning" };

export default function NotesView() {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const lang = useStore((s) => s.lang);
  const notes = useStore((s) => s.notes);
  const lessons = useStore((s) => s.lessons);
  const subjects = useStore((s) => s.subjects);
  const { addNote, updateNote, deleteNote } = useStore.getState();
  const [q, setQ] = useState("");
  const [subj, setSubj] = useState("all");
  const [editing, setEditing] = useState<Note | "new" | null>(null);
  const [form, setForm] = useState({ title: "", body: "", subjectId: "", color: "default" as Note["color"] });
  const [err, setErr] = useState("");
  const [del, setDel] = useState<Note | null>(null);

  const list = notes.filter((x) => (subj === "all" || x.subjectId === subj) && (x.title + x.body).toLowerCase().includes(q.toLowerCase()));

  function open(note: Note | "new") {
    setEditing(note);
    setErr("");
    setForm(note === "new" ? { title: "", body: "", subjectId: "", color: "default" } : { title: note.title, body: note.body, subjectId: note.subjectId ?? "", color: note.color });
  }
  function save() {
    if (!form.title.trim()) return setErr(t("শিরোনাম দিন", "Add a title"));
    if (form.body.trim().length < 3) return setErr(t("নোট লিখুন", "Write the note"));
    const data = { title: form.title.trim(), body: form.body.trim(), subjectId: form.subjectId || undefined, color: form.color };
    if (editing === "new") addNote(data);
    else if (editing) updateNote(editing.id, data);
    toast(editing === "new" ? t("নোট তৈরি হয়েছে", "Note created") : t("নোট আপডেট হয়েছে", "Note updated"));
    setEditing(null);
  }

  return (
    <div>
      <PageHeader title={t("আমার নোট", "My notes")} subtitle={t("লেসন থেকে বা আলাদাভাবে লেখা আপনার ব্যক্তিগত নোট।", "Personal notes written from lessons or on their own.")} actions={<Button icon={<Plus className="size-4" />} onClick={() => open("new")}>{t("নতুন নোট", "New note")}</Button>} />
      <div className="mb-5 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("নোট খুঁজুন", "Search notes")} className="pl-9" aria-label="Search" />
        </div>
        <Select value={subj} onChange={(e) => setSubj(e.target.value)} className="sm:w-52" aria-label="Subject">
          <option value="all">{t("সব বিষয়", "All subjects")}</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
      </div>
      {list.length === 0 ? (
        <Card><EmptyState icon={<NotebookPen className="size-5" />} title={q || subj !== "all" ? t("কোনো নোট মেলেনি", "No matching notes") : t("এখনো কোনো নোট নেই", "No notes yet")} action={<Button onClick={() => open("new")}>{t("প্রথম নোট লিখুন", "Write your first note")}</Button>} /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((note) => {
            const lesson = lessons.find((l) => l.id === note.lessonId);
            const s = subjects.find((x) => x.id === note.subjectId);
            return (
              <Card key={note.id} className={cn("group flex flex-col p-5", COLORS[note.color])}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[15.5px] font-semibold leading-snug text-ink">{note.title}</p>
                  <div className="flex shrink-0 gap-0.5">
                    <button onClick={() => open(note)} aria-label={t("সম্পাদনা", "Edit")} className="rounded-md p-1.5 text-subtle hover:bg-surface-2 hover:text-ink"><Pencil className="size-3.5" /></button>
                    <button onClick={() => setDel(note)} aria-label={t("মুছুন", "Delete")} className="rounded-md p-1.5 text-subtle hover:bg-danger-soft hover:text-danger"><Trash2 className="size-3.5" /></button>
                  </div>
                </div>
                <p className="mt-2 line-clamp-6 flex-1 whitespace-pre-line text-[13.5px] leading-relaxed text-ink-2">{note.body}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line pt-3 text-[12px] text-muted">
                  {s && <span style={{ color: s.color }} className="font-medium">{s.name}</span>}
                  {lesson && <Link href={`/dashboard/lessons/${lesson.id}`} className="flex min-w-0 items-center gap-1 hover:text-primary"><BookOpenText className="size-3 shrink-0" /><span className="truncate">{lesson.title}</span></Link>}
                  <span className="ml-auto">{timeAgo(note.updatedAt, lang)}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <p className="mt-6 text-center text-[12px] text-subtle">{t(`মোট ${n(notes.length)}টি নোট · এই ডিভাইসে সংরক্ষিত (ডেমো)`, `${notes.length} notes · saved on this device (demo)`)}</p>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? t("নতুন নোট", "New note") : t("নোট সম্পাদনা", "Edit note")} footer={<><Button variant="outline" onClick={() => setEditing(null)}>{t("বাতিল", "Cancel")}</Button><Button onClick={save}>{t("সংরক্ষণ", "Save")}</Button></>}>
        <div className="space-y-4">
          <Field label={t("শিরোনাম", "Title")} required><Input value={form.title} onChange={(e) => { setForm({ ...form, title: e.target.value }); setErr(""); }} autoFocus /></Field>
          <Field label={t("নোট", "Note")} error={err}><Textarea value={form.body} onChange={(e) => { setForm({ ...form, body: e.target.value }); setErr(""); }} rows={7} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("বিষয়", "Subject")}>
              <Select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })}>
                <option value="">{t("কোনোটি নয়", "None")}</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </Field>
            <Field label={t("রং", "Colour")}>
              <div className="flex h-11 items-center gap-2">
                {(Object.keys(DOT) as Note["color"][]).map((c) => (
                  <button key={c} type="button" onClick={() => setForm({ ...form, color: c })} aria-label={c} aria-pressed={form.color === c} className={cn("size-7 rounded-full ring-offset-2 ring-offset-surface", DOT[c], form.color === c && "ring-2 ring-ink")} />
                ))}
              </div>
            </Field>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={() => { deleteNote(del!.id); toast(t("নোট মুছে ফেলা হয়েছে", "Note deleted"), { tone: "info" }); }} title={t("নোটটি মুছবেন?", "Delete this note?")} body={del?.title} confirmLabel={t("মুছুন", "Delete")} />
    </div>
  );
}
