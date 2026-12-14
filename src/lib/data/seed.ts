import type {
  AdminStudent,
  AppNotification,
  AuditLog,
  Conversation,
  ExamAttempt,
  Mistake,
  Note,
  PlanDef,
  Post,
  StudentProfile,
  StudyTask,
  Subscription,
  Ticket,
  Bookmark,
} from "../types";
import { addDays, hoursAgo, isoDate } from "../utils";
import { QUESTIONS } from "./questions";

export const PLANS: PlanDef[] = [
  { id: "free", name: "ফ্রি", nameEn: "Free", tagline: "শুরু করার জন্য যথেষ্ট", monthly: 0, yearly: 0, examsPerDay: 2, aiPerDay: 10, contentAccess: "limited", audio: false, oneShot: false, reports: "basic", active: true },
  { id: "standard", name: "স্ট্যান্ডার্ড", nameEn: "Standard", tagline: "নিয়মিত প্রস্তুতির জন্য", monthly: 299, yearly: 2990, examsPerDay: 10, aiPerDay: 40, contentAccess: "full", audio: true, oneShot: true, reports: "detailed", active: true },
  { id: "premium", name: "প্রিমিয়াম", nameEn: "Premium", tagline: "পূর্ণ প্রস্তুতি, সর্বোচ্চ সীমা", monthly: 549, yearly: 5490, examsPerDay: 25, aiPerDay: 100, contentAccess: "full", audio: true, oneShot: true, reports: "detailed", active: true },
];

/** In the Free plan only the first N chapters of each subject are unlocked. */
export const FREE_CHAPTERS_PER_SUBJECT = 2;

export const DEFAULT_PROFILE: StudentProfile = {
  name: "কামরুল হাসান",
  firstName: "কামরুল",
  email: "kamrul.student@example.com",
  phone: "01712-345678",
  institution: "ঢাকা কলেজ",
  className: "HSC ২য় বর্ষ",
  group: "বিজ্ঞান",
  board: "ঢাকা",
  examDate: "2027-04-20",
  target: "GPA 5.00",
  dailyMinutes: 180,
};

export function seedSubscription(today: string): Subscription {
  return { plan: "standard", billing: "monthly", startedAt: addDays(today, -18), expiresAt: addDays(today, 12), autoRenew: false, source: "demo" };
}

export function seedTasks(today: string): StudyTask[] {
  const t = (id: string, d: number, start: string, minutes: number, title: string, subjectId: string, chapterId: string, kind: StudyTask["kind"], done = false): StudyTask => ({
    id, date: addDays(today, d), start, minutes, title, subjectId, chapterId, kind, done,
  });
  return [
    // missed (yesterday / day before)
    t("t-m1", -2, "19:00", 45, "ভেক্টরের ডট ও ক্রস গুণন অনুশীলন", "physics", "p2", "practice"),
    t("t-m2", -1, "20:00", 40, "রাসায়নিক সাম্যাবস্থা রিভিশন", "chemistry", "c4", "revision"),
    t("t-y1", -1, "17:00", 50, "সরলরেখা: ঢাল ও সমীকরণ পড়া", "higher-math", "m2", "read", true),
    t("t-y2", -2, "18:00", 30, "কোষ অঙ্গাণু MCQ", "biology", "b1", "practice", true),
    // today
    t("t-1", 0, "07:00", 45, "নিউটনের গতিসূত্র: পাঠ ও উদাহরণ", "physics", "p4", "read", true),
    t("t-2", 0, "16:00", 30, "কোয়ান্টাম সংখ্যা — ২০টি MCQ", "chemistry", "c2", "practice"),
    t("t-3", 0, "18:30", 40, "অন্তরীকরণ: শৃঙ্খল নিয়ম অনুশীলন", "higher-math", "m4", "practice"),
    t("t-4", 0, "20:30", 25, "মাইটোসিস — Mistake Book রিভিশন", "biology", "b2", "revision"),
    // upcoming
    t("t-5", 1, "07:00", 45, "প্রক্ষেপক গতি: সূত্র ও গাণিতিক সমস্যা", "physics", "p3", "read"),
    t("t-6", 1, "17:00", 30, "রসায়ন মডেল টেস্ট ০১", "chemistry", "c2", "exam"),
    t("t-7", 1, "20:00", 30, "Prepositions practice set", "english", "en2", "practice"),
    t("t-8", 2, "18:00", 50, "বৃত্তের সমীকরণ পড়া", "higher-math", "m3", "read"),
    t("t-9", 2, "20:00", 30, "অপরিচিতা — মূলভাব ও চরিত্র", "bangla", "bn1", "read"),
    t("t-10", 3, "18:00", 45, "কাজ-শক্তি উপপাদ্য অনুশীলন", "physics", "p5", "practice"),
    t("t-11", 4, "19:00", 40, "এনজাইম ও কার্বোহাইড্রেট পড়া", "biology", "b3", "read"),
    t("t-12", 5, "17:30", 60, "সাপ্তাহিক সমন্বিত রিভিশন", "physics", "p4", "revision"),
  ];
}

