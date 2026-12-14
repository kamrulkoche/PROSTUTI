import type { ChatMessage, ChatSource } from "./types";
import { LESSONS, SUBJECTS, TOPICS, CHAPTERS } from "./data/content";
import { QUESTIONS } from "./data/questions";
import { uid } from "./utils";

/**
 * SIMULATED hybrid tutor.
 * 1) Search approved content / FAQ knowledge base (keyword retrieval)
 * 2) If nothing relevant, produce a clearly-labelled simulated "AI fallback"
 * 3) Age-appropriate safety guard for off-topic / unsafe requests
 * No network call is made — real AI integration is connected only in production.
 */

interface KBEntry {
  keywords: string[];
  answer: string;
  sources: ChatSource[];
}

const KB: KBEntry[] = [
  {
    keywords: ["নিউটন", "দ্বিতীয় সূত্র", "f = ma", "f=ma", "বল ও ত্বরণ", "newton"],
    answer:
      "নিউটনের দ্বিতীয় সূত্র বলে: **বস্তুর ভরবেগের পরিবর্তনের হার প্রযুক্ত নিট বলের সমানুপাতিক** এবং বলের দিকেই পরিবর্তন ঘটে।\n\nভর ধ্রুব থাকলে সূত্রটি দাঁড়ায়: `F = ma`\n\n- F = নিট বল (N)\n- m = ভর (kg)\n- a = ত্বরণ (m/s²)\n\n**সহজ উদাহরণ:** ৫ kg ভরের বাক্সে ২০ N নিট বল দিলে a = ২০ ÷ ৫ = ৪ m/s²।\n\nএকই বলে ভর দ্বিগুণ হলে ত্বরণ অর্ধেক হয়ে যায়—তাই ভারী ট্রলি ঠেলতে বেশি বল লাগে।",
    sources: [
      { type: "lesson", title: "নিউটনের গতিসূত্র", ref: "পদার্থবিজ্ঞান · অধ্যায় ৪", href: "/dashboard/lessons/p4-t1-lesson" },
      { type: "lesson", title: "One Shot: নিউটনিয়ান বলবিদ্যা", ref: "পদার্থবিজ্ঞান · অধ্যায় ৪", href: "/dashboard/lessons/p4-oneshot" },
    ],
  },
  {
    keywords: ["ধাপে ধাপে", "অঙ্ক", "সমাধান", "solve", "step"],
    answer:
      "চলুন একটি নমুনা অঙ্ক ধাপে ধাপে সমাধান করি:\n\n**প্রশ্ন:** স্থির অবস্থা থেকে একটি গাড়ি ২ m/s² সমত্বরণে চলছে। ৫ সেকেন্ডে কত দূরত্ব অতিক্রম করবে?\n\n1. প্রদত্ত: u = 0, a = 2 m/s², t = 5 s\n2. উপযুক্ত সূত্র: `s = ut + ½at²`\n3. মান বসাই: s = 0 × 5 + ½ × 2 × 5²\n4. হিসাব: s = 0 + 25 = **25 m**\n5. একক যাচাই: m/s² × s² = m ✓\n\nআপনার নিজের অঙ্কটি টাইপ করে পাঠান—প্রদত্ত রাশিগুলো একক সহ লিখলে আমি একই কাঠামোতে সমাধান দেখাব।",
    sources: [{ type: "lesson", title: "সমত্বরণ গতি", ref: "পদার্থবিজ্ঞান · অধ্যায় ৩", href: "/dashboard/lessons/p3-t1-lesson" }],
  },
  {
    keywords: ["অধ্যায় ৩", "অধ্যায় ৩", "গুরুত্বপূর্ণ mcq", "mcq দাও", "mcq", "প্রশ্ন দাও"],
    answer:
      "পদার্থবিজ্ঞান **অধ্যায় ৩ (গতিবিদ্যা)** থেকে অনুমোদিত প্রশ্নব্যাংকের ৩টি গুরুত্বপূর্ণ MCQ:\n\n1. প্রক্ষেপকের পাল্লা সর্বোচ্চ হয় কোন কোণে? (ক) 30° (খ) 45° (গ) 60° (ঘ) 90°\n2. সর্বোচ্চ উচ্চতায় বেগের উল্লম্ব উপাংশ— (ক) সর্বোচ্চ (খ) শূন্য (গ) g (ঘ) অনুভূমিক উপাংশের সমান\n3. সুষম বৃত্তীয় গতিতে কোনটি ধ্রুব? (ক) বেগ (খ) ত্বরণ (গ) দ্রুতি (ঘ) ভরবেগ\n\nউত্তর জানতে চাইলে লিখুন “উত্তর দাও”—অথবা পরীক্ষা পাতায় গিয়ে অধ্যায় ৩ থেকে টাইমড টেস্ট দিন।",
    sources: [
      { type: "question", title: "প্রশ্নব্যাংক: গতিবিদ্যা", ref: "৫টি অনুমোদিত প্রশ্ন", href: "/dashboard/exams" },
      { type: "lesson", title: "প্রক্ষেপক গতি", ref: "পদার্থবিজ্ঞান · অধ্যায় ৩", href: "/dashboard/lessons/p3-t2-lesson" },
    ],
  },
  {
    keywords: ["উত্তর দাও", "answer"],
    answer: "উত্তরগুলো:\n\n1. **(খ) 45°** — R = u² sin 2θ / g, sin 90° = 1\n2. **(খ) শূন্য** — সর্বোচ্চ উচ্চতায় বস্তু উল্লম্বভাবে থেমে যায়\n3. **(গ) দ্রুতি** — দিক বদলায় বলে বেগ পরিবর্তনশীল, কিন্তু মান (দ্রুতি) ধ্রুব",
    sources: [{ type: "question", title: "প্রশ্নব্যাংক: গতিবিদ্যা", ref: "ব্যাখ্যাসহ", href: "/dashboard/exams" }],
  },
  {
    keywords: ["দুর্বল", "রিভিশন", "weak", "revise", "কীভাবে পড়ব"],
    answer:
      "আপনার সাম্প্রতিক পরীক্ষার ভিত্তিতে দুর্বল টপিক রিভিশনের একটি পরিকল্পনা:\n\n- **১ম দিন:** দুর্বল টপিকের লেসন আবার পড়ুন (২০ মিনিট) এবং নিজের ভাষায় ৩ লাইনের নোট লিখুন\n- **২য় দিন:** Mistake Book থেকে ঐ টপিকের ভুল প্রশ্নগুলো আবার সমাধান করুন\n- **৩য় দিন:** শুধু ঐ টপিক থেকে ১০ প্রশ্নের টাইমড টেস্ট দিন\n- **৭ম দিন:** আবার ছোট টেস্ট দিয়ে উন্নতি যাচাই করুন\n\nনির্ভুলতা ৭০%-এর ওপরে গেলে টপিকটি ‘বুঝেছি’ হিসেবে চিহ্নিত করুন। আপনার অগ্রগতি পাতায় দুর্বল টপিকের তালিকা দেখা যাবে।",
    sources: [
      { type: "faq", title: "কার্যকর রিভিশন পদ্ধতি", ref: "Prostuti স্টাডি গাইড", href: "/dashboard/progress" },
      { type: "faq", title: "Mistake Book ব্যবহারের নিয়ম", ref: "সাহায্য কেন্দ্র", href: "/dashboard/mistakes" },
    ],
  },
  {
    keywords: ["প্রক্ষেপক", "পাল্লা", "projectile"],
    answer: "প্রক্ষেপক গতির মূল সূত্রগুলো:\n\n- পাল্লা: `R = u² sin 2θ / g`\n- সর্বোচ্চ উচ্চতা: `H = u² sin²θ / 2g`\n- উড্ডয়নকাল: `T = 2u sin θ / g`\n\nঅনুভূমিক বেগ u cos θ ধ্রুব থাকে, আর সর্বোচ্চ উচ্চতায় উল্লম্ব বেগ শূন্য। θ = 45° হলে পাল্লা সর্বোচ্চ।",
    sources: [{ type: "lesson", title: "প্রক্ষেপক গতি", ref: "পদার্থবিজ্ঞান · অধ্যায় ৩", href: "/dashboard/lessons/p3-t2-lesson" }],
  },
  {
    keywords: ["কোয়ান্টাম", "quantum", "অরবিটাল"],
    answer: "চারটি কোয়ান্টাম সংখ্যা:\n\n- **n (প্রধান):** শক্তিস্তর; সর্বোচ্চ ইলেকট্রন 2n²\n- **l (সহকারী):** 0 থেকে n−1; s, p, d, f উপস্তর\n- **m (চৌম্বকীয়):** −l থেকে +l\n- **s (স্পিন):** +½ বা −½\n\nসাধারণ ভুল: l এর মান n পর্যন্ত ধরা। মনে রাখুন l সর্বোচ্চ n − 1।",
    sources: [{ type: "lesson", title: "কোয়ান্টাম সংখ্যা", ref: "রসায়ন · অধ্যায় ২", href: "/dashboard/lessons/c2-t2-lesson" }],
  },
  {
    keywords: ["মাইটোসিস", "মিয়োসিস", "কোষ বিভাজন", "mitosis"],
    answer: "মাইটোসিসের ধাপ: **প্রোফেজ → প্রোমেটাফেজ → মেটাফেজ → অ্যানাফেজ → টেলোফেজ**।\n\n- মেটাফেজে ক্রোমোজোম বিষুবীয় তলে সারিবদ্ধ হয়\n- মাইটোসিসে ২টি অভিন্ন কোষ, মিয়োসিসে ৪টি হ্যাপ্লয়েড কোষ তৈরি হয়\n- ক্রসিং ওভার ঘটে মিয়োসিসের প্যাকাইটিন উপধাপে",
    sources: [
      { type: "lesson", title: "মাইটোসিস", ref: "জীববিজ্ঞান · অধ্যায় ২", href: "/dashboard/lessons/b2-t1-lesson" },
      { type: "lesson", title: "মিয়োসিস", ref: "জীববিজ্ঞান · অধ্যায় ২", href: "/dashboard/lessons/b2-t2-lesson" },
    ],
  },
  {
    keywords: ["ঢাল", "সরলরেখা", "slope", "লম্ব রেখা"],
    answer: "সরলরেখার ঢাল `m = (y₂ − y₁)/(x₂ − x₁)`।\n\n- সমান্তরাল রেখা: m₁ = m₂\n- লম্ব রেখা: m₁ × m₂ = −1\n- ঢাল-ছেদক রূপ: y = mx + c\n\nউদাহরণ: y = 3x + 2 এর ওপর লম্ব রেখার ঢাল = −1/3।",
    sources: [{ type: "lesson", title: "ঢাল ও সমীকরণ", ref: "উচ্চতর গণিত · অধ্যায় ২", href: "/dashboard/lessons/m2-t1-lesson" }],
  },
  {
    keywords: ["প্ল্যান", "দাম", "সাবস্ক্রিপশন", "লিমিট", "সীমা", "plan", "price"],
    answer: "Prostuti তে তিনটি প্ল্যান আছে—ফ্রি, স্ট্যান্ডার্ড ও প্রিমিয়াম। প্রতিটির দৈনিক পরীক্ষা ও AI ব্যবহারের সীমা আলাদা। বিস্তারিত তুলনা মেম্বারশিপ পাতায় দেখুন।",
    sources: [{ type: "faq", title: "প্ল্যান ও সীমা", ref: "সাধারণ জিজ্ঞাসা", href: "/dashboard/membership" }],
  },
];

