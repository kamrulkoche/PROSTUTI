import {
  Bell, BookMarked, BookOpen, CalendarCheck2, ClipboardList, Crown, Home, LineChart, NotebookPen, Settings, Sparkles, Trophy, UserRound, Users, XCircle,
} from "lucide-react";

export interface NavItem {
  href: string;
  bn: string;
  en: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: "notifications" | "mistakes";
}

export const STUDENT_NAV: { group: [string, string]; items: NavItem[] }[] = [
  {
    group: ["প্রস্তুতি", "Prepare"],
    items: [
      { href: "/dashboard", bn: "ওভারভিউ", en: "Overview", icon: Home },
      { href: "/dashboard/study-plan", bn: "স্টাডি প্ল্যান", en: "Study Plan", icon: CalendarCheck2 },
      { href: "/dashboard/subjects", bn: "বিষয় ও কনটেন্ট", en: "Subjects & Content", icon: BookOpen },
    ],
  },
  {
    group: ["পরীক্ষা ও বিশ্লেষণ", "Exams & Analysis"],
    items: [
      { href: "/dashboard/exams", bn: "পরীক্ষা", en: "Exams", icon: ClipboardList },
      { href: "/dashboard/results", bn: "ফলাফল", en: "Results", icon: Trophy },
      { href: "/dashboard/progress", bn: "অগ্রগতি রিপোর্ট", en: "Progress", icon: LineChart },
      { href: "/dashboard/mistakes", bn: "Mistake Book", en: "Mistake Book", icon: XCircle, badge: "mistakes" },
    ],
  },
  {
    group: ["সহায়তা", "Support"],
    items: [
      { href: "/dashboard/ai-tutor", bn: "AI টিউটর", en: "AI Tutor", icon: Sparkles },
      { href: "/dashboard/community", bn: "কমিউনিটি", en: "Community", icon: Users },
    ],
  },
  {
    group: ["ব্যক্তিগত", "Personal"],
    items: [
      { href: "/dashboard/notes", bn: "নোট", en: "Notes", icon: NotebookPen },
      { href: "/dashboard/bookmarks", bn: "বুকমার্ক", en: "Bookmarks", icon: BookMarked },
      { href: "/dashboard/notifications", bn: "নোটিফিকেশন", en: "Notifications", icon: Bell, badge: "notifications" },
    ],
  },
  {
    group: ["অ্যাকাউন্ট", "Account"],
    items: [
      { href: "/dashboard/membership", bn: "মেম্বারশিপ", en: "Membership", icon: Crown },
      { href: "/dashboard/profile", bn: "প্রোফাইল", en: "Profile", icon: UserRound },
      { href: "/dashboard/settings", bn: "সেটিংস", en: "Settings", icon: Settings },
    ],
  },
];

export function isActive(pathname: string, href: string) {
  if (href === "/dashboard" || href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(href + "/") || (href === "/dashboard/subjects" && pathname.startsWith("/dashboard/lessons"));
}