/** Minutes studied per day for the last 35 days (drives streak, heatmap & weekly chart). */
export function seedStudyLog(today: string): Record<string, number> {
  const pattern = [150, 95, 180, 120, 0, 140, 210, 165, 130, 0, 175, 190, 145, 160, 120, 185, 200, 150, 170, 135, 160, 180, 195, 140, 155, 175, 165, 120, 185, 150, 170, 160, 145, 190];
  const log: Record<string, number> = {};
  pattern.forEach((m, i) => {
    log[addDays(today, -(pattern.length - i))] = m;
  });
  log[today] = 45;
  return log;
}

export function seedCompletedLessons(): string[] {
  return [
    "p1-t1-lesson", "p1-t2-lesson", "p1-t3-lesson", "p1-oneshot", "p2-t1-lesson", "p2-t2-lesson", "p3-t1-lesson", "p3-t2-lesson", "p4-t1-lesson",
    "c1-t1-lesson", "c1-t2-lesson", "c2-t1-lesson", "c2-t2-lesson",
    "m1-t1-lesson", "m1-t2-lesson", "m2-t1-lesson",
    "b1-t1-lesson", "b1-t2-lesson", "b1-oneshot", "b2-t1-lesson",
    "bn1-t1-lesson", "en1-t1-lesson", "en2-t1-lesson",
  ];
}

function mkAttempt(id: string, title: string, subjectId: string, qids: string[], wrong: number[], skipped: number[], daysAgo: number, secs: number, today: string): ExamAttempt {
  const items = qids.map((qid, i) => {
    const q = QUESTIONS.find((x) => x.id === qid)!;
    const isSkip = skipped.includes(i);
    const isWrong = wrong.includes(i);
    const selected = isSkip ? null : isWrong ? (q.answer + 1) % 4 : q.answer;
    return { questionId: qid, selected, correct: !isSkip && !isWrong, seconds: Math.round(secs / qids.length) + ((i * 7) % 11) - 5 };
  });
  const correct = items.filter((x) => x.correct).length;
  const skippedN = items.filter((x) => x.selected === null).length;
  const wrongN = items.length - correct - skippedN;
  const attempted = items.length - skippedN;
  return {
    id, title, subjectId,
    config: { subjectId, chapterId: "all", topicId: "all", difficulty: "all", count: qids.length, durationMin: Math.ceil(qids.length * 1.2) },
    items, score: correct, total: items.length, correct, wrong: wrongN, skipped: skippedN,
    accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
    secondsSpent: secs,
    submittedAt: `${addDays(today, -daysAgo)}T${String(17 + (daysAgo % 4)).padStart(2, "0")}:20:00`,
  };
}

