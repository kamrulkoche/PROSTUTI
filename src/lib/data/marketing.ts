export interface FeatureDef {
  key: string;
  icon: string;
  title: string;
  titleEn: string;
  desc: string;
  descEn: string;
  bullets: string[];
  href: string;
}

/** Mirrors “01 Frontend – Included Features” of the scope document. */
export const FEATURES: FeatureDef[] = [
  { key: "dashboard", icon: "layout", title: "স্টুডেন্ট ড্যাশবোর্ড", titleEn: "Student Dashboard", desc: "প্রতিদিনের স্টাডি মিশন, সম্পাদনযোগ্য রুটিন, স্ট্রিক ও রিমাইন্ডার—এক নজরে।", descEn: "Daily study mission, editable schedule, streaks and reminders at a glance.", bullets: ["দৈনিক স্টাডি মিশন", "মিস হওয়া টাস্ক পুনঃনির্ধারণ", "স্ট্রিক ও শেখার অগ্রগতি"], href: "/dashboard" },
  { key: "content", icon: "book", title: "লার্নিং কনটেন্ট", titleEn: "Learning Content", desc: "বিষয় → অধ্যায় → টপিক ধরে লেসন, উদাহরণ, One Shot, বই ও অধ্যায়ভিত্তিক অডিও।", descEn: "Lessons, examples, One Shot, books and chapter audio — organised by subject, chapter and topic.", bullets: ["One Shot রিভিশন", "সংরক্ষিত অধ্যায় অডিও", "ব্যক্তিগত নোট ও বুকমার্ক"], href: "/dashboard/subjects" },
  { key: "exams", icon: "clipboard", title: "পরীক্ষা ও ফলাফল", titleEn: "Exams & Results", desc: "টপিক/অধ্যায় ও কাঠিন্য অনুযায়ী MCQ ও মডেল টেস্ট—টাইমার, অটোসেভ ও ব্যাখ্যাসহ ফলাফল।", descEn: "Topic/chapter MCQ & model tests with timer, autosave and explained results.", bullets: ["টাইমার ও দৈনিক সীমা", "অটোসেভ ও রিকানেক্ট", "ব্যাখ্যা ও পরীক্ষার ইতিহাস"], href: "/dashboard/exams" },
  { key: "mistakes", icon: "target", title: "ভুল বিশ্লেষণ ও অগ্রগতি", titleEn: "Mistakes & Progress", desc: "Mistake Book, নিয়মভিত্তিক ভুলের ধরন, দুর্বল টপিক ও অগ্রগতি রিপোর্ট।", descEn: "Mistake book, rule-based error types, weak topics and progress reports.", bullets: ["ধারণাগত / হিসাব / মনে রাখা / অসাবধানতা", "দুর্বল টপিক শনাক্তকরণ", "রিভিশন ট্র্যাকিং"], href: "/dashboard/mistakes" },
  { key: "ai", icon: "sparkles", title: "AI টিউটর / হাইব্রিড চ্যাটবট", titleEn: "AI Tutor / Hybrid Chatbot", desc: "প্রথমে অনুমোদিত কনটেন্ট থেকে উত্তর, প্রয়োজনে লাইভ AI ফলব্যাক—উৎসসহ, নির্দিষ্ট সীমার মধ্যে।", descEn: "Answers from approved content first, live AI fallback when needed — with sources and usage limits.", bullets: ["উৎস রেফারেন্স", "চ্যাট ইতিহাস ও ফিডব্যাক", "প্ল্যানভিত্তিক ব্যবহার সীমা"], href: "/dashboard/ai-tutor" },
  { key: "community", icon: "users", title: "স্টুডেন্ট কমিউনিটি", titleEn: "Student Community", desc: "পড়াশোনার পোস্ট, অগ্রগতি ও অর্জন শেয়ার—রিঅ্যাকশন, মন্তব্য, রিপোর্ট ও অ্যাডমিন মডারেশন।", descEn: "Study posts, progress & achievement sharing with reactions, comments, reporting and moderation.", bullets: ["নিরাপদ ও মডারেটেড", "শুধু লগইন করা শিক্ষার্থীদের জন্য", "স্প্যাম নিয়ন্ত্রণ"], href: "/dashboard/community" },
  { key: "plans", icon: "crown", title: "প্ল্যান ও অ্যাক্সেস", titleEn: "Plans & Access", desc: "ফ্রি, স্ট্যান্ডার্ড ও প্রিমিয়াম—মাসিক/বার্ষিক মেয়াদ, অ্যাক্সেস ও রিনিউয়াল স্ট্যাটাস।", descEn: "Free, Standard and Premium with monthly/yearly validity, access and renewal status.", bullets: ["মেয়াদ ও রিনিউয়াল", "ব্যবহার সীমা", "অনুমোদিত গেটওয়েতে অনলাইন পেমেন্ট"], href: "/pricing" },
  { key: "admin", icon: "shield", title: "অ্যাডমিন প্যানেল", titleEn: "Admin Panel", desc: "শিক্ষার্থী, কনটেন্ট, প্রশ্নব্যাংক, পরীক্ষা, প্ল্যান, AI ব্যবহার, কমিউনিটি রিপোর্ট ও সাপোর্ট পরিচালনা।", descEn: "Manage students, content, question bank, exams, plans, AI usage, community reports and support.", bullets: ["CSV/Excel প্রশ্ন ইমপোর্ট", "প্রকাশ নিয়ন্ত্রণ", "রিপোর্ট ও টিকিট"], href: "/admin" },
  { key: "pwa", icon: "smartphone", title: "মোবাইল-ফার্স্ট ও ইনস্টলযোগ্য", titleEn: "Mobile-first & Installable", desc: "রেসপন্সিভ বাংলা ইন্টারফেস, ডার্ক মোড এবং সমর্থিত ব্রাউজারে ইনস্টলযোগ্য PWA।", descEn: "Responsive Bangla UI, dark mode and an installable PWA on supported browsers.", bullets: ["বাংলা-প্রথম ডিজাইন", "ডার্ক মোড", "হোম স্ক্রিনে ইনস্টল"], href: "/features" },
];

