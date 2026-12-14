"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  BarChart3, Bell, BookOpen, Bot, ChevronRight, ClipboardList, Crown, FileQuestion, FileText, GraduationCap, Hash, LayoutDashboard, Layers, LifeBuoy, LogOut, Menu as MenuIcon, Search, Settings, ShieldAlert, UserRound, Users,
} from "lucide-react";
import { LangSwitch, Logo, LogoMark, ThemeToggle } from "@/components/brand";
import { CommandPalette, type PaletteItem } from "@/components/command-palette";
import { Avatar, Badge, DemoBadge, Kbd } from "@/components/ui/primitives";
import { Drawer, Menu, MenuItem } from "@/components/ui/overlay";
import { useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import { cn, timeAgo } from "@/lib/utils";

type Item = { href: string; bn: string; en: string; icon: typeof Users; badge?: "reports" | "tickets" | "review" };
export const ADMIN_NAV: { group: [string, string]; items: Item[] }[] = [
  { group: ["সারসংক্ষেপ", "Overview"], items: [{ href: "/admin", bn: "ওভারভিউ", en: "Overview", icon: LayoutDashboard }, { href: "/admin/students", bn: "শিক্ষার্থী", en: "Students", icon: Users }] },
  {
    group: ["কনটেন্ট", "Content"],
    items: [
      { href: "/admin/subjects", bn: "বিষয়", en: "Subjects", icon: BookOpen },
      { href: "/admin/chapters", bn: "অধ্যায়", en: "Chapters", icon: Layers },
      { href: "/admin/topics", bn: "টপিক", en: "Topics", icon: Hash },
      { href: "/admin/content", bn: "লার্নিং কনটেন্ট", en: "Learning Content", icon: FileText },
      { href: "/admin/questions", bn: "প্রশ্নব্যাংক", en: "Question Bank", icon: FileQuestion, badge: "review" },
      { href: "/admin/exams", bn: "পরীক্ষা", en: "Exams", icon: ClipboardList },
    ],
  },
  {
    group: ["ব্যবসা ও অপারেশন", "Business & Ops"],
    items: [
      { href: "/admin/plans", bn: "সাবস্ক্রিপশন প্ল্যান", en: "Subscription Plans", icon: Crown },
      { href: "/admin/ai-usage", bn: "AI ব্যবহার", en: "AI Usage", icon: Bot },
      { href: "/admin/community", bn: "কমিউনিটি মডারেশন", en: "Community Moderation", icon: ShieldAlert, badge: "reports" },
      { href: "/admin/support", bn: "সাপোর্ট", en: "Support", icon: LifeBuoy, badge: "tickets" },
      { href: "/admin/reports", bn: "রিপোর্ট", en: "Reports", icon: BarChart3 },
      { href: "/admin/settings", bn: "সেটিংস", en: "Settings", icon: Settings },
    ],
  },
];
const FLAT = ADMIN_NAV.flatMap((g) => g.items);
const isActive = (p: string, href: string) => (href === "/admin" ? p === "/admin" : p === href || p.startsWith(href + "/"));

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const t = useT();
  const n = useN();
  const reports = useStore((s) => s.posts.filter((p) => p.status === "reported").length);
  const tickets = useStore((s) => s.tickets.filter((x) => x.status === "open").length);
  const review = useStore((s) => s.questions.filter((q) => q.status === "review").length);
  const count = { reports, tickets, review };
  return (
    <nav className="space-y-5 px-3 py-4" aria-label="Admin">
      {ADMIN_NAV.map((g) => (
        <div key={g.group[0]}>
          <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle">{t(g.group[0], g.group[1])}</p>
          <ul className="space-y-0.5">
            {g.items.map((it) => {
              const active = isActive(pathname, it.href);
              const c = it.badge ? count[it.badge] : 0;
              return (
                <li key={it.href}>
                  <Link href={it.href} onClick={onNavigate} className={cn("group flex items-center gap-3 rounded-lg px-2.5 py-2 text-[14px] font-medium transition-colors", active ? "bg-primary-soft text-primary" : "text-ink-2 hover:bg-surface-2 hover:text-ink")}>
                    <it.icon className={cn("size-[18px] shrink-0", active ? "text-primary" : "text-muted group-hover:text-ink")} />
                    <span className="flex-1 truncate">{t(it.bn, it.en)}</span>
                    {c > 0 && <span className="rounded-full bg-danger px-1.5 text-[10.5px] font-semibold leading-[18px] text-white">{n(c)}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Breadcrumbs() {
  const pathname = usePathname();
  const t = useT();
  const parts = pathname.split("/").filter(Boolean);
  const crumbs = parts.map((_, i) => {
    const href = "/" + parts.slice(0, i + 1).join("/");
    const item = FLAT.find((x) => x.href === href);
    return { href, label: href === "/admin" ? t("অ্যাডমিন", "Admin") : item ? t(item.bn, item.en) : decodeURIComponent(parts[i]) };
  });
  return (
    <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1 text-[13px] md:flex">
      {crumbs.map((c, i) => (
        <span key={c.href} className="flex min-w-0 items-center gap-1">
          {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-subtle" />}
          {i === crumbs.length - 1 ? <span className="truncate font-medium text-ink">{c.label}</span> : <Link href={c.href} className="truncate text-muted hover:text-ink">{c.label}</Link>}
        </span>
      ))}
    </nav>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const t = useT();
  const n = useN();
  const router = useRouter();
  const pathname = usePathname();
  const lang = useStore((s) => s.lang);
  const posts = useStore((s) => s.posts);
  const tickets = useStore((s) => s.tickets);
  const questions = useStore((s) => s.questions);
  const students = useStore((s) => s.adminStudents);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const alerts = useMemo(
    () => [
      ...posts.filter((p) => p.status === "reported").map((p) => ({ id: p.id, title: t("রিপোর্ট করা পোস্ট", "Reported post"), body: `${p.author}: ${p.text.slice(0, 60)}…`, at: p.reports.at(-1)?.at ?? p.createdAt, href: "/admin/community" })),
      ...tickets.filter((x) => x.status === "open").map((x) => ({ id: x.id, title: t(`নতুন টিকেট ${x.id}`, `New ticket ${x.id}`), body: x.subject, at: x.createdAt, href: "/admin/support" })),
      ...(questions.some((q) => q.status === "review") ? [{ id: "qr", title: t("প্রশ্ন রিভিউ বাকি", "Questions awaiting review"), body: t(`${n(questions.filter((q) => q.status === "review").length)}টি প্রশ্ন প্রকাশের আগে যাচাই প্রয়োজন`, `${questions.filter((q) => q.status === "review").length} questions need verification before publishing`), at: new Date().toISOString(), href: "/admin/questions" }] : []),
    ].sort((a, b) => b.at.localeCompare(a.at)),
    [posts, tickets, questions, t, n],
  );

  const paletteItems: PaletteItem[] = useMemo(
    () => [
      ...FLAT.map((x) => ({ id: x.href, label: t(x.bn, x.en), sub: t("পেজ", "Page"), href: x.href, group: t("নেভিগেশন", "Navigation") })),
      ...students.map((s) => ({ id: s.id, label: s.name, sub: s.email, href: `/admin/students?q=${encodeURIComponent(s.name)}`, group: t("শিক্ষার্থী", "Students") })),
      ...questions.slice(0, 40).map((q) => ({ id: q.id, label: q.text, sub: q.id, href: `/admin/questions?q=${q.id}`, group: t("প্রশ্ন", "Questions") })),
    ],
    [students, questions, t],
  );

  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
          <Logo href="/admin" />
          <Badge tone="violet">Admin</Badge>
        </div>
        <div className="flex-1 overflow-y-auto"><Nav /></div>
        <div className="border-t border-line p-3">
          <Link href="/dashboard" className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-muted hover:bg-surface-2 hover:text-ink"><GraduationCap className="size-4" /> {t("স্টুডেন্ট ভিউ দেখুন", "View student app")}</Link>
        </div>
      </aside>
      <Drawer open={drawer} onClose={() => setDrawer(false)} side="left" title={<Logo href="/admin" />} width="max-w-[290px]">
        <Nav onNavigate={() => setDrawer(false)} />
        <div className="border-t border-line p-3"><Link href="/dashboard" onClick={() => setDrawer(false)} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-muted hover:bg-surface-2"><GraduationCap className="size-4" /> {t("স্টুডেন্ট ভিউ", "Student app")}</Link></div>
      </Drawer>

      <div className="flex min-h-dvh flex-col lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button className="-ml-1 inline-flex size-9 items-center justify-center rounded-lg hover:bg-surface-2 lg:hidden" aria-label="Menu" onClick={() => setDrawer(true)}><MenuIcon className="size-5" /></button>
            <Link href="/admin" className="lg:hidden" aria-label="Admin"><LogoMark size={28} /></Link>
            <Breadcrumbs />
            <span className="hidden xl:inline-flex"><DemoBadge /></span>
            <div className="ml-auto flex items-center gap-1">
              <button onClick={() => setSearch(true)} className="hidden h-9 w-64 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-[13px] text-subtle hover:border-line-strong md:flex">
                <Search className="size-4" /><span className="flex-1 text-left">{t("শিক্ষার্থী, প্রশ্ন, পেজ…", "Students, questions, pages…")}</span><Kbd>Ctrl K</Kbd>
              </button>
              <button onClick={() => setSearch(true)} className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 md:hidden" aria-label="Search"><Search className="size-[18px]" /></button>
              <span className="hidden sm:inline-flex"><LangSwitch /></span>
              <ThemeToggle />
              <Menu
                trigger={(_, toggle) => (
                  <button onClick={() => { toggle(); setSeen(true); }} className="relative inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink" aria-label={t("নোটিফিকেশন", "Notifications")}>
                    <Bell className="size-[18px]" />
                    {alerts.length > 0 && !seen && <span className="absolute right-2 top-2 size-2 rounded-full bg-danger ring-2 ring-bg" />}
                  </button>
                )}
                className="w-[min(92vw,360px)]"
              >
                {(close) => (
                  <div>
                    <p className="px-2.5 pb-2 pt-1 text-sm font-semibold text-ink">{t("অ্যাডমিন অ্যালার্ট", "Admin alerts")}</p>
                    <div className="max-h-80 overflow-y-auto">
                      {alerts.map((a) => (
                        <Link key={a.id} href={a.href} onClick={close} className="block rounded-lg px-2.5 py-2 hover:bg-surface-2">
                          <p className="text-[13px] font-medium text-ink">{a.title}</p>
                          <p className="truncate text-[12px] text-muted">{a.body}</p>
                          <p className="text-[11px] text-subtle">{timeAgo(a.at, lang)}</p>
                        </Link>
                      ))}
                      {!alerts.length && <p className="px-2.5 py-6 text-center text-[13px] text-muted">{t("কোনো নতুন অ্যালার্ট নেই", "No new alerts")}</p>}
                    </div>
                  </div>
                )}
              </Menu>
              <Menu trigger={(_, toggle) => <button onClick={toggle} className="ml-1 rounded-lg p-1 hover:bg-surface-2" aria-label="Profile menu"><Avatar name="শামীম রেজা" size={32} /></button>}>
                {(close) => (
                  <>
                    <div className="px-2.5 pb-2 pt-1.5">
                      <p className="text-sm font-semibold text-ink">শামীম রেজা</p>
                      <p className="text-xs text-muted">Super Admin · Prostuti</p>
                    </div>
                    <div className="my-1 h-px bg-line" />
                    <MenuItem href="/admin/settings" onClick={close} icon={<Settings className="size-4" />}>{t("সেটিংস", "Settings")}</MenuItem>
                    <MenuItem href="/dashboard" onClick={close} icon={<UserRound className="size-4" />}>{t("স্টুডেন্ট অ্যাপ", "Student app")}</MenuItem>
                    <MenuItem href="/" onClick={close} icon={<GraduationCap className="size-4" />}>{t("পাবলিক ওয়েবসাইট", "Public website")}</MenuItem>
                    <MenuItem danger icon={<LogOut className="size-4" />} onClick={() => { close(); router.push("/login"); }}>{t("লগআউট", "Log out")}</MenuItem>
                  </>
                )}
              </Menu>
            </div>
          </div>
        </header>
        <main key={pathname} className="w-full flex-1 px-4 pb-16 pt-6 sm:px-6 xl:px-8">{children}</main>
      </div>
      <CommandPalette open={search} onClose={() => setSearch(false)} items={paletteItems} placeholder={t("শিক্ষার্থী, প্রশ্ন বা পেজ খুঁজুন…", "Search students, questions or pages…")} />
    </div>
  );
}