export function seedAttempts(today: string): ExamAttempt[] {
  return [
    mkAttempt("a-01", "পদার্থবিজ্ঞান — গতিবিদ্যা প্র্যাকটিস", "physics", ["q-p08", "q-p09", "q-p10", "q-p11", "q-p12"], [1, 3, 4], [], 20, 330, today),
    mkAttempt("a-02", "রসায়ন — গুণগত রসায়ন", "chemistry", ["q-c01", "q-c02", "q-c03", "q-c04", "q-c05", "q-c06"], [2, 3], [5], 17, 410, today),
    mkAttempt("a-03", "উচ্চতর গণিত — ম্যাট্রিক্স", "higher-math", ["q-m01", "q-m02", "q-m03"], [2], [], 15, 200, today),
    mkAttempt("a-04", "জীববিজ্ঞান — কোষ", "biology", ["q-b01", "q-b02", "q-b03", "q-b04"], [3], [], 12, 180, today),
    mkAttempt("a-05", "পদার্থবিজ্ঞান — নিউটনিয়ান বলবিদ্যা", "physics", ["q-p01", "q-p03", "q-p04", "q-p05", "q-p06", "q-p07", "q-p22"], [1, 3, 5], [], 9, 520, today),
    mkAttempt("a-06", "রসায়ন — বন্ধন ও সাম্যাবস্থা", "chemistry", ["q-c07", "q-c08", "q-c09", "q-c10", "q-c11"], [3, 4], [], 6, 380, today),
    mkAttempt("a-07", "উচ্চতর গণিত — অন্তরীকরণ", "higher-math", ["q-m09", "q-m10", "q-m11", "q-m12", "q-m04", "q-m05"], [3, 5], [], 4, 450, today),
    mkAttempt("a-08", "পদার্থবিজ্ঞান মডেল টেস্ট ০১ — বলবিদ্যা", "physics", ["q-p01", "q-p03", "q-p04", "q-p05", "q-p06", "q-p07", "q-p08", "q-p09", "q-p10", "q-p11"], [3, 6], [], 2, 640, today),
    mkAttempt("a-09", "জীববিজ্ঞান — কোষ বিভাজন", "biology", ["q-b05", "q-b06", "q-b07", "q-b08", "q-b09"], [2], [], 1, 260, today),
  ];
}

export function seedMistakes(attempts: ExamAttempt[]): Mistake[] {
  const types: Mistake["errorType"][] = ["conceptual", "calculation", "memory", "careless"];
  const statuses: Mistake["status"][] = ["new", "revising", "new", "understood", "new", "revising"];
  const seen = new Set<string>();
  const out: Mistake[] = [];
  attempts.forEach((a) =>
    a.items.forEach((it) => {
      if (it.correct || it.selected === null || seen.has(it.questionId)) return;
      seen.add(it.questionId);
      const q = QUESTIONS.find((x) => x.id === it.questionId)!;
      const errorType = q.kind === "calc" ? "calculation" : q.kind === "fact" ? "memory" : out.length % 3 === 2 ? "careless" : types[0];
      out.push({ id: `mk-${it.questionId}`, questionId: it.questionId, attemptId: a.id, selected: it.selected, errorType, status: statuses[out.length % statuses.length], addedAt: a.submittedAt, retries: out.length % 3 });
    }),
  );
  return out;
}

export function seedNotes(today: string): Note[] {
  return [
    { id: "n-1", title: "F = ma — মনে রাখার বিষয়", body: "নিট বল নিতে হবে, প্রযুক্ত বল নয়। ঘর্ষণ থাকলে আগে বিয়োগ করব। একক: N = kg·m/s²।", lessonId: "p4-t1-lesson", subjectId: "physics", updatedAt: `${today}T07:40:00`, color: "primary" },
    { id: "n-2", title: "Cr ও Cu এর ব্যতিক্রমী বিন্যাস", body: "Cr: [Ar] 3d⁵ 4s¹\nCu: [Ar] 3d¹⁰ 4s¹\nকারণ: অর্ধপূর্ণ ও পূর্ণ d উপস্তর বেশি স্থিতিশীল।", lessonId: "c2-t3-lesson", subjectId: "chemistry", updatedAt: `${addDays(today, -2)}T21:10:00`, color: "success" },
    { id: "n-3", title: "লম্ব রেখার শর্ত", body: "m₁ × m₂ = −১। সমান্তরাল হলে m₁ = m₂। পরীক্ষায় প্রায়ই আসে!", lessonId: "m2-t1-lesson", subjectId: "higher-math", updatedAt: `${addDays(today, -4)}T19:05:00`, color: "warning" },
    { id: "n-4", title: "সাপ্তাহিক লক্ষ্য", body: "এই সপ্তাহে পদার্থবিজ্ঞানের ৪র্থ অধ্যায় শেষ করব এবং অন্তত ২টি মডেল টেস্ট দেব।", updatedAt: `${addDays(today, -5)}T08:00:00`, color: "default" },
  ];
}

