"use client";

import { useMemo } from "react";
import { FREE_CHAPTERS_PER_SUBJECT } from "./data/seed";
import { computeStreak, today, usePlan, useStore } from "./store";
import type { Lesson } from "./types";
import { addDays } from "./utils";

export function useSubjectProgress() {
  const subjects = useStore((s) => s.subjects);
  const lessons = useStore((s) => s.lessons);
  const done = useStore((s) => s.completedLessons);
  const chapters = useStore((s) => s.chapters);
  return useMemo(
    () =>
      subjects
        .filter((s) => s.status === "published")
        .map((s) => {
          const ls = lessons.filter((l) => l.subjectId === s.id && l.status === "published");
          const completed = ls.filter((l) => done.includes(l.id)).length;
          const chs = chapters.filter((c) => c.subjectId === s.id && c.status === "published");
          const chDone = chs.filter((c) => {
            const cl = ls.filter((l) => l.chapterId === c.id && l.type === "lesson");
            return cl.length > 0 && cl.every((l) => done.includes(l.id));
          }).length;
          return { subject: s, total: ls.length, completed, pct: ls.length ? Math.round((completed / ls.length) * 100) : 0, chapters: chs.length, chaptersDone: chDone };
        }),
    [subjects, lessons, done, chapters],
  );
}

export function useAccuracyStats() {
  const attempts = useStore((s) => s.attempts);
  const questions = useStore((s) => s.questions);
  return useMemo(() => {
    const bySubject: Record<string, { a: number; c: number }> = {};
    const byTopic: Record<string, { a: number; c: number }> = {};
    const byChapter: Record<string, { a: number; c: number }> = {};
    let attempted = 0;
    let correct = 0;
    attempts.forEach((at) =>
      at.items.forEach((it) => {
        if (it.selected === null) return;
        const q = questions.find((x) => x.id === it.questionId);
        if (!q) return;
        attempted++;
        if (it.correct) correct++;
        for (const [map, key] of [[bySubject, q.subjectId], [byTopic, q.topicId], [byChapter, q.chapterId]] as const) {
          map[key] = map[key] ?? { a: 0, c: 0 };
          map[key].a++;
          if (it.correct) map[key].c++;
        }
      }),
    );
    const pct = (o?: { a: number; c: number }) => (o && o.a ? Math.round((o.c / o.a) * 100) : null);
    return { attempted, correct, accuracy: attempted ? Math.round((correct / attempted) * 100) : 0, bySubject, byTopic, byChapter, pct };
  }, [attempts, questions]);
}

export function useWeakTopics(limit = 5) {
  const { byTopic } = useAccuracyStats();
  const topics = useStore((s) => s.topics);
  const subjects = useStore((s) => s.subjects);
  return useMemo(
    () =>
      Object.entries(byTopic)
        .filter(([, v]) => v.a >= 1 && v.c / v.a < 0.7)
        .map(([id, v]) => {
          const t = topics.find((x) => x.id === id);
          const s = subjects.find((x) => x.id === t?.subjectId);
          return { topic: t!, subject: s!, accuracy: Math.round((v.c / v.a) * 100), attempted: v.a };
        })
        .filter((x) => x.topic && x.subject)
        .sort((a, b) => a.accuracy - b.accuracy)
        .slice(0, limit),
    [byTopic, topics, subjects, limit],
  );
}

export function useStudyWeek(offsetWeeks = 0) {
  const log = useStore((s) => s.studyLog);
  return useMemo(() => {
    const t = today();
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(t, i - 6 - offsetWeeks * 7);
      return { date: d, minutes: log[d] ?? 0 };
    });
  }, [log, offsetWeeks]);
}

export function useStudyTotals() {
  const log = useStore((s) => s.studyLog);
  return useMemo(() => {
    const totalMin = Object.values(log).reduce((a, b) => a + b, 0);
    const t = today();
    const last14 = Array.from({ length: 14 }, (_, i) => log[addDays(t, -i)] ?? 0);
    return { totalMin, activeDays14: last14.filter((m) => m >= 15).length, streak: computeStreak(log), todayMin: log[t] ?? 0 };
  }, [log]);
}

export function usePreparationScore() {
  const { accuracy } = useAccuracyStats();
  const progress = useSubjectProgress();
  const { activeDays14 } = useStudyTotals();
  const tasks = useStore((s) => s.tasks);
  const learning = progress.length ? progress.reduce((a, p) => a + p.pct, 0) / progress.length : 0;
  const past = tasks.filter((t) => t.date <= today());
  const completion = past.length ? (past.filter((t) => t.done).length / past.length) * 100 : 0;
  const score = Math.round(accuracy * 0.4 + learning * 0.25 + (activeDays14 / 14) * 100 * 0.2 + completion * 0.15);
  return { score, parts: { accuracy, learning: Math.round(learning), consistency: Math.round((activeDays14 / 14) * 100), completion: Math.round(completion) } };
}

/** Plan-based content access rules used across the student app. */
export function useLessonAccess() {
  const plan = usePlan();
  const chapters = useStore((s) => s.chapters);
  return (lesson: Lesson): { locked: boolean; reason?: string } => {
    const ch = chapters.find((c) => c.id === lesson.chapterId);
    if (plan.contentAccess === "limited" && ch && ch.order > FREE_CHAPTERS_PER_SUBJECT) return { locked: true, reason: "chapter" };
    if (lesson.type === "oneshot" && !plan.oneShot) return { locked: true, reason: "oneshot" };
    return { locked: false };
  };
}
