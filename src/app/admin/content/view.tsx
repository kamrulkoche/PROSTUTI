"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, Eye, EyeOff, FileText, Headphones, MoreHorizontal, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { LESSON_TYPE, LessonBlocks } from "@/components/student/learning";
import { PubBadge, SearchBox, TableWrap, Td, Th, Toolbar } from "@/components/admin/ui";
import { Badge, Button, Card, EmptyState, Field, Input, PageHeader, Segmented, Select, Switch, Textarea } from "@/components/ui/primitives";
import { ConfirmDialog, Menu, MenuItem, Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import type { Lesson, LessonBlock, LessonType, PublishStatus } from "@/lib/types";
import { fmtDate, isoDate, uid } from "@/lib/utils";

/** Plain-text authoring format → lesson blocks. */
function parseBlocks(src: string): LessonBlock[] {
  return src
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((c): LessonBlock => {
      const lines = c.split("\n");
      if (c.startsWith("## ")) return { type: "h2", text: c.slice(3) };
      if (c.startsWith("### ")) return { type: "h3", text: c.slice(4) };
      if (c.startsWith("$$ ")) return { type: "formula", text: c.slice(3) };
      if (c.startsWith("> ")) return { type: "note", title: "মনে রাখুন", text: c.slice(2) };
      if (c.startsWith("উদাহরণ:")) return { type: "example", title: lines[0].replace(/:$/, ""), text: lines.slice(1).join("\n") };
      if (lines.every((l) => l.startsWith("- "))) return { type: "list", items: lines.map((l) => l.slice(2)) };
      return { type: "p", text: c };
    });
}
function toSource(blocks: LessonBlock[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "h2": return `## ${b.text}`;
        case "h3": return `### ${b.text}`;
        case "formula": return `$$ ${b.text}`;
        case "note": return `> ${b.text}`;
        case "example": return `${b.title ?? "উদাহরণ"}:\n${b.text ?? ""}`;
        case "list": return (b.items ?? []).map((i) => `- ${i}`).join("\n");
        default: return b.text ?? "";
      }
    })
    .join("\n\n");
}

type Draft = Omit<Lesson, "blocks"> & { source: string; audioFile?: string };