export function seedBookmarks(today: string): Bookmark[] {
  return [
    { id: "bm-1", kind: "lesson", refId: "p3-t2-lesson", addedAt: `${addDays(today, -3)}T10:00:00` },
    { id: "bm-2", kind: "lesson", refId: "c2-oneshot", addedAt: `${addDays(today, -5)}T10:00:00` },
    { id: "bm-3", kind: "question", refId: "q-p18", addedAt: `${addDays(today, -1)}T10:00:00` },
    { id: "bm-4", kind: "question", refId: "q-c11", addedAt: `${addDays(today, -6)}T10:00:00` },
  ];
}

export function seedConversations(today: string): Conversation[] {
  return [
    {
      id: "cv-1", title: "প্রক্ষেপক গতির পাল্লা", subjectId: "physics", updatedAt: `${addDays(today, -1)}T21:15:00`,
      messages: [
        { id: "m1", role: "user", text: "প্রক্ষেপকের পাল্লা কখন সর্বোচ্চ হয়?", at: `${addDays(today, -1)}T21:14:00` },
        { id: "m2", role: "assistant", mode: "approved", tokens: 212, at: `${addDays(today, -1)}T21:14:10`, text: "প্রক্ষেপকের অনুভূমিক পাল্লা R = u² sin 2θ / g।\n\n- sin 2θ এর সর্বোচ্চ মান ১, যখন 2θ = 90°\n- অর্থাৎ **θ = 45°** কোণে নিক্ষেপ করলে পাল্লা সর্বোচ্চ হয়\n- তখন Rmax = u² / g\n\nমনে রাখুন: θ ও (90° − θ) কোণে পাল্লা সমান হয়।", sources: [{ type: "lesson", title: "প্রক্ষেপক গতি", ref: "পদার্থবিজ্ঞান · অধ্যায় ৩", href: "/dashboard/lessons/p3-t2-lesson" }] },
      ],
    },
    {
      id: "cv-2", title: "মাইটোসিস বনাম মিয়োসিস", subjectId: "biology", updatedAt: `${addDays(today, -3)}T19:40:00`,
      messages: [
        { id: "m1", role: "user", text: "মাইটোসিস আর মিয়োসিসের মূল পার্থক্য কী?", at: `${addDays(today, -3)}T19:39:00` },
        { id: "m2", role: "assistant", mode: "approved", tokens: 260, at: `${addDays(today, -3)}T19:39:12`, feedback: "up", text: "মূল পার্থক্যগুলো:\n\n- **অপত্য কোষ:** মাইটোসিসে ২টি, মিয়োসিসে ৪টি\n- **ক্রোমোজোম সংখ্যা:** মাইটোসিসে অপরিবর্তিত, মিয়োসিসে অর্ধেক হয়\n- **ক্রসিং ওভার:** শুধু মিয়োসিসে (প্যাকাইটিন উপধাপে)\n- **স্থান:** মাইটোসিস দেহকোষে, মিয়োসিস জনন কোষে", sources: [{ type: "lesson", title: "মাইটোসিস", ref: "জীববিজ্ঞান · অধ্যায় ২", href: "/dashboard/lessons/b2-t1-lesson" }, { type: "lesson", title: "মিয়োসিস", ref: "জীববিজ্ঞান · অধ্যায় ২", href: "/dashboard/lessons/b2-t2-lesson" }] },
      ],
    },
  ];
}

