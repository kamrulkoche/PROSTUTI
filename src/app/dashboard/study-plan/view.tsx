"use client";

import { useState } from "react";
import { AlarmClock, CalendarDays, ChevronLeft, ChevronRight, Clock, MoreHorizontal, Pencil, Plus, RotateCcw, Trash2, CheckCircle2, ListTodo } from "lucide-react";
import { TaskModal } from "@/components/student/task-modal";
import { Badge, Button, Card, CardHeader, Checkbox, EmptyState, PageHeader, Progress, Segmented, StatCard } from "@/components/ui/primitives";
import { ConfirmDialog, Menu, MenuItem } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { today, useStore } from "@/lib/store";
import { useDate, useN, useT } from "@/lib/i18n";
import type { StudyTask } from "@/lib/types";
import { addDays, BN_WEEKDAYS, cn, EN_WEEKDAYS, fmtMinutes, parseISO } from "@/lib/utils";

const KIND: Record<StudyTask["kind"], { bn: string; en: string; tone: "neutral" | "primary" | "violet" | "warning" }> = {
  read: { bn: "পড়া", en: "Read", tone: "primary" },
  practice: { bn: "অনুশীলন", en: "Practice", tone: "neutral" },
  revision: { bn: "রিভিশন", en: "Revision", tone: "violet" },
  exam: { bn: "পরীক্ষা", en: "Exam", tone: "warning" },
};

function weekStart(iso: string) {
  // Bangladesh week starts on Saturday
  const day = parseISO(iso).getDay();
  return addDays(iso, -((day + 1) % 7));
}

