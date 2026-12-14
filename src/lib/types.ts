export type PublishStatus = "published" | "draft";
export type Difficulty = "easy" | "medium" | "hard";
export type QuestionKind = "concept" | "calc" | "fact";
export type QuestionStatus = "published" | "review" | "draft";
export type PlanId = "free" | "standard" | "premium";
export type Billing = "monthly" | "yearly";
export type ErrorType = "conceptual" | "calculation" | "memory" | "careless";
export type MistakeStatus = "new" | "revising" | "understood";
export type LessonType = "lesson" | "example" | "oneshot" | "book";

export interface Subject {
  id: string;
  name: string;
  nameEn: string;
  paper?: string;
  icon: string; // lucide icon key
  color: string; // css var e.g. var(--c1)
  level: string;
  status: PublishStatus;
}

export interface Chapter {
  id: string;
  subjectId: string;
  order: number;
  name: string;
  summary: string;
  status: PublishStatus;
}

export interface Topic {
  id: string;
  chapterId: string;
  subjectId: string;
  name: string;
  status: PublishStatus;
}

export interface LessonBlock {
  type: "h2" | "h3" | "p" | "list" | "formula" | "note" | "example";
  text?: string;
  items?: string[];
  title?: string;
}

export interface Lesson {
  id: string;
  subjectId: string;
  chapterId: string;
  topicId?: string;
  title: string;
  type: LessonType;
  minutes: number;
  hasAudio: boolean;
  audioMinutes?: number;
  blocks: LessonBlock[];
  status: PublishStatus;
  updatedAt: string;
}

export interface Question {
  id: string;
  subjectId: string;
  chapterId: string;
  topicId: string;
  level: string;
  text: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty: Difficulty;
  kind: QuestionKind;
  status: QuestionStatus;
  createdAt: string;
}

export interface ModelTest {
  id: string;
  title: string;
  subjectId: string;
  chapterIds: string[];
  questionIds: string[];
  durationMin: number;
  scheduledAt: string; // ISO date
  status: "draft" | "scheduled" | "published" | "closed";
  answerRelease: "instant" | "after-close";
  attempts: number;
}

export interface ExamConfig {
  subjectId: string;
  chapterId: string | "all";
  topicId: string | "all";
  difficulty: Difficulty | "all";
  count: number;
  durationMin: number;
  title?: string;
  modelTestId?: string;
  fromMistakes?: boolean;
}

export interface ActiveExam {
  id: string;
  title: string;
  config: ExamConfig;
  questionIds: string[];
  answers: Record<string, number>;
  marked: string[];
  timeOnQuestion: Record<string, number>;
  current: number;
  startedAt: number;
  endsAt: number;
  poolShortage: boolean;
  lastSavedAt: number;
  enteredAt: number;
}

export interface AttemptItem {
  questionId: string;
  selected: number | null;
  correct: boolean;
  seconds: number;
}

export interface ExamAttempt {
  id: string;
  title: string;
  subjectId: string;
  config: ExamConfig;
  items: AttemptItem[];
  score: number;
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
  accuracy: number; // 0-100, over attempted
  secondsSpent: number;
  submittedAt: string;
  auto?: boolean;
}

export interface Mistake {
  id: string;
  questionId: string;
  attemptId: string;
  selected: number | null;
  errorType: ErrorType;
  status: MistakeStatus;
  addedAt: string;
  retries: number;
}

export interface StudyTask {
  id: string;
  title: string;
  subjectId: string;
  chapterId?: string;
  kind: "read" | "practice" | "revision" | "exam";
  date: string; // yyyy-mm-dd
  start: string; // HH:mm
  minutes: number;
  done: boolean;
  rescheduledFrom?: string;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  lessonId?: string;
  subjectId?: string;
  updatedAt: string;
  color: "default" | "primary" | "success" | "warning";
}

export interface Bookmark {
  id: string;
  kind: "lesson" | "question";
  refId: string;
  addedAt: string;
}

export interface ChatSource {
  type: "lesson" | "faq" | "question";
  title: string;
  ref: string;
  href?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  at: string;
  mode?: "approved" | "fallback" | "safety" | "limit";
  sources?: ChatSource[];
  feedback?: "up" | "down";
  tokens?: number;
}

export interface Conversation {
  id: string;
  title: string;
  subjectId: string | "general";
  messages: ChatMessage[];
  updatedAt: string;
}

export interface PostComment {
  id: string;
  author: string;
  text: string;
  at: string;
}

export type ReactionKey = "like" | "insightful" | "celebrate";

export interface Post {
  id: string;
  author: string;
  authorId: string;
  institution: string;
  type: "study" | "progress" | "achievement" | "question";
  subjectId?: string;
  text: string;
  stat?: { label: string; value: string };
  createdAt: string;
  reactions: Record<ReactionKey, number>;
  myReaction?: ReactionKey;
  comments: PostComment[];
  status: "published" | "reported" | "removed";
  reports: { reason: string; by: string; at: string }[];
}

export interface AppNotification {
  id: string;
  type: "reminder" | "streak" | "expiry" | "exam" | "community" | "system";
  title: string;
  body: string;
  at: string;
  read: boolean;
  href?: string;
}

export interface StudentProfile {
  name: string;
  firstName: string;
  email: string;
  phone: string;
  institution: string;
  className: string;
  group: string;
  board: string;
  examDate: string;
  target: string;
  dailyMinutes: number;
}

export interface PlanDef {
  id: PlanId;
  name: string;
  nameEn: string;
  tagline: string;
  monthly: number;
  yearly: number;
  examsPerDay: number;
  aiPerDay: number;
  contentAccess: "limited" | "full";
  audio: boolean;
  oneShot: boolean;
  reports: "basic" | "detailed";
  active: boolean;
}

export interface Subscription {
  plan: PlanId;
  billing: Billing;
  startedAt: string;
  expiresAt: string;
  autoRenew: boolean;
  source: "demo" | "manual";
}

export interface AdminStudent {
  id: string;
  name: string;
  email: string;
  phone: string;
  className: string;
  group: string;
  board: string;
  institution: string;
  plan: PlanId;
  planExpires: string;
  status: "active" | "suspended" | "pending";
  joinedAt: string;
  lastActive: string;
  streak: number;
  accuracy: number;
  exams: number;
  aiUsed: number;
  studyHours: number;
  manualAccess?: boolean;
}

export interface Ticket {
  id: string;
  subject: string;
  studentId: string;
  studentName: string;
  category: "account" | "payment" | "content" | "exam" | "technical";
  priority: "low" | "medium" | "high";
  status: "open" | "in-progress" | "resolved";
  createdAt: string;
  messages: { from: "student" | "admin"; text: string; at: string }[];
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string;
}