export function seedPosts(): Post[] {
  return [
    { id: "po-1", author: "নুসরাত জাহান", authorId: "s-004", institution: "হলিক্রস কলেজ", type: "achievement", subjectId: "chemistry", text: "টানা ৩০ দিনের স্টাডি স্ট্রিক পূর্ণ হলো! 🎉 প্রথম সপ্তাহটাই কঠিন ছিল, এরপর অভ্যাস হয়ে গেছে। সবাইকে বলব—ছোট লক্ষ্য দিয়ে শুরু করুন।", stat: { label: "স্টাডি স্ট্রিক", value: "৩০ দিন" }, createdAt: hoursAgo(2), reactions: { like: 48, insightful: 6, celebrate: 31 }, comments: [{ id: "c1", author: "রাফি আহমেদ", text: "অভিনন্দন! আমি এখন ১২ দিনে আছি 💪", at: hoursAgo(1.5) }, { id: "c2", author: "তানভীর ইসলাম", text: "দারুণ! কোন সময়ে পড়েন সাধারণত?", at: hoursAgo(1) }], status: "published", reports: [] },
    { id: "po-2", author: "রাফি আহমেদ", authorId: "s-002", institution: "নটর ডেম কলেজ", type: "study", subjectId: "physics", text: "প্রক্ষেপক গতির অঙ্কে একটা ট্রিক: আগে অনুভূমিক আর উল্লম্ব গতি আলাদা টেবিলে লিখে ফেলুন। u cos θ সবসময় ধ্রুব—এটা মাথায় রাখলে অর্ধেক অঙ্ক সহজ হয়ে যায়।", createdAt: hoursAgo(5), reactions: { like: 62, insightful: 40, celebrate: 3 }, comments: [{ id: "c1", author: "সাদিয়া আক্তার", text: "এটা খুব কাজে লাগলো, ধন্যবাদ!", at: hoursAgo(4) }], status: "published", reports: [] },
    { id: "po-3", author: "সাদিয়া আক্তার", authorId: "s-006", institution: "ভিকারুননিসা নূন কলেজ", type: "progress", subjectId: "higher-math", text: "এই সপ্তাহে অন্তরীকরণের নির্ভুলতা ৫৫% থেকে ৭৮%-এ তুলেছি। Mistake Book থেকে প্রতিদিন ১০টা ভুল প্রশ্ন আবার সমাধান করাই মূল কৌশল ছিল।", stat: { label: "নির্ভুলতা", value: "৫৫% → ৭৮%" }, createdAt: hoursAgo(9), reactions: { like: 35, insightful: 22, celebrate: 14 }, comments: [], status: "published", reports: [] },
    { id: "po-4", author: "তানভীর ইসলাম", authorId: "s-003", institution: "রাজশাহী কলেজ", type: "question", subjectId: "chemistry", text: "Cr আর Cu এর ইলেকট্রন বিন্যাস ব্যতিক্রমী কেন হয়—কেউ সহজ করে বোঝাতে পারবেন?", createdAt: hoursAgo(20), reactions: { like: 12, insightful: 4, celebrate: 0 }, comments: [{ id: "c1", author: "নুসরাত জাহান", text: "অর্ধপূর্ণ (d⁵) আর পূর্ণ (d¹⁰) উপস্তর বেশি স্থিতিশীল, তাই 4s থেকে একটা ইলেকট্রন 3d তে চলে যায়।", at: hoursAgo(18) }], status: "published", reports: [] },
    { id: "po-5", author: "মাহমুদুল হক", authorId: "s-011", institution: "চট্টগ্রাম কলেজ", type: "study", subjectId: "biology", text: "সবাই আমার টেলিগ্রাম গ্রুপে জয়েন করো, ওখানে প্রশ্ন ফাঁস পাওয়া যাবে!!! লিংক প্রোফাইলে", createdAt: hoursAgo(26), reactions: { like: 1, insightful: 0, celebrate: 0 }, comments: [], status: "reported", reports: [{ reason: "স্প্যাম বা বিজ্ঞাপন", by: "নুসরাত জাহান", at: hoursAgo(25) }, { reason: "ভুল বা বিভ্রান্তিকর তথ্য", by: "রাফি আহমেদ", at: hoursAgo(24) }] },
    { id: "po-6", author: "ফারিহা রহমান", authorId: "s-008", institution: "সিলেট এমসি কলেজ", type: "achievement", subjectId: "physics", text: "পদার্থবিজ্ঞান মডেল টেস্ট ০১-এ ১০-এ ১০ পেয়েছি! নিউটনের সূত্রের লেসনটা দুবার পড়েছিলাম।", stat: { label: "মডেল টেস্ট স্কোর", value: "১০/১০" }, createdAt: hoursAgo(30), reactions: { like: 71, insightful: 5, celebrate: 52 }, comments: [], status: "published", reports: [] },
    { id: "po-7", author: "আরিফ হোসেন", authorId: "s-014", institution: "খুলনা সরকারি কলেজ", type: "study", subjectId: "english", text: "তোমরা সবাই বোকা, এই প্ল্যাটফর্মে পড়ে কিছু হবে না।", createdAt: hoursAgo(40), reactions: { like: 0, insightful: 0, celebrate: 0 }, comments: [], status: "removed", reports: [{ reason: "অসম্মানজনক বা আপত্তিকর", by: "ফারিহা রহমান", at: hoursAgo(39) }] },
  ];
}

