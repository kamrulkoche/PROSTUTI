"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  ActiveExam, AdminStudent, AppNotification, AuditLog, Billing, Bookmark, Chapter, ChatMessage, Conversation,
  ErrorType, ExamAttempt, ExamConfig, Lesson, Mistake, MistakeStatus, ModelTest, Note, PlanDef, PlanId, Post,
  PostComment, Question, ReactionKey, StudentProfile, StudyTask, Subject, Subscription, Ticket, Topic,
} from "./types";
import { CHAPTERS, LESSONS, SUBJECTS, TOPICS } from "./data/content";
import { MODEL_TESTS, QUESTIONS } from "./data/questions";
import {
  DEFAULT_PROFILE, PLANS, seedAdminStudents, seedAttempts, seedAudit, seedBookmarks, seedCompletedLessons, seedConversations,
  seedMistakes, seedNotes, seedNotifications, seedPosts, seedStudyLog, seedSubscription, seedTasks, seedTickets,
} from "./data/seed";
import { addDays, isoDate, shuffle, uid, type Lang } from "./utils";

export interface Reminders {
  email: boolean;
  push: boolean;
  dailyTime: string;
  streak: boolean;
  expiry: boolean;
  exam: boolean;
}

interface Usage {
  date: string;
  exams: number;
  ai: number;
}

type ContentKey = "subjects" | "chapters" | "topics" | "lessons" | "modelTests" | "plans" | "adminStudents" | "tickets";
type ContentMap = {
  subjects: Subject; chapters: Chapter; topics: Topic; lessons: Lesson; modelTests: ModelTest; plans: PlanDef; adminStudents: AdminStudent; tickets: Ticket;
};

export interface StartExamResult {
  ok: boolean;
  id?: string;
  error?: "limit" | "empty";
  shortage?: boolean;
}

interface State {
  theme: "light" | "dark";
  lang: Lang;
  onboarded: boolean;
  profile: StudentProfile;
  subscription: Subscription;
  usage: Usage;
  reminders: Reminders;

  tasks: StudyTask[];
  studyLog: Record<string, number>;
  completedLessons: string[];
  notes: Note[];
  bookmarks: Bookmark[];

  questions: Question[];
  modelTests: ModelTest[];
  activeExam: ActiveExam | null;
  attempts: ExamAttempt[];
  seenQuestionIds: string[];
  mistakes: Mistake[];

  conversations: Conversation[];
  posts: Post[];
  notifications: AppNotification[];

  subjects: Subject[];
  chapters: Chapter[];
  topics: Topic[];
  lessons: Lesson[];
  plans: PlanDef[];
  adminStudents: AdminStudent[];
  tickets: Ticket[];
  audit: AuditLog[];
}

interface Actions {
  setTheme: (t: "light" | "dark") => void;
  setLang: (l: Lang) => void;
  resetDemo: () => void;
  updateProfile: (p: Partial<StudentProfile>) => void;
  completeOnboarding: (p: Partial<StudentProfile>) => void;
  setReminders: (r: Partial<Reminders>) => void;

  setPlan: (plan: PlanId, billing: Billing) => void;
  setAutoRenew: (v: boolean) => void;
  ensureUsageToday: () => void;