export const FAQS: { q: string; a: string; cat: string }[] = [
  { cat: "সাধারণ", q: "Prostuti কাদের জন্য?", a: "Prostuti বাংলাদেশের শিক্ষার্থীদের জন্য তৈরি একটি অনলাইন প্রস্তুতি প্ল্যাটফর্ম। লঞ্চের শ্রেণি, বিষয় ও কনটেন্ট ক্লায়েন্টের সাথে চূড়ান্ত করা হবে; এই ডেমোতে HSC বিজ্ঞান বিভাগের নমুনা দেখানো হয়েছে।" },
  { cat: "সাধারণ", q: "মোবাইল অ্যাপ আছে কি?", a: "Prostuti একটি মোবাইল-ফার্স্ট ওয়েবসাইট, যা সমর্থিত ব্রাউজারে PWA হিসেবে হোম স্ক্রিনে ইনস্টল করা যায়। আলাদা নেটিভ অ্যাপ বর্তমান পরিসরের অন্তর্ভুক্ত নয়।" },
  { cat: "পরীক্ষা", q: "পরীক্ষার প্রশ্ন কোথা থেকে আসে?", a: "সব প্রশ্ন যাচাইকৃত প্রশ্নব্যাংক থেকে নেওয়া হয়। পরীক্ষা চলাকালীন কোনো প্রশ্ন লাইভ তৈরি করা হয় না। আগে দেখা প্রশ্নের পুনরাবৃত্তি কমানো হয়।" },
  { cat: "পরীক্ষা", q: "পরীক্ষার মাঝে ইন্টারনেট চলে গেলে কী হবে?", a: "উত্তরগুলো স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়। সংযোগ ফিরে এলে আপনি যেখানে ছিলেন সেখান থেকেই পরীক্ষা চালিয়ে যেতে পারবেন, তবে টাইমার চলতে থাকে।" },
  { cat: "পরীক্ষা", q: "দিনে কতগুলো পরীক্ষা দেওয়া যাবে?", a: "প্রতিটি প্ল্যানে দৈনিক পরীক্ষার সীমা আছে। ডেমোতে ফ্রি প্ল্যানে ২টি, স্ট্যান্ডার্ডে ১০টি এবং প্রিমিয়ামে ২৫টি পরীক্ষা দেখানো হয়েছে (উদাহরণমাত্র)।" },
  { cat: "AI টিউটর", q: "AI টিউটর কীভাবে উত্তর দেয়?", a: "AI টিউটর প্রথমে অনুমোদিত কনটেন্ট ও FAQ থেকে উত্তর খোঁজে এবং উৎস দেখায়। সেখানে না পেলে লাইভ AI ফলব্যাক ব্যবহার করে। এই ডেমোতে উত্তরগুলো সিমুলেটেড।" },
  { cat: "AI টিউটর", q: "AI কি সীমাহীন ব্যবহার করা যাবে?", a: "না। দায়িত্বশীল খরচ নিয়ন্ত্রণের জন্য প্রতিটি প্ল্যানে দৈনিক AI ব্যবহারের সীমা থাকবে।" },
  { cat: "প্ল্যান ও পেমেন্ট", q: "কীভাবে পেমেন্ট করব?", a: "অনলাইন পেমেন্ট শুধুমাত্র অনুমোদিত পেমেন্ট গেটওয়ে সংযুক্ত হওয়ার পর চালু হবে। ততদিন অ্যাডমিন ম্যানুয়ালি অ্যাক্সেস দিতে পারবেন।" },
  { cat: "প্ল্যান ও পেমেন্ট", q: "মেয়াদ শেষ হলে কী হবে?", a: "মেয়াদ শেষের আগে রিমাইন্ডার পাঠানো হবে। মেয়াদ শেষ হলে অ্যাকাউন্ট ফ্রি প্ল্যানের সীমায় চলে যাবে, তবে আপনার নোট ও অগ্রগতি সংরক্ষিত থাকবে।" },
  { cat: "কমিউনিটি", q: "কমিউনিটিতে কি ব্যক্তিগত মেসেজ পাঠানো যায়?", a: "না। কমিউনিটি শুধু পড়াশোনা সংক্রান্ত পোস্ট, মন্তব্য ও রিঅ্যাকশনের জন্য। শিক্ষার্থীদের নিরাপত্তার জন্য প্রাইভেট মেসেজিং রাখা হয়নি এবং সব পোস্ট মডারেশনের আওতায়।" },
];