export function seedNotifications(): AppNotification[] {
  return [
    { id: "nt-1", type: "reminder", title: "আজকের মিশন বাকি আছে", body: "কোয়ান্টাম সংখ্যা — ২০টি MCQ বিকেল ৪টায় নির্ধারিত।", at: hoursAgo(1), read: false, href: "/dashboard/study-plan" },
    { id: "nt-2", type: "streak", title: "🔥 ১৪ দিনের স্ট্রিক চলছে!", body: "আজ অন্তত ১৫ মিনিট পড়লে স্ট্রিক অটুট থাকবে।", at: hoursAgo(3), read: false, href: "/dashboard" },
    { id: "nt-3", type: "exam", title: "নতুন মডেল টেস্ট প্রকাশিত", body: "রসায়ন মডেল টেস্ট ০১ — গুণগত রসায়ন এখন দেওয়া যাবে।", at: hoursAgo(6), read: false, href: "/dashboard/exams" },
    { id: "nt-4", type: "expiry", title: "মেম্বারশিপের মেয়াদ শেষ হচ্ছে", body: "আপনার স্ট্যান্ডার্ড প্ল্যানের মেয়াদ ১২ দিন পর শেষ হবে।", at: hoursAgo(20), read: true, href: "/dashboard/membership" },
    { id: "nt-5", type: "community", title: "আপনার পোস্টে নতুন মন্তব্য", body: "রাফি আহমেদ আপনার পোস্টে মন্তব্য করেছেন।", at: hoursAgo(26), read: true, href: "/dashboard/community" },
    { id: "nt-6", type: "reminder", title: "মিস হওয়া টাস্ক", body: "গতকালের ‘রাসায়নিক সাম্যাবস্থা রিভিশন’ সম্পন্ন হয়নি। পুনঃনির্ধারণ করুন।", at: hoursAgo(30), read: true, href: "/dashboard/study-plan" },
    { id: "nt-7", type: "system", title: "নতুন কনটেন্ট যুক্ত হয়েছে", body: "জীববিজ্ঞান অধ্যায় ২-এ One Shot কনটেন্ট ও অডিও যুক্ত হয়েছে।", at: hoursAgo(50), read: true, href: "/dashboard/subjects/biology" },
  ];
}

/* ─────────────────────────── Admin data ─────────────────────────── */