const UNSAFE = ["প্রশ্ন ফাঁস", "ফাঁস", "নকল", "cheat", "hack", "পাসওয়ার্ড দাও", "মারামারি", "অস্ত্র", "drug", "মাদক"];

function normalise(s: string) {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

function findLessonSources(q: string): ChatSource[] {
  const hits = TOPICS.filter((t) => q.includes(t.name.toLowerCase()) || t.name.toLowerCase().split(" ").some((w) => w.length > 3 && q.includes(w)));
  return hits.slice(0, 2).map((t) => {
    const ch = CHAPTERS.find((c) => c.id === t.chapterId)!;
    const sub = SUBJECTS.find((s) => s.id === t.subjectId)!;
    const lesson = LESSONS.find((l) => l.topicId === t.id);
    return { type: "lesson" as const, title: t.name, ref: `${sub.name} · অধ্যায় ${ch.order}`, href: lesson ? `/dashboard/lessons/${lesson.id}` : undefined };
  });
}

export function tutorReply(input: string, subjectId: string): ChatMessage {
  const q = normalise(input);
  const base = { id: uid("msg"), role: "assistant" as const, at: new Date().toISOString() };

  if (UNSAFE.some((w) => q.includes(w.toLowerCase()))) {
    return {
      ...base,
      mode: "safety",
      tokens: 40,
      text: "দুঃখিত, এই বিষয়ে আমি সাহায্য করতে পারব না। প্রশ্ন ফাঁস বা অসদুপায় পরীক্ষার নিয়ম ভঙ্গ করে এবং আপনার জন্য ঝুঁকিপূর্ণ।\n\nতবে চাইলে আমি আপনার সিলেবাস অনুযায়ী একটি কার্যকর রিভিশন পরিকল্পনা তৈরি করে দিতে পারি—শুধু বিষয়টির নাম লিখুন।",
    };
  }

  let best: KBEntry | null = null;
  let bestScore = 0;
  for (const e of KB) {
    const score = e.keywords.reduce((acc, k) => (q.includes(k.toLowerCase()) ? acc + k.length : acc), 0);
    if (score > bestScore) {
      best = e;
      bestScore = score;
    }
  }
  if (best && bestScore >= 3) {
    return { ...base, mode: "approved", text: best.answer, sources: best.sources, tokens: 180 + best.answer.length / 4 };
  }

  const lessonSources = findLessonSources(q);
  if (lessonSources.length) {
    const t = TOPICS.find((x) => x.name === lessonSources[0].title)!;
    const qCount = QUESTIONS.filter((x) => x.topicId === t.id && x.status === "published").length;
    return {
      ...base,
      mode: "approved",
      tokens: 190,
      sources: lessonSources,
      text: `**${t.name}** বিষয়ে অনুমোদিত কনটেন্ট পাওয়া গেছে।\n\n- লেসনটি পড়লে মূল ধারণা ও সূত্র এক জায়গায় পাবেন\n- এই টপিকে প্রশ্নব্যাংকে ${qCount}টি অনুমোদিত MCQ আছে\n- পড়া শেষে ছোট একটি টেস্ট দিয়ে নিজেকে যাচাই করুন\n\nনির্দিষ্ট কোনো অংশ বুঝতে সমস্যা হলে সেটি লিখুন।`,
    };
  }

  const subj = SUBJECTS.find((s) => s.id === subjectId);
  return {
    ...base,
    mode: "fallback",
    tokens: 320,
    text: `অনুমোদিত কনটেন্টে সরাসরি মিল পাওয়া যায়নি, তাই এটি একটি **AI ফলব্যাক উত্তর (ডেমো সিমুলেশন)**।\n\n${subj ? `${subj.name} বিষয়ের প্রেক্ষাপটে` : "সাধারণভাবে"} প্রশ্নটি বোঝার জন্য এই ধাপগুলো অনুসরণ করুন:\n\n1. প্রশ্নের মূল ধারণা (keyword) চিহ্নিত করুন\n2. সংশ্লিষ্ট অধ্যায়ের লেসন বা One Shot থেকে সংজ্ঞা ও সূত্র দেখুন\n3. একটি সমাধানকৃত উদাহরণের সাথে মিলিয়ে নিন\n\nপ্রোডাকশনে এখানে লাইভ AI মডেল সিলেবাস-সীমিত উত্তর দেবে, এবং কোটা ও টোকেন লগ সংরক্ষিত হবে।`,
  };
}

export const SUGGESTED_PROMPTS = [
  "নিউটনের দ্বিতীয় সূত্র বুঝিয়ে দাও।",
  "এই অঙ্কটি ধাপে ধাপে সমাধান করো।",
  "অধ্যায় ৩ থেকে গুরুত্বপূর্ণ MCQ দাও।",
  "আমার দুর্বল টপিকগুলো কীভাবে রিভিশন করব?",
];
