"use client";

import { useEffect, useState } from "react";
import { Button, Field, Input, Select } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import type { StudyTask } from "@/lib/types";

type Draft = Omit<StudyTask, "id" | "done">;

export function TaskModal({ open, onClose, task, defaultDate, onSave }: { open: boolean; onClose: () => void; task?: StudyTask | null; defaultDate: string; onSave: (d: Draft) => void }) {
  const t = useT();
  const subjects = useStore((s) => s.subjects).filter((s) => s.status === "published");
  const chapters = useStore((s) => s.chapters);
  const blank: Draft = { title: "", subjectId: subjects[0]?.id ?? "", chapterId: "", kind: "read", date: defaultDate, start: "18:00", minutes: 45 };
  const [d, setD] = useState<Draft>(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setD(task ? { title: task.title, subjectId: task.subjectId, chapterId: task.chapterId ?? "", kind: task.kind, date: task.date, start: task.start, minutes: task.minutes } : { ...blank, date: defaultDate });
      setErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task, defaultDate]);

  function save() {
    const e: Record<string, string> = {};
    if (d.title.trim().length < 3) e.title = t("টাস্কের শিরোনাম লিখুন (অন্তত ৩ অক্ষর)", "Enter a title (min 3 characters)");
    if (!d.date) e.date = t("তারিখ দিন", "Pick a date");
    if (!d.minutes || d.minutes < 5 || d.minutes > 300) e.minutes = t("৫–৩০০ মিনিটের মধ্যে দিন", "Between 5 and 300 minutes");
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({ ...d, title: d.title.trim(), chapterId: d.chapterId || undefined });
    onClose();
  }

  const chs = chapters.filter((c) => c.subjectId === d.subjectId && c.status === "published");
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? t("টাস্ক সম্পাদনা", "Edit task") : t("নতুন স্টাডি টাস্ক", "New study task")}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>{t("বাতিল", "Cancel")}</Button>
          <Button onClick={save}>{task ? t("সংরক্ষণ করুন", "Save") : t("টাস্ক যোগ করুন", "Add task")}</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("শিরোনাম", "Title")} error={errors.title} required className="sm:col-span-2">
          <Input value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} invalid={!!errors.title} placeholder={t("যেমন: ভেক্টর অধ্যায় — ২০টি MCQ", "e.g. Vectors — 20 MCQs")} />
        </Field>
        <Field label={t("বিষয়", "Subject")}>
          <Select value={d.subjectId} onChange={(e) => setD({ ...d, subjectId: e.target.value, chapterId: "" })}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </Field>
        <Field label={t("অধ্যায় (ঐচ্ছিক)", "Chapter (optional)")}>
          <Select value={d.chapterId} onChange={(e) => setD({ ...d, chapterId: e.target.value })}>
            <option value="">{t("— নির্বাচন করুন —", "— Select —")}</option>
            {chs.map((c) => <option key={c.id} value={c.id}>{c.order}. {c.name}</option>)}
          </Select>
        </Field>
        <Field label={t("ধরন", "Type")}>
          <Select value={d.kind} onChange={(e) => setD({ ...d, kind: e.target.value as Draft["kind"] })}>
            <option value="read">{t("পড়া", "Read")}</option>
            <option value="practice">{t("অনুশীলন", "Practice")}</option>
            <option value="revision">{t("রিভিশন", "Revision")}</option>
            <option value="exam">{t("পরীক্ষা", "Exam")}</option>
          </Select>
        </Field>
        <Field label={t("তারিখ", "Date")} error={errors.date} required>
          <Input type="date" value={d.date} onChange={(e) => setD({ ...d, date: e.target.value })} invalid={!!errors.date} />
        </Field>
        <Field label={t("শুরুর সময়", "Start time")}>
          <Input type="time" value={d.start} onChange={(e) => setD({ ...d, start: e.target.value })} />
        </Field>
        <Field label={t("সময়কাল (মিনিট)", "Duration (min)")} error={errors.minutes} required>
          <Input type="number" min={5} max={300} step={5} value={d.minutes} onChange={(e) => setD({ ...d, minutes: Number(e.target.value) })} invalid={!!errors.minutes} />
        </Field>
      </div>
    </Modal>
  );
}