export default function ContentAdmin() {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const lang = useStore((s) => s.lang);
  const subjects = useStore((s) => s.subjects);
  const chapters = useStore((s) => s.chapters);
  const topics = useStore((s) => s.topics);
  const lessons = useStore((s) => s.lessons);
  const { upsert, remove, log } = useStore.getState();
  const [q, setQ] = useState("");
  const [subj, setSubj] = useState("all");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [edit, setEdit] = useState<Draft | null>(null);
  const [mode, setMode] = useState<"write" | "preview">("write");
  const [del, setDel] = useState<Lesson | null>(null);
  const [err, setErr] = useState("");
  const [limit, setLimit] = useState(25);

  const list = useMemo(() => lessons.filter((l) => (subj === "all" || l.subjectId === subj) && (type === "all" || l.type === type) && (status === "all" || l.status === status) && l.title.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [lessons, subj, type, status, q]);

  function openEditor(l?: Lesson) {
    setErr("");
    setMode("write");
    if (l) setEdit({ ...l, source: toSource(l.blocks) });
    else {
      const ch = chapters.find((c) => subj === "all" || c.subjectId === subj)!;
      setEdit({ id: uid("ls"), subjectId: ch.subjectId, chapterId: ch.id, topicId: topics.find((x) => x.chapterId === ch.id)?.id, title: "", type: "lesson", minutes: 10, hasAudio: false, status: "draft", updatedAt: isoDate(), source: "## ভূমিকা\n\nএখানে লেসনের মূল ব্যাখ্যা লিখুন।\n\n- গুরুত্বপূর্ণ পয়েন্ট ১\n- গুরুত্বপূর্ণ পয়েন্ট ২\n\n$$ F = ma" });
    }
  }
  function save() {
    if (!edit) return;
    if (edit.title.trim().length < 3) return setErr(t("শিরোনাম দিন", "Add a title"));
    const blocks = parseBlocks(edit.source);
    if (!blocks.length) return setErr(t("কনটেন্ট লিখুন", "Write some content"));
    const { source: _s, audioFile: _a, ...rest } = edit;
    void _s; void _a;
    const isNew = !lessons.some((l) => l.id === edit.id);
    upsert("lessons", { ...rest, title: edit.title.trim(), blocks, updatedAt: new Date().toISOString() });
    log(isNew ? "কনটেন্ট যোগ" : "কনটেন্ট আপডেট", edit.title);
    toast(isNew ? t("কনটেন্ট তৈরি হয়েছে", "Content created") : t("কনটেন্ট আপডেট হয়েছে", "Content updated"), { body: edit.status === "published" ? t("শিক্ষার্থীরা এখন এটি দেখতে পাবে", "Students can now see it") : t("খসড়া হিসেবে সংরক্ষিত", "Saved as draft") });
    setEdit(null);
  }

  return (
    <div>
      <PageHeader title={t("লার্নিং কনটেন্ট", "Learning content")} subtitle={t("লেসন, উদাহরণ, One Shot ও বইয়ের অংশ — অধ্যায় ও টপিক অনুযায়ী। সংরক্ষিত অডিও যুক্ত করা যায়।", "Lessons, examples, One Shot and book sections — by chapter and topic, with optional stored audio.")} actions={<Button icon={<Plus className="size-4" />} onClick={() => openEditor()}>{t("নতুন কনটেন্ট", "New content")}</Button>} />
      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder={t("শিরোনাম খুঁজুন", "Search titles")} className="md:w-64" />
          <div className="grid grid-cols-3 gap-2 md:flex">
            <Select value={subj} onChange={(e) => setSubj(e.target.value)} className="h-10 md:w-40" aria-label="Subject"><option value="all">{t("সব বিষয়", "All subjects")}</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
            <Select value={type} onChange={(e) => setType(e.target.value)} className="h-10 md:w-36" aria-label="Type"><option value="all">{t("সব ধরন", "All types")}</option>{Object.entries(LESSON_TYPE).map(([k, v]) => <option key={k} value={k}>{t(v.bn, v.en)}</option>)}</Select>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 md:w-36" aria-label="Status"><option value="all">{t("সব অবস্থা", "All statuses")}</option><option value="published">{t("প্রকাশিত", "Published")}</option><option value="draft">{t("খসড়া", "Draft")}</option></Select>
          </div>
          <p className="text-[12.5px] text-muted md:ml-auto">{t(`${n(list.length)}টি কনটেন্ট`, `${list.length} items`)}</p>
        </Toolbar>
        {list.length === 0 ? <EmptyState icon={<FileText className="size-5" />} title={t("কোনো কনটেন্ট নেই", "No content")} /> : (
          <>
            <TableWrap>
              <thead><tr><Th>{t("শিরোনাম", "Title")}</Th><Th>{t("ধরন", "Type")}</Th><Th>{t("বিষয় · অধ্যায়", "Subject · Chapter")}</Th><Th>{t("অডিও", "Audio")}</Th><Th>{t("আপডেট", "Updated")}</Th><Th>{t("অবস্থা", "Status")}</Th><Th /></tr></thead>
              <tbody>
                {list.slice(0, limit).map((l) => {
                  const s = subjects.find((x) => x.id === l.subjectId);
                  const c = chapters.find((x) => x.id === l.chapterId);
                  return (
                    <tr key={l.id} className="hover:bg-surface-2/50">
                      <Td><button onClick={() => openEditor(l)} className="max-w-xs truncate text-left font-medium text-ink hover:text-primary">{l.title}</button><p className="text-[12px] text-muted">{t(`${n(l.minutes)} মিনিট`, `${l.minutes} min`)}</p></Td>
                      <Td><Badge tone={LESSON_TYPE[l.type].tone}>{t(LESSON_TYPE[l.type].bn, LESSON_TYPE[l.type].en)}</Badge></Td>
                      <Td><p className="whitespace-nowrap font-medium" style={{ color: s?.color }}>{s?.name}</p><p className="max-w-[220px] truncate text-[12px] text-muted">{c?.order}. {c?.name}</p></Td>
                      <Td>{l.hasAudio ? <span className="flex items-center gap-1 text-success"><Headphones className="size-3.5" /> {t(`${n(l.audioMinutes ?? 0)} মি`, `${l.audioMinutes ?? 0}m`)}</span> : <span className="text-subtle">—</span>}</Td>
                      <Td className="whitespace-nowrap text-muted">{fmtDate(l.updatedAt.slice(0, 10), lang)}</Td>
                      <Td><PubBadge status={l.status} /></Td>
                      <Td className="text-right">
                        <Menu trigger={(_, toggle) => <button onClick={toggle} className="rounded-md p-1.5 text-subtle hover:bg-surface-2 hover:text-ink" aria-label={t("অ্যাকশন", "Actions")}><MoreHorizontal className="size-4" /></button>}>
                          {(close) => (
                            <>
                              <MenuItem icon={<Pencil className="size-4" />} onClick={() => { close(); openEditor(l); }}>{t("সম্পাদনা", "Edit")}</MenuItem>
                              <MenuItem icon={<ExternalLink className="size-4" />} href={`/dashboard/lessons/${l.id}`} onClick={close}>{t("শিক্ষার্থী ভিউতে দেখুন", "View as student")}</MenuItem>
                              <MenuItem icon={l.status === "published" ? <EyeOff className="size-4" /> : <Eye className="size-4" />} onClick={() => { close(); upsert("lessons", { ...l, status: l.status === "published" ? "draft" : "published", updatedAt: new Date().toISOString() }); log(l.status === "published" ? "কনটেন্ট অপ্রকাশ" : "কনটেন্ট প্রকাশ", l.title); toast(l.status === "published" ? t("অপ্রকাশিত করা হয়েছে", "Unpublished") : t("প্রকাশিত হয়েছে", "Published"), { tone: "info" }); }}>{l.status === "published" ? t("অপ্রকাশিত করুন", "Unpublish") : t("প্রকাশ করুন", "Publish")}</MenuItem>
                              <MenuItem danger icon={<Trash2 className="size-4" />} onClick={() => { close(); setDel(l); }}>{t("মুছুন", "Delete")}</MenuItem>
                            </>
                          )}
                        </Menu>
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </TableWrap>
            {list.length > limit && <div className="border-t border-line p-3 text-center"><Button variant="ghost" size="sm" onClick={() => setLimit(limit + 25)}>{t(`আরও দেখুন (${n(list.length - limit)})`, `Show more (${list.length - limit})`)}</Button></div>}
          </>
        )}
      </Card>

      <Modal open={!!edit} onClose={() => setEdit(null)} size="lg" title={edit && lessons.some((l) => l.id === edit.id) ? t("কনটেন্ট সম্পাদনা", "Edit content") : t("নতুন কনটেন্ট", "New content")} footer={<><Button variant="outline" onClick={() => setEdit(null)}>{t("বাতিল", "Cancel")}</Button><Button onClick={save}>{t("সংরক্ষণ", "Save")}</Button></>}>
        {edit && (
          <div className="space-y-4">
            <Field label={t("শিরোনাম", "Title")} required error={err}><Input value={edit.title} onChange={(e) => { setEdit({ ...edit, title: e.target.value }); setErr(""); }} /></Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label={t("অধ্যায়", "Chapter")}>
                <Select value={edit.chapterId} onChange={(e) => { const c = chapters.find((x) => x.id === e.target.value)!; setEdit({ ...edit, chapterId: c.id, subjectId: c.subjectId, topicId: topics.find((x) => x.chapterId === c.id)?.id }); }}>
                  {subjects.map((s) => <optgroup key={s.id} label={s.name}>{chapters.filter((c) => c.subjectId === s.id).map((c) => <option key={c.id} value={c.id}>{c.order}. {c.name}</option>)}</optgroup>)}
                </Select>
              </Field>
              <Field label={t("টপিক", "Topic")}>
                <Select value={edit.topicId ?? ""} onChange={(e) => setEdit({ ...edit, topicId: e.target.value || undefined })}>
                  <option value="">{t("পুরো অধ্যায়", "Whole chapter")}</option>
                  {topics.filter((x) => x.chapterId === edit.chapterId).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                </Select>
              </Field>
              <Field label={t("ধরন", "Type")}><Select value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value as LessonType })}>{Object.entries(LESSON_TYPE).map(([k, v]) => <option key={k} value={k}>{t(v.bn, v.en)}</option>)}</Select></Field>
              <Field label={t("পড়ার সময় (মিনিট)", "Read time (min)")}><Input type="number" min={1} value={edit.minutes} onChange={(e) => setEdit({ ...edit, minutes: Math.max(1, Number(e.target.value)) })} /></Field>
              <Field label={t("অবস্থা", "Status")}><Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as PublishStatus })}><option value="draft">{t("খসড়া", "Draft")}</option><option value="published">{t("প্রকাশিত", "Published")}</option></Select></Field>
            </div>
            <div className="rounded-xl border border-line p-4">
              <div className="flex items-center justify-between gap-3">
                <div><p className="flex items-center gap-2 text-[14px] font-medium text-ink"><Headphones className="size-4" /> {t("সংরক্ষিত অডিও", "Stored audio")}</p><p className="text-[12px] text-muted">{t("ক্লায়েন্ট-প্রদত্ত অডিও ফাইল (MP3)", "Client-provided audio file (MP3)")}</p></div>
                <Switch checked={edit.hasAudio} onChange={(v) => setEdit({ ...edit, hasAudio: v, audioMinutes: v ? edit.audioMinutes ?? 10 : undefined })} label="Audio" />
              </div>
              {edit.hasAudio && (
                <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_140px]">
                  <label className="flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-line-strong px-3 text-[13px] text-muted hover:bg-surface-2">
                    <Upload className="size-4" /><span className="truncate">{edit.audioFile ?? t("অডিও ফাইল বেছে নিন (ডেমো)", "Choose audio file (demo)")}</span>
                    <input type="file" accept="audio/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) setEdit({ ...edit, audioFile: f.name }); }} />
                  </label>
                  <Input type="number" min={1} value={edit.audioMinutes ?? 10} onChange={(e) => setEdit({ ...edit, audioMinutes: Math.max(1, Number(e.target.value)) })} aria-label={t("অডিও দৈর্ঘ্য (মিনিট)", "Audio length (min)")} />
                </div>
              )}
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[13px] font-medium text-ink-2">{t("কনটেন্ট", "Content")}</p>
                <Segmented size="sm" value={mode} onChange={setMode} options={[{ value: "write", label: t("লিখুন", "Write") }, { value: "preview", label: t("প্রিভিউ", "Preview") }]} />
              </div>
              {mode === "write" ? (
                <>
                  <Textarea rows={12} value={edit.source} onChange={(e) => { setEdit({ ...edit, source: e.target.value }); setErr(""); }} className="font-mono text-[13px]" />
                  <p className="mt-1.5 text-[11.5px] text-subtle">{t("ফরম্যাট: ## শিরোনাম · - তালিকা · $$ সূত্র · > নোট · ‘উদাহরণ:’ দিয়ে শুরু = উদাহরণ বক্স · ফাঁকা লাইন = নতুন অনুচ্ছেদ", "Format: ## heading · - list · $$ formula · > note · start with ‘উদাহরণ:’ = example box · blank line = new block")}</p>
                </>
              ) : (
                <div className="max-h-[420px] overflow-y-auto rounded-xl border border-line px-5 py-4"><LessonBlocks blocks={parseBlocks(edit.source)} /></div>
              )}
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={() => { if (!del) return; remove("lessons", del.id); log("কনটেন্ট মুছে ফেলা", del.title); toast(t("কনটেন্ট মুছে ফেলা হয়েছে", "Content deleted"), { tone: "info" }); }} title={t("কনটেন্টটি মুছবেন?", "Delete this content?")} body={del?.title} confirmLabel={t("মুছুন", "Delete")} />
      <p className="mt-4 text-[12px] text-subtle"><Link href="/dashboard/subjects" className="hover:text-primary">{t("শিক্ষার্থী ভিউতে কনটেন্ট দেখুন →", "See content in the student app →")}</Link></p>
    </div>
  );
}