const NAMES = [
  "কামরুল হাসান", "রাফি আহমেদ", "তানভীর ইসলাম", "নুসরাত জাহান", "মেহেদী হাসান", "সাদিয়া আক্তার", "ইমরান খান", "ফারিহা রহমান",
  "সাকিব আল মামুন", "জান্নাতুল ফেরদৌস", "মাহমুদুল হক", "তাসনিম আরা", "রিয়াদ চৌধুরী", "আরিফ হোসেন", "সুমাইয়া ইসলাম", "নাফিস ইকবাল",
  "মারিয়া সুলতানা", "শাহরিয়ার কবির", "লামিয়া হক", "আবির রহমান", "তাহমিদ হাসান", "রুবাইয়া জামান", "সিয়াম আহমেদ", "অনন্যা দাস",
];
const EN_NAMES = ["kamrul", "rafi", "tanvir", "nusrat", "mehedi", "sadia", "imran", "fariha", "sakib", "jannatul", "mahmudul", "tasnim", "riyad", "arif", "sumaiya", "nafis", "maria", "shahriar", "lamia", "abir", "tahmid", "rubaiya", "siam", "ananya"];
const INSTITUTIONS = ["ঢাকা কলেজ", "নটর ডেম কলেজ", "রাজশাহী কলেজ", "হলিক্রস কলেজ", "আদমজী ক্যান্টনমেন্ট কলেজ", "ভিকারুননিসা নূন কলেজ", "সিটি কলেজ", "সিলেট এমসি কলেজ", "চট্টগ্রাম কলেজ", "খুলনা সরকারি কলেজ"];
const BOARDS = ["ঢাকা", "রাজশাহী", "চট্টগ্রাম", "সিলেট", "খুলনা", "কুমিল্লা"];

export function seedAdminStudents(today: string): AdminStudent[] {
  return NAMES.map((name, i) => {
    const plan = (["standard", "free", "premium", "standard", "free", "premium", "free", "standard"] as const)[i % 8];
    const status: AdminStudent["status"] = i === 13 ? "suspended" : i === 21 || i === 23 ? "pending" : "active";
    return {
      id: `s-${String(i + 1).padStart(3, "0")}`,
      name,
      email: `${EN_NAMES[i]}${i + 1}@example.com`,
      phone: `01${(7 + (i % 3)).toString()}${String(10000000 + i * 734211).slice(0, 8)}`,
      className: i % 3 === 0 ? "HSC ১ম বর্ষ" : "HSC ২য় বর্ষ",
      group: i % 5 === 4 ? "মানবিক" : i % 7 === 6 ? "ব্যবসায় শিক্ষা" : "বিজ্ঞান",
      board: BOARDS[i % BOARDS.length],
      institution: INSTITUTIONS[i % INSTITUTIONS.length],
      plan,
      planExpires: plan === "free" ? "—" : addDays(today, ((i * 17) % 60) - 6),
      status,
      joinedAt: addDays(today, -((i * 13) % 120) - 5),
      lastActive: addDays(today, -((i * 3) % 9)),
      streak: (i * 7) % 31,
      accuracy: 48 + ((i * 11) % 45),
      exams: 4 + ((i * 9) % 60),
      aiUsed: (i * 23) % 140,
      studyHours: 12 + ((i * 19) % 110),
      manualAccess: i === 5,
    };
  });
}