export default function StudyPlanView() {
  const t = useT();
  const n = useN();
  const d = useDate();
  const toast = useToast();
  const lang = useStore((s) => s.lang);
  const tasks = useStore((s) => s.tasks);
  const subjects = useStore((s) => s.subjects);
  const chapters = useStore((s) => s.chapters);
  const { addTask, updateTask, deleteTask, toggleTask, rescheduleTask } = useStore.getState();
  const t0 = today();
  const [view, setView] = useState<"day" | "week">("day");
  const [date, setDate] = useState(t0);
  const [modal, setModal] = useState<{ open: boolean; task?: StudyTask | null }>({ open: false });
  const [confirm, setConfirm] = useState<StudyTask | null>(null);

  const missed = tasks.filter((x) => x.date < t0 && !x.done).sort((a, b) => a.date.localeCompare(b.date));
  const ws = weekStart(date);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const weekTasks = tasks.filter((x) => x.date >= ws && x.date <= addDays(ws, 6));
  const dayTasks = tasks.filter((x) => x.date === date).sort((a, b) => a.start.localeCompare(b.start));
  const todayTasks = tasks.filter((x) => x.date === t0);
  const weekPlanned = weekTasks.reduce((a, x) => a + x.minutes, 0);
  const weekDone = weekTasks.filter((x) => x.done).reduce((a, x) => a + x.minutes, 0);
  const sub = (id: string) => subjects.find((s) => s.id === id);
  const wd = lang === "bn" ? BN_WEEKDAYS : EN_WEEKDAYS;

  const subjectLoad = (() => {
    const m: Record<string, number> = {};
    weekTasks.forEach((x) => (m[x.subjectId] = (m[x.subjectId] ?? 0) + x.minutes));
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  })();

  function move(step: number) {
    setDate(addDays(date, view === "day" ? step : step * 7));
  }

  const taskRow = (task: StudyTask, compact?: boolean) => {
    const s = sub(task.subjectId);
    const ch = chapters.find((c) => c.id === task.chapterId);
    const isMissed = task.date < t0 && !task.done;
    return (
      <div className={cn("group flex items-center gap-3.5 rounded-xl border bg-surface px-4 py-3.5 transition-colors", isMissed ? "border-warning/40" : "border-line", task.done && "bg-surface-2/50")}>
        <span className="h-10 w-1 shrink-0 rounded-full" style={{ background: s?.color }} />
        <Checkbox checked={task.done} label={task.title} onChange={() => { toggleTask(task.id); if (!task.done) toast(t("টাস্ক সম্পন্ন ✅", "Task completed ✅")); }} />
        <div className="min-w-0 flex-1">
          <p className={cn("text-[14.5px] font-medium", task.done ? "text-subtle line-through" : "text-ink")}>{task.title}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] text-muted">
            <span className="font-medium" style={{ color: s?.color }}>{s?.name}</span>
            {ch && !compact && <span>· {ch.name}</span>}
            <span className="flex items-center gap-1">· <Clock className="size-3" /> {n(task.start)} · {fmtMinutes(task.minutes, lang)}</span>
            {task.rescheduledFrom && <span className="text-info">· {t(`${d(task.rescheduledFrom, false)} থেকে সরানো`, `moved from ${d(task.rescheduledFrom, false)}`)}</span>}
          </p>
        </div>
        <Badge tone={isMissed ? "warning" : KIND[task.kind].tone} className="hidden sm:inline-flex">{isMissed ? t("মিস হয়েছে", "Missed") : t(KIND[task.kind].bn, KIND[task.kind].en)}</Badge>
        <Menu trigger={(_, toggle) => (
          <button onClick={toggle} aria-label={t("আরও অপশন", "More options")} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-ink"><MoreHorizontal className="size-4" /></button>
        )}>
          {(close) => (
            <>
              <MenuItem icon={<Pencil className="size-4" />} onClick={() => { close(); setModal({ open: true, task }); }}>{t("সম্পাদনা", "Edit")}</MenuItem>
              {task.date !== t0 && <MenuItem icon={<RotateCcw className="size-4" />} onClick={() => { close(); rescheduleTask(task.id, t0); toast(t("আজকের তালিকায় সরানো হয়েছে", "Moved to today")); }}>{t("আজকে আনুন", "Move to today")}</MenuItem>}
              <MenuItem icon={<CalendarDays className="size-4" />} onClick={() => { close(); rescheduleTask(task.id, addDays(task.date < t0 ? t0 : task.date, 1)); toast(t("এক দিন পিছিয়ে দেওয়া হয়েছে", "Pushed by one day")); }}>{t("পরের দিনে সরান", "Push to next day")}</MenuItem>
              <MenuItem danger icon={<Trash2 className="size-4" />} onClick={() => { close(); setConfirm(task); }}>{t("মুছে ফেলুন", "Delete")}</MenuItem>
            </>
          )}
        </Menu>
      </div>
    );
  };

  return (
    <div>
      <PageHeader
        title={t("স্টাডি প্ল্যান", "Study Plan")}
        subtitle={t("দৈনিক ও সাপ্তাহিক রুটিন সাজান, সম্পন্ন টাস্ক চিহ্নিত করুন এবং মিস হওয়া টাস্ক পুনঃনির্ধারণ করুন।", "Organise your daily & weekly routine, tick off tasks and reschedule missed ones.")}
        actions={<Button icon={<Plus className="size-4" />} onClick={() => setModal({ open: true, task: null })}>{t("নতুন টাস্ক", "New task")}</Button>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={t("আজকের অগ্রগতি", "Today's progress")} value={`${n(todayTasks.filter((x) => x.done).length)}/${n(todayTasks.length)}`} icon={<CheckCircle2 className="size-4" />} tone="success" foot={<Progress value={todayTasks.length ? (todayTasks.filter((x) => x.done).length / todayTasks.length) * 100 : 0} size="sm" tone="success" className="mt-1.5" />} />
        <StatCard label={t("এই সপ্তাহে পরিকল্পিত", "Planned this week")} value={fmtMinutes(weekPlanned, lang)} icon={<CalendarDays className="size-4" />} tone="primary" foot={t(`${n(weekTasks.length)}টি টাস্ক`, `${weekTasks.length} tasks`)} />
        <StatCard label={t("এই সপ্তাহে সম্পন্ন", "Done this week")} value={fmtMinutes(weekDone, lang)} icon={<ListTodo className="size-4" />} tone="violet" foot={t(`পরিকল্পনার ${n(weekPlanned ? Math.round((weekDone / weekPlanned) * 100) : 0)}%`, `${weekPlanned ? Math.round((weekDone / weekPlanned) * 100) : 0}% of plan`)} />
        <StatCard label={t("মিস হওয়া টাস্ক", "Missed tasks")} value={n(missed.length)} icon={<AlarmClock className="size-4" />} tone={missed.length ? "warning" : "success"} foot={missed.length ? t("পুনঃনির্ধারণ প্রয়োজন", "Needs rescheduling") : t("সব ঠিক আছে", "All clear")} />
      </div>

      {missed.length > 0 && (
        <Card className="mt-6 border-warning/30">
          <CardHeader
            icon={<AlarmClock className="size-4 text-warning" />}
            title={t("মিস হওয়া টাস্ক", "Missed tasks")}
            subtitle={t("নির্ধারিত দিনে সম্পন্ন হয়নি — নতুন দিনে সরিয়ে নিন", "Not completed on the planned day — move them to a new day")}
            action={
              <Button size="sm" variant="soft" icon={<RotateCcw className="size-4" />} onClick={() => { missed.forEach((m) => rescheduleTask(m.id, t0)); toast(t(`${n(missed.length)}টি টাস্ক আজকের তালিকায় যোগ হয়েছে`, `${missed.length} tasks moved to today`)); }}>
                {t("সব আজকে আনুন", "Move all to today")}
              </Button>
            }
          />
          <div className="space-y-2 p-4">
            {missed.map((m) => (
              <div key={m.id} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">{taskRow(m, true)}</div>
                <span className="shrink-0 text-xs text-warning sm:w-24 sm:text-right">{d(m.date, false)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div className="flex items-center gap-1">
              <button onClick={() => move(-1)} aria-label={t("আগের", "Previous")} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-ink"><ChevronLeft className="size-5" /></button>
              <button onClick={() => move(1)} aria-label={t("পরের", "Next")} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-ink"><ChevronRight className="size-5" /></button>
              <p className="ml-2 text-[15px] font-semibold text-ink">
                {view === "day" ? `${wd[parseISO(date).getDay()]}, ${d(date)}` : `${d(ws, false)} – ${d(addDays(ws, 6))}`}
              </p>
              {date !== t0 && <Button size="xs" variant="ghost" onClick={() => setDate(t0)} className="ml-1">{t("আজ", "Today")}</Button>}
            </div>
            <Segmented value={view} onChange={setView} options={[{ value: "day", label: t("দৈনিক", "Day") }, { value: "week", label: t("সাপ্তাহিক", "Week") }]} />
          </div>

          {view === "day" ? (
            <div className="space-y-2.5 p-4">
              {dayTasks.length ? dayTasks.map((x) => <div key={x.id}>{taskRow(x)}</div>) : (
                <EmptyState icon={<CalendarDays className="size-5" />} title={t("এই দিনে কোনো টাস্ক নেই", "No tasks on this day")} body={t("পড়া, অনুশীলন বা রিভিশনের জন্য একটি টাস্ক যোগ করুন।", "Add a task for reading, practice or revision.")} action={<Button size="sm" icon={<Plus className="size-4" />} onClick={() => setModal({ open: true, task: null })}>{t("টাস্ক যোগ করুন", "Add task")}</Button>} />
              )}
            </div>
          ) : (
            <div className="grid gap-px bg-line md:grid-cols-7">
              {weekDays.map((day) => {
                const list = tasks.filter((x) => x.date === day).sort((a, b) => a.start.localeCompare(b.start));
                const isToday = day === t0;
                return (
                  <div key={day} className="min-h-40 bg-surface p-2.5">
                    <button onClick={() => { setDate(day); setView("day"); }} className="mb-2 flex w-full items-center justify-between rounded-md px-1 py-0.5 text-left hover:bg-surface-2">
                      <span className="text-[12px] font-medium text-muted">{wd[parseISO(day).getDay()]}</span>
                      <span className={cn("flex size-6 items-center justify-center rounded-full text-[12px] font-semibold", isToday ? "bg-primary text-primary-ink" : "text-ink")}>{n(parseISO(day).getDate())}</span>
                    </button>
                    <div className="space-y-1.5">
                      {list.map((x) => {
                        const s = sub(x.subjectId);
                        const isMissed = x.date < t0 && !x.done;
                        return (
                          <button key={x.id} onClick={() => setModal({ open: true, task: x })} className={cn("w-full rounded-md border-l-[3px] px-2 py-1.5 text-left text-[11.5px] leading-snug transition-colors hover:bg-surface-3", x.done ? "bg-surface-2 text-subtle line-through" : isMissed ? "bg-warning-soft text-ink" : "bg-surface-2 text-ink-2")} style={{ borderColor: s?.color }}>
                            <span className="block font-medium">{n(x.start)}</span>
                            <span className="line-clamp-2">{x.title}</span>
                          </button>
                        );
                      })}
                      <button onClick={() => { setDate(day); setModal({ open: true, task: null }); }} className="flex w-full items-center justify-center gap-1 rounded-md border border-dashed border-line py-1.5 text-[11px] text-subtle hover:border-primary hover:text-primary">
                        <Plus className="size-3" /> {t("যোগ", "Add")}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title={t("সাপ্তাহিক বিষয় বণ্টন", "Weekly subject split")} subtitle={t("পরিকল্পিত সময় অনুযায়ী", "By planned time")} />
            <div className="space-y-3 p-5">
              {subjectLoad.map(([id, min]) => {
                const s = sub(id)!;
                return (
                  <div key={id}>
                    <div className="mb-1 flex justify-between text-[13px]"><span className="text-ink-2">{s.name}</span><span className="font-medium text-ink">{fmtMinutes(min, lang)}</span></div>
                    <div className="h-2 rounded-full bg-surface-3"><div className="h-full rounded-full" style={{ width: `${(min / Math.max(1, subjectLoad[0][1])) * 100}%`, background: s.color }} /></div>
                  </div>
                );
              })}
              {!subjectLoad.length && <p className="text-sm text-muted">{t("এই সপ্তাহে কোনো টাস্ক নেই", "No tasks this week")}</p>}
            </div>
          </Card>
          <Card className="p-5">
            <p className="text-[14px] font-semibold text-ink">{t("পরিকল্পনার টিপস", "Planning tips")}</p>
            <ul className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-muted">
              <li>• {t("কঠিন বিষয় সকালে বা মনোযোগের সেরা সময়ে রাখুন।", "Put hard subjects at your most focused time.")}</li>
              <li>• {t("প্রতি ৪৫ মিনিট পর ৫–১০ মিনিট বিরতি নিন।", "Take a 5–10 min break every 45 minutes.")}</li>
              <li>• {t("সপ্তাহে অন্তত একটি সমন্বিত রিভিশন রাখুন।", "Keep at least one combined revision each week.")}</li>
            </ul>
          </Card>
        </div>
      </div>

      <TaskModal
        open={modal.open}
        task={modal.task}
        defaultDate={date}
        onClose={() => setModal({ open: false })}
        onSave={(draft) => {
          if (modal.task) {
            updateTask(modal.task.id, draft);
            toast(t("টাস্ক আপডেট হয়েছে", "Task updated"));
          } else {
            addTask(draft);
            toast(t("নতুন টাস্ক যোগ হয়েছে", "Task added"));
          }
        }}
      />
      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => { if (confirm) { deleteTask(confirm.id); toast(t("টাস্ক মুছে ফেলা হয়েছে", "Task deleted"), { tone: "info" }); } }}
        title={t("টাস্কটি মুছে ফেলবেন?", "Delete this task?")}
        body={<>“{confirm?.title}” {t("স্থায়ীভাবে মুছে যাবে।", "will be permanently removed.")}</>}
        confirmLabel={t("মুছে ফেলুন", "Delete")}
      />
    </div>
  );
}