  addTask: (t: Omit<StudyTask, "id" | "done">) => void;
  updateTask: (id: string, t: Partial<StudyTask>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  rescheduleTask: (id: string, date: string) => void;

  toggleLessonComplete: (id: string, minutes: number) => void;
  addNote: (n: Omit<Note, "id" | "updatedAt">) => string;
  updateNote: (id: string, n: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  toggleBookmark: (kind: Bookmark["kind"], refId: string) => void;

  startExam: (config: ExamConfig, fixedIds?: string[]) => StartExamResult;
  answerQuestion: (qid: string, option: number) => void;
  clearAnswer: (qid: string) => void;
  toggleMarked: (qid: string) => void;
  goToQuestion: (index: number) => void;
  submitExam: (auto?: boolean) => string | null;
  abandonExam: () => void;

  setMistakeType: (id: string, t: ErrorType) => void;
  setMistakeStatus: (id: string, s: MistakeStatus) => void;
  recordRetry: (id: string, correct: boolean) => void;

  newConversation: (subjectId: string) => string;
  pushMessage: (convId: string, msg: ChatMessage) => void;
  setFeedback: (convId: string, msgId: string, fb: "up" | "down" | undefined) => void;
  deleteConversation: (id: string) => void;
  consumeAi: () => boolean;

  addPost: (p: Pick<Post, "type" | "text" | "subjectId" | "stat">) => void;
  react: (postId: string, key: ReactionKey) => void;
  addComment: (postId: string, text: string) => void;
  reportPost: (postId: string, reason: string) => void;
  moderatePost: (postId: string, status: Post["status"]) => void;

  markNotification: (id: string, read?: boolean) => void;
  markAllNotifications: () => void;
  removeNotification: (id: string) => void;

  upsert: <K extends ContentKey>(key: K, item: ContentMap[K]) => void;
  remove: (key: ContentKey, id: string) => void;
  upsertQuestion: (q: Question) => void;
  deleteQuestion: (id: string) => void;
  importQuestions: (qs: Question[]) => void;
  setQuestionStatus: (ids: string[], status: Question["status"]) => void;
  replyTicket: (id: string, text: string) => void;
  log: (action: string, target: string) => void;
}

export const today = () => isoDate();

function buildInitial(): State {
  const t = today();
  const attempts = seedAttempts(t);
  return {
    theme: "light",
    lang: "bn",
    onboarded: true,
    profile: DEFAULT_PROFILE,
    subscription: seedSubscription(t),
    usage: { date: t, exams: 1, ai: 6 },
    reminders: { email: true, push: true, dailyTime: "19:00", streak: true, expiry: true, exam: true },
    tasks: seedTasks(t),
    studyLog: seedStudyLog(t),
    completedLessons: seedCompletedLessons(),
    notes: seedNotes(t),
    bookmarks: seedBookmarks(t),
    questions: QUESTIONS,
    modelTests: MODEL_TESTS,
    activeExam: null,
    attempts,
    seenQuestionIds: Array.from(new Set(attempts.flatMap((a) => a.items.map((i) => i.questionId)))),
    mistakes: seedMistakes(attempts),
    conversations: seedConversations(t),
    posts: seedPosts(),
    notifications: seedNotifications(),
    subjects: SUBJECTS,
    chapters: CHAPTERS,
    topics: TOPICS,
    lessons: LESSONS,
    plans: PLANS,
    adminStudents: seedAdminStudents(t),
    tickets: seedTickets(),
    audit: seedAudit(),
  };
}

function errorTypeFor(q: Question, seconds: number): ErrorType {
  if (seconds > 0 && seconds < 12) return "careless";
  if (q.kind === "calc") return "calculation";
  if (q.kind === "fact") return "memory";
  return "conceptual";
}

function addMinutes(log: Record<string, number>, minutes: number) {
  const t = today();
  return { ...log, [t]: Math.max(0, (log[t] ?? 0) + minutes) };
}

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...buildInitial(),

      setTheme: (theme) => set({ theme }),
      setLang: (lang) => set({ lang }),
      resetDemo: () => set({ ...buildInitial(), theme: get().theme, lang: get().lang }),
      updateProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      completeOnboarding: (p) => set((s) => ({ onboarded: true, profile: { ...s.profile, ...p } })),
      setReminders: (r) => set((s) => ({ reminders: { ...s.reminders, ...r } })),

      setPlan: (plan, billing) =>
        set(() => {
          const t = today();
          return { subscription: { plan, billing, startedAt: t, expiresAt: plan === "free" ? addDays(t, 3650) : addDays(t, billing === "monthly" ? 30 : 365), autoRenew: false, source: "demo" } };
        }),
      setAutoRenew: (v) => set((s) => ({ subscription: { ...s.subscription, autoRenew: v } })),
      ensureUsageToday: () => {
        const t = today();
        if (get().usage.date !== t) set({ usage: { date: t, exams: 0, ai: 0 } });
      },

      addTask: (task) => set((s) => ({ tasks: [...s.tasks, { ...task, id: uid("t"), done: false }] })),
      updateTask: (id, patch) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      toggleTask: (id) =>
        set((s) => {
          const task = s.tasks.find((t) => t.id === id);
          if (!task) return {};
          const nowDone = !task.done;
          return {
            tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: nowDone } : t)),
            studyLog: task.date === today() ? addMinutes(s.studyLog, nowDone ? task.minutes : -task.minutes) : s.studyLog,
          };
        }),
      rescheduleTask: (id, date) =>
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, rescheduledFrom: t.rescheduledFrom ?? t.date, date } : t)) })),

      toggleLessonComplete: (id, minutes) =>
        set((s) => {
          const done = s.completedLessons.includes(id);
          return {
            completedLessons: done ? s.completedLessons.filter((x) => x !== id) : [...s.completedLessons, id],
            studyLog: addMinutes(s.studyLog, done ? -minutes : minutes),
          };
        }),
      addNote: (n) => {
        const id = uid("n");
        set((s) => ({ notes: [{ ...n, id, updatedAt: new Date().toISOString() }, ...s.notes] }));
        return id;
      },
      updateNote: (id, n) => set((s) => ({ notes: s.notes.map((x) => (x.id === id ? { ...x, ...n, updatedAt: new Date().toISOString() } : x)) })),
      deleteNote: (id) => set((s) => ({ notes: s.notes.filter((x) => x.id !== id) })),
      toggleBookmark: (kind, refId) =>
        set((s) => {
          const exists = s.bookmarks.find((b) => b.kind === kind && b.refId === refId);
          return { bookmarks: exists ? s.bookmarks.filter((b) => b !== exists) : [{ id: uid("bm"), kind, refId, addedAt: new Date().toISOString() }, ...s.bookmarks] };
        }),

      startExam: (config, fixedIds) => {
        get().ensureUsageToday();
        const s = get();
        const plan = s.plans.find((p) => p.id === s.subscription.plan)!;
        if (s.usage.exams >= plan.examsPerDay) return { ok: false, error: "limit" };
        let ids: string[];
        let shortage = false;
        if (fixedIds?.length) {
          ids = fixedIds.filter((id) => s.questions.some((q) => q.id === id && q.status === "published"));
        } else {
          const pool = s.questions.filter(
            (q) =>
              q.status === "published" &&
              q.subjectId === config.subjectId &&
              (config.chapterId === "all" || q.chapterId === config.chapterId) &&
              (config.topicId === "all" || q.topicId === config.topicId) &&
              (config.difficulty === "all" || q.difficulty === config.difficulty),
          );
          // reduce repeats: unseen questions first, then previously seen ones
          const unseen = shuffle(pool.filter((q) => !s.seenQuestionIds.includes(q.id)));
          const seen = shuffle(pool.filter((q) => s.seenQuestionIds.includes(q.id)));
          ids = [...unseen, ...seen].slice(0, config.count).map((q) => q.id);
          shortage = pool.length < config.count;
        }
        if (!ids.length) return { ok: false, error: "empty" };
        const now = Date.now();
        const id = uid("ex");
        const subject = s.subjects.find((x) => x.id === config.subjectId);
        const exam: ActiveExam = {
          id,
          title: config.title ?? `${subject?.name ?? ""} — অনুশীলন পরীক্ষা`,
          config: { ...config, count: ids.length },
          questionIds: ids,
          answers: {},
          marked: [],
          timeOnQuestion: {},
          current: 0,
          startedAt: now,
          endsAt: now + config.durationMin * 60 * 1000,
          poolShortage: shortage,
          lastSavedAt: now,
          enteredAt: now,
        };
        set((st) => ({ activeExam: exam, usage: { ...st.usage, exams: st.usage.exams + 1 } }));
        return { ok: true, id, shortage };
      },
      answerQuestion: (qid, option) =>
        set((s) => (s.activeExam ? { activeExam: { ...s.activeExam, answers: { ...s.activeExam.answers, [qid]: option }, lastSavedAt: Date.now() } } : {})),
      clearAnswer: (qid) =>
        set((s) => {
          if (!s.activeExam) return {};
          const answers = { ...s.activeExam.answers };
          delete answers[qid];
          return { activeExam: { ...s.activeExam, answers, lastSavedAt: Date.now() } };
        }),
      toggleMarked: (qid) =>
        set((s) => {
          if (!s.activeExam) return {};
          const m = s.activeExam.marked;
          return { activeExam: { ...s.activeExam, marked: m.includes(qid) ? m.filter((x) => x !== qid) : [...m, qid], lastSavedAt: Date.now() } };
        }),
      goToQuestion: (index) =>
        set((s) => {
          const ex = s.activeExam;
          if (!ex) return {};
          const now = Date.now();
          const curQ = ex.questionIds[ex.current];
          const spent = Math.round((now - ex.enteredAt) / 1000);
          return {
            activeExam: {
              ...ex,
              current: Math.max(0, Math.min(index, ex.questionIds.length - 1)),
              timeOnQuestion: { ...ex.timeOnQuestion, [curQ]: (ex.timeOnQuestion[curQ] ?? 0) + Math.min(spent, 600) },
              lastSavedAt: now,
              enteredAt: now,
            },
          };
        }),
      submitExam: (auto) => {
        const s = get();
        const ex = s.activeExam;
        if (!ex) return null;
        const now = Date.now();
        const curQ = ex.questionIds[ex.current];
        const timeOn = { ...ex.timeOnQuestion, [curQ]: (ex.timeOnQuestion[curQ] ?? 0) + Math.min(Math.round((now - ex.enteredAt) / 1000), 600) };
        const items = ex.questionIds.map((qid) => {
          const q = s.questions.find((x) => x.id === qid)!;
          const selected = ex.answers[qid] ?? null;
          return { questionId: qid, selected, correct: selected === q.answer, seconds: timeOn[qid] ?? 0 };
        });
        const correct = items.filter((i) => i.correct).length;
        const skipped = items.filter((i) => i.selected === null).length;
        const wrong = items.length - correct - skipped;
        const attempted = items.length - skipped;
        const secondsSpent = Math.min(Math.round((now - ex.startedAt) / 1000), ex.config.durationMin * 60);
        const attempt: ExamAttempt = {
          id: uid("a"),
          title: ex.title,
          subjectId: ex.config.subjectId,
          config: ex.config,
          items,
          score: correct,
          total: items.length,
          correct,
          wrong,
          skipped,
          accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
          secondsSpent,
          submittedAt: new Date().toISOString(),
          auto,
        };
        const mistakes = [...s.mistakes];
        items.forEach((it) => {
          if (it.correct || it.selected === null) return;
          const q = s.questions.find((x) => x.id === it.questionId)!;
          const existing = mistakes.findIndex((m) => m.questionId === it.questionId);
          if (existing >= 0) mistakes[existing] = { ...mistakes[existing], status: "new", selected: it.selected, attemptId: attempt.id, addedAt: attempt.submittedAt };
          else mistakes.unshift({ id: uid("mk"), questionId: it.questionId, attemptId: attempt.id, selected: it.selected, errorType: errorTypeFor(q, it.seconds), status: "new", addedAt: attempt.submittedAt, retries: 0 });
        });
        set({
          activeExam: null,
          attempts: [attempt, ...s.attempts],
          mistakes,
          seenQuestionIds: Array.from(new Set([...s.seenQuestionIds, ...ex.questionIds])),
          studyLog: addMinutes(s.studyLog, Math.max(1, Math.round(secondsSpent / 60))),
          modelTests: ex.config.modelTestId ? s.modelTests.map((m) => (m.id === ex.config.modelTestId ? { ...m, attempts: m.attempts + 1 } : m)) : s.modelTests,
        });
        return attempt.id;
      },
      abandonExam: () => set({ activeExam: null }),

      setMistakeType: (id, t) => set((s) => ({ mistakes: s.mistakes.map((m) => (m.id === id ? { ...m, errorType: t } : m)) })),
      setMistakeStatus: (id, st) => set((s) => ({ mistakes: s.mistakes.map((m) => (m.id === id ? { ...m, status: st } : m)) })),
      recordRetry: (id, correct) =>
        set((s) => ({
          mistakes: s.mistakes.map((m) => (m.id === id ? { ...m, retries: m.retries + 1, status: correct ? (m.status === "new" ? "revising" : m.status) : "new" } : m)),
        })),

      newConversation: (subjectId) => {
        const id = uid("cv");
        set((s) => ({ conversations: [{ id, title: "নতুন কথোপকথন", subjectId, messages: [], updatedAt: new Date().toISOString() }, ...s.conversations] }));
        return id;
      },
      pushMessage: (convId, msg) =>
        set((s) => ({
          conversations: s.conversations
            .map((c) =>
              c.id === convId
                ? { ...c, title: c.messages.length === 0 && msg.role === "user" ? msg.text.slice(0, 42) : c.title, messages: [...c.messages, msg], updatedAt: new Date().toISOString() }
                : c,
            )
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
        })),
      setFeedback: (convId, msgId, fb) =>
        set((s) => ({
          conversations: s.conversations.map((c) => (c.id === convId ? { ...c, messages: c.messages.map((m) => (m.id === msgId ? { ...m, feedback: fb } : m)) } : c)),
        })),
      deleteConversation: (id) => set((s) => ({ conversations: s.conversations.filter((c) => c.id !== id) })),
      consumeAi: () => {
        get().ensureUsageToday();
        const s = get();
        const plan = s.plans.find((p) => p.id === s.subscription.plan)!;
        if (s.usage.ai >= plan.aiPerDay) return false;
        set({ usage: { ...s.usage, ai: s.usage.ai + 1 } });
        return true;
      },

      addPost: (p) =>
        set((s) => ({
          posts: [
            {
              ...p,
              id: uid("po"),
              author: s.profile.name,
              authorId: "s-001",
              institution: s.profile.institution,
              createdAt: new Date().toISOString(),
              reactions: { like: 0, insightful: 0, celebrate: 0 },
              comments: [],
              status: "published",
              reports: [],
            },
            ...s.posts,
          ],
        })),
      react: (postId, key) =>
        set((s) => ({
          posts: s.posts.map((p) => {
            if (p.id !== postId) return p;
            const r = { ...p.reactions };
            if (p.myReaction) r[p.myReaction] = Math.max(0, r[p.myReaction] - 1);
            if (p.myReaction === key) return { ...p, reactions: r, myReaction: undefined };
            r[key] += 1;
            return { ...p, reactions: r, myReaction: key };
          }),
        })),
      addComment: (postId, text) =>
        set((s) => ({
          posts: s.posts.map((p) =>
            p.id === postId ? { ...p, comments: [...p.comments, { id: uid("c"), author: s.profile.name, text, at: new Date().toISOString() } as PostComment] } : p,
          ),
        })),
      reportPost: (postId, reason) =>
        set((s) => ({
          posts: s.posts.map((p) =>
            p.id === postId ? { ...p, status: p.status === "removed" ? "removed" : "reported", reports: [...p.reports, { reason, by: s.profile.name, at: new Date().toISOString() }] } : p,
          ),
        })),
      moderatePost: (postId, status) => {
        set((s) => ({ posts: s.posts.map((p) => (p.id === postId ? { ...p, status, reports: status === "published" ? [] : p.reports } : p)) }));
        get().log(status === "removed" ? "পোস্ট সরানো" : "পোস্ট অনুমোদন", postId);
      },

      markNotification: (id, read = true) => set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read } : n)) })),
      markAllNotifications: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
      removeNotification: (id) => set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),

      upsert: (key, item) =>
        set((s) => {
          const list = s[key] as unknown as { id: string }[];
          const exists = list.some((x) => x.id === (item as { id: string }).id);
          return { [key]: exists ? list.map((x) => (x.id === (item as { id: string }).id ? item : x)) : [...list, item] } as Partial<State>;
        }),
      remove: (key, id) => set((s) => ({ [key]: (s[key] as unknown as { id: string }[]).filter((x) => x.id !== id) }) as Partial<State>),
      upsertQuestion: (q) =>
        set((s) => {
          const exists = s.questions.some((x) => x.id === q.id);
          return { questions: exists ? s.questions.map((x) => (x.id === q.id ? q : x)) : [q, ...s.questions] };
        }),
      deleteQuestion: (id) => set((s) => ({ questions: s.questions.filter((q) => q.id !== id) })),
      importQuestions: (qs) => set((s) => ({ questions: [...qs, ...s.questions] })),
      setQuestionStatus: (ids, status) => set((s) => ({ questions: s.questions.map((q) => (ids.includes(q.id) ? { ...q, status } : q)) })),
      replyTicket: (id, text) =>
        set((s) => ({
          tickets: s.tickets.map((t) =>
            t.id === id ? { ...t, status: t.status === "open" ? "in-progress" : t.status, messages: [...t.messages, { from: "admin", text, at: new Date().toISOString() }] } : t,
          ),
        })),
      log: (action, target) =>
        set((s) => ({ audit: [{ id: uid("au"), actor: "Admin · শামীম", action, target, at: new Date().toISOString() }, ...s.audit].slice(0, 60) })),
    }),
    {
      name: "prostuti-demo-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

/* ───────────────────────── Selectors / derived helpers ───────────────────────── */

export function computeStreak(log: Record<string, number>) {
  let d = today();
  if ((log[d] ?? 0) < 15) d = addDays(d, -1);
  let n = 0;
  while ((log[d] ?? 0) >= 15) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export function usePlan() {
  const plans = useStore((s) => s.plans);
  const sub = useStore((s) => s.subscription);
  return plans.find((p) => p.id === sub.plan) ?? plans[0];
}