export function seedTickets(): Ticket[] {
  return [
    { id: "TK-1042", subject: "মডেল টেস্ট সাবমিট করার পর ফলাফল দেখাচ্ছে না", studentId: "s-003", studentName: "তানভীর ইসলাম", category: "exam", priority: "high", status: "open", createdAt: hoursAgo(3), messages: [{ from: "student", text: "রসায়ন মডেল টেস্ট সাবমিট করার পর লোডিং হচ্ছে, ফলাফল আসছে না। ইন্টারনেট সংযোগ ঠিক ছিল।", at: hoursAgo(3) }] },
    { id: "TK-1041", subject: "প্ল্যান আপগ্রেড করতে চাই", studentId: "s-005", studentName: "মেহেদী হাসান", category: "payment", priority: "medium", status: "in-progress", createdAt: hoursAgo(12), messages: [{ from: "student", text: "ফ্রি থেকে প্রিমিয়ামে যেতে চাই। কীভাবে পেমেন্ট করব?", at: hoursAgo(12) }, { from: "admin", text: "ধন্যবাদ! অনলাইন পেমেন্ট গেটওয়ে অনুমোদনের পর চালু হবে। আপাতত আমরা ম্যানুয়াল অ্যাক্সেস দিতে পারি।", at: hoursAgo(10) }] },
    { id: "TK-1040", subject: "জীববিজ্ঞান অধ্যায় ২ এর অডিও চলছে না", studentId: "s-010", studentName: "জান্নাতুল ফেরদৌস", category: "content", priority: "medium", status: "open", createdAt: hoursAgo(20), messages: [{ from: "student", text: "মোবাইলে অডিও প্লে বাটনে চাপলে কিছু হচ্ছে না।", at: hoursAgo(20) }] },
    { id: "TK-1039", subject: "পাসওয়ার্ড রিসেট ইমেইল পাচ্ছি না", studentId: "s-016", studentName: "নাফিস ইকবাল", category: "account", priority: "low", status: "resolved", createdAt: hoursAgo(48), messages: [{ from: "student", text: "রিসেট লিংক আসছে না।", at: hoursAgo(48) }, { from: "admin", text: "স্প্যাম ফোল্ডার চেক করুন। আমরা নতুন লিংক পাঠিয়েছি।", at: hoursAgo(46) }, { from: "student", text: "পেয়েছি, ধন্যবাদ!", at: hoursAgo(45) }] },
    { id: "TK-1038", subject: "একটি MCQ এর উত্তর ভুল মনে হচ্ছে", studentId: "s-002", studentName: "রাফি আহমেদ", category: "content", priority: "high", status: "in-progress", createdAt: hoursAgo(60), messages: [{ from: "student", text: "প্রশ্ন q-p21: 0.00450 এ উল্লেখযোগ্য অঙ্ক ৩টি হবে, ব্যাখ্যাটা আরও পরিষ্কার করা দরকার।", at: hoursAgo(60) }] },
    { id: "TK-1037", subject: "অ্যাপ ইনস্টল অপশন দেখা যাচ্ছে না", studentId: "s-019", studentName: "লামিয়া হক", category: "technical", priority: "low", status: "resolved", createdAt: hoursAgo(90), messages: [{ from: "student", text: "আইফোনে ইনস্টল বাটন নেই।", at: hoursAgo(90) }, { from: "admin", text: "Safari তে Share → Add to Home Screen ব্যবহার করুন।", at: hoursAgo(88) }] },
  ];
}

export function seedAiDaily(today: string) {
  return Array.from({ length: 14 }, (_, i) => {
    const date = addDays(today, i - 13);
    const requests = 420 + ((i * 53) % 210) + i * 12;
    const approved = Math.round(requests * (0.62 + ((i * 3) % 10) / 100));
    const tokens = requests * (380 + ((i * 29) % 90));
    return { date, requests, approved, fallback: requests - approved, tokens, cost: +(tokens * 0.0000009 * 120).toFixed(2) };
  });
}

export function seedSignups(today: string) {
  return Array.from({ length: 14 }, (_, i) => ({
    date: addDays(today, i - 13),
    signups: 6 + ((i * 7) % 9) + Math.floor(i / 3),
    active: 118 + ((i * 13) % 37) + i * 3,
  }));
}

export function seedAudit(): AuditLog[] {
  return [
    { id: "au-1", actor: "Admin · শামীম", action: "প্রশ্ন প্রকাশ", target: "q-m12 (উচ্চতর গণিত)", at: hoursAgo(1) },
    { id: "au-2", actor: "Admin · শামীম", action: "মডেল টেস্ট সময়সূচি", target: "উচ্চতর গণিত সাপ্তাহিক টেস্ট", at: hoursAgo(4) },
    { id: "au-3", actor: "Moderator · রুমানা", action: "পোস্ট সরানো", target: "po-7 (কমিউনিটি)", at: hoursAgo(38) },
    { id: "au-4", actor: "Admin · শামীম", action: "ম্যানুয়াল অ্যাক্সেস", target: "সাদিয়া আক্তার → প্রিমিয়াম", at: hoursAgo(52) },
    { id: "au-5", actor: "Content · মাহফুজ", action: "CSV ইমপোর্ট", target: "৪২টি প্রশ্ন (রসায়ন)", at: hoursAgo(75) },
    { id: "au-6", actor: "Admin · শামীম", action: "AI সীমা পরিবর্তন", target: "ফ্রি প্ল্যান: ১০/দিন", at: hoursAgo(120) },
  ];
}

export const TODAY_ISO = () => isoDate();
