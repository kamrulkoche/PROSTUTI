"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Bell, BookOpen, ChevronsLeft, ChevronsRight, ClipboardList, Crown, Flame, Globe, Home, LayoutGrid, LogOut, Menu as MenuIcon, Search, Settings, ShieldCheck, Sparkles, Timer, UserRound, CalendarCheck2,
} from "lucide-react";
import { Logo, LogoMark, LangSwitch, ThemeToggle } from "@/components/brand";
import { CommandPalette, type PaletteItem } from "@/components/command-palette";
import { Avatar, Badge, DemoBadge, Kbd } from "@/components/ui/primitives";
import { Drawer, Menu, MenuItem } from "@/components/ui/overlay";
import { computeStreak, useStore, usePlan } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import { cn, timeAgo } from "@/lib/utils";
import { STUDENT_NAV, isActive } from "./nav";

function SidebarNav({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const t = useT();
  const n = useN();
  const unread = useStore((s) => s.notifications.filter((x) => !x.read).length);
  const newMistakes = useStore((s) => s.mistakes.filter((m) => m.status === "new").length);
  return (
    <nav className="space-y-5 px-3 py-4" aria-label="Student">
      {STUDENT_NAV.map((g) => (
        <div key={g.group[0]}>
          {!collapsed && <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle">{t(g.group[0], g.group[1])}</p>}
          <ul className="space-y-0.5">
            {g.items.map((it) => {
              const active = isActive(pathname, it.href);
              const count = it.badge === "notifications" ? unread : it.badge === "mistakes" ? newMistakes : 0;
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    onClick={onNavigate}
                    title={collapsed ? t(it.bn, it.en) : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-[14px] font-medium transition-colors",
                      active ? "bg-primary-soft text-primary" : "text-ink-2 hover:bg-surface-2 hover:text-ink",
                      collapsed && "justify-center px-0",
                    )}
                  >
                    <it.icon className={cn("size-[18px] shrink-0", active ? "text-primary" : "text-muted group-hover:text-ink")} />
                    {!collapsed && <span className="flex-1 truncate">{t(it.bn, it.en)}</span>}
                    {count > 0 && (collapsed ? <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-danger" /> : <span className="rounded-full bg-danger px-1.5 text-[10.5px] font-semibold leading-[18px] text-white">{n(count)}</span>)}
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

function PlanCard({ collapsed }: { collapsed?: boolean }) {
  const plan = usePlan();
  const t = useT();
  if (collapsed) return null;
  return (
    <div className="mx-3 mb-3 rounded-xl border border-line bg-surface-2 p-3.5">
      <div className="flex items-center gap-2">
        <Crown className="size-4 text-warning" />
        <span className="text-[13px] font-semibold text-ink">{t(`${plan.name} প্ল্যান`, `${plan.nameEn} plan`)}</span>
      </div>
      <p className="mt-1 text-xs text-muted">{plan.id === "premium" ? t("সর্বোচ্চ সীমা সক্রিয়", "Highest limits active") : t("আরও পরীক্ষা ও AI প্রশ্নের জন্য আপগ্রেড করুন", "Upgrade for more exams & AI")}</p>
      {plan.id !== "premium" && (
        <Link href="/dashboard/membership" className="mt-2.5 inline-flex text-[12.5px] font-semibold text-primary hover:underline">
          {t("আপগ্রেড দেখুন →", "See upgrades →")}
        </Link>
      )}
    </div>
  );
}

function NotificationsMenu() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const notifications = useStore((s) => s.notifications);
  const markAll = useStore((s) => s.markAllNotifications);
  const mark = useStore((s) => s.markNotification);
  const router = useRouter();
  const unread = notifications.filter((x) => !x.read).length;
  return (
    <Menu
      className="w-[min(92vw,360px)] !p-0"
      trigger={(_, toggle) => (
        <button onClick={toggle} aria-label={t("নোটিফিকেশন", "Notifications")} className="relative inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink">
          <Bell className="size-[18px]" />
          {unread > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-danger ring-2 ring-surface" />}
        </button>
      )}
    >
      {(close) => (
        <div>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-semibold text-ink">{t("নোটিফিকেশন", "Notifications")}</p>
            {unread > 0 && (
              <button onClick={markAll} className="text-xs font-medium text-primary hover:underline">
                {t("সব পড়া হয়েছে", "Mark all read")}
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto p-1.5">
            {notifications.slice(0, 5).map((nt) => (
              <button
                key={nt.id}
                onClick={() => {
                  mark(nt.id);
                  close();
                  if (nt.href) router.push(nt.href);
                }}
                className="flex w-full gap-3 rounded-lg px-2.5 py-2.5 text-left hover:bg-surface-2"
              >
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", nt.read ? "bg-transparent" : "bg-primary")} />
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-medium text-ink">{nt.title}</span>
                  <span className="mt-0.5 block text-xs text-muted">{nt.body}</span>
                  <span className="mt-1 block text-[11px] text-subtle">{timeAgo(nt.at, lang)}</span>
                </span>
              </button>
            ))}
          </div>
          <Link href="/dashboard/notifications" onClick={close} className="block border-t border-line py-2.5 text-center text-[13px] font-medium text-primary hover:bg-surface-2">
            {t("সব নোটিফিকেশন দেখুন", "View all notifications")}
          </Link>
        </div>
      )}
    </Menu>
  );
}

function useSearchItems(): PaletteItem[] {
  const t = useT();
  const n = useN();
  const subjects = useStore((s) => s.subjects);
  const chapters = useStore((s) => s.chapters);
  const lessons = useStore((s) => s.lessons);
  return useMemo(() => {
    const pages: PaletteItem[] = STUDENT_NAV.flatMap((g) => g.items.map((i) => ({ id: i.href, label: t(i.bn, i.en), href: i.href, group: t("পাতা", "Pages"), icon: <i.icon className="size-4" /> })));
    const subj: PaletteItem[] = subjects.filter((s) => s.status === "published").map((s) => ({ id: s.id, label: s.name, sub: s.nameEn, href: `/dashboard/subjects/${s.id}`, group: t("বিষয়", "Subjects"), icon: <BookOpen className="size-4" /> }));
    const ch: PaletteItem[] = chapters.filter((c) => c.status === "published").map((c) => ({ id: c.id, label: c.name, sub: `${subjects.find((s) => s.id === c.subjectId)?.name} · ${t("অধ্যায়", "Chapter")} ${n(c.order)}`, href: `/dashboard/subjects/${c.subjectId}/${c.id}`, group: t("অধ্যায়", "Chapters") }));
    const ls: PaletteItem[] = lessons.filter((l) => l.status === "published").map((l) => ({ id: l.id, label: l.title, sub: subjects.find((s) => s.id === l.subjectId)?.name, href: `/dashboard/lessons/${l.id}`, group: t("লেসন", "Lessons") }));
    return [...pages, ...subj, ...ch, ...ls];
  }, [subjects, chapters, lessons, t, n]);
}

function ActiveExamBanner() {
  const exam = useStore((s) => s.activeExam);
  const pathname = usePathname();
  const t = useT();
  const n = useN();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!exam || pathname.startsWith("/dashboard/exams/")) return null;
  const left = Math.max(0, Math.round((exam.endsAt - now) / 1000));
  return (
    <div className="border-b border-warning/30 bg-warning-soft">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-[13px] sm:px-6">
        <span className="flex items-center gap-2 text-ink">
          <Timer className="size-4 text-warning" />
          <b className="font-semibold">{t("একটি পরীক্ষা চলছে", "An exam is in progress")}</b>
          <span className="text-muted">
            · {exam.title} · {t("বাকি", "left")} {n(`${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`)}
          </span>
        </span>
        <Link href={`/dashboard/exams/${exam.id}`} className="font-semibold text-warning hover:underline">
          {t("পরীক্ষায় ফিরে যান →", "Resume exam →")}
        </Link>
      </div>
    </div>
  );
}

const BOTTOM = [
  { href: "/dashboard", icon: Home, bn: "হোম", en: "Home" },
  { href: "/dashboard/study-plan", icon: CalendarCheck2, bn: "প্ল্যান", en: "Plan" },
  { href: "/dashboard/exams", icon: ClipboardList, bn: "পরীক্ষা", en: "Exams" },
  { href: "/dashboard/ai-tutor", icon: Sparkles, bn: "AI", en: "AI" },
];

export function StudentShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const t = useT();
  const n = useN();
  const router = useRouter();
  const profile = useStore((s) => s.profile);
  const streak = useStore((s) => computeStreak(s.studyLog));
  const plan = usePlan();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const items = useSearchItems();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(localStorage.getItem("prostuti-sidebar") === "1");
  }, []);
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

  const toggleCollapse = () => {
    localStorage.setItem("prostuti-sidebar", collapsed ? "0" : "1");
    setCollapsed(!collapsed);
  };

  // Distraction-free exam screen
  const inExam = /^\/dashboard\/exams\/[^/]+$/.test(pathname);
  if (inExam) return <>{children}</>;

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside className={cn("fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-surface transition-[width] duration-200 lg:flex", collapsed ? "w-[72px]" : "w-64")}>
        <div className={cn("flex h-16 shrink-0 items-center border-b border-line", collapsed ? "justify-center" : "justify-between px-4")}>
          {collapsed ? (
            <Link href="/" aria-label="Prostuti">
              <LogoMark />
            </Link>
          ) : (
            <Logo />
          )}
          {!collapsed && <DemoBadge />}
        </div>
        <div className="flex-1 overflow-y-auto">
          <SidebarNav collapsed={collapsed} />
        </div>
        <PlanCard collapsed={collapsed} />
        <button onClick={toggleCollapse} className="flex h-11 shrink-0 items-center justify-center gap-2 border-t border-line text-[13px] text-muted hover:bg-surface-2 hover:text-ink" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <ChevronsRight className="size-4" /> : (<><ChevronsLeft className="size-4" />{t("সাইডবার ছোট করুন", "Collapse")}</>)}
        </button>
      </aside>

      <div className={cn("flex min-h-dvh flex-col transition-[padding] duration-200", collapsed ? "lg:pl-[72px]" : "lg:pl-64")}>
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-2 px-4 sm:px-6">
            <button className="-ml-1 inline-flex size-9 items-center justify-center rounded-lg text-ink hover:bg-surface-2 lg:hidden" aria-label="মেনু" onClick={() => setDrawer(true)}>
              <MenuIcon className="size-5" />
            </button>
            <Link href="/dashboard" className="lg:hidden" aria-label="Prostuti">
              <LogoMark size={28} />
            </Link>
            <button onClick={() => setSearch(true)} className="ml-1 hidden h-9 w-full max-w-sm items-center gap-2 rounded-lg border border-line bg-surface px-3 text-[13.5px] text-subtle transition-colors hover:border-line-strong sm:flex">
              <Search className="size-4" />
              <span className="flex-1 text-left">{t("লেসন, অধ্যায় খুঁজুন…", "Search lessons, chapters…")}</span>
              <Kbd>Ctrl K</Kbd>
            </button>
            <div className="ml-auto flex items-center gap-1">
              <button onClick={() => setSearch(true)} className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 sm:hidden" aria-label="Search">
                <Search className="size-[18px]" />
              </button>
              <Link href="/dashboard/progress" className="mr-1 hidden items-center gap-1.5 rounded-lg bg-warning-soft px-2.5 py-1.5 text-[13px] font-semibold text-warning sm:flex" title={t("স্টাডি স্ট্রিক", "Study streak")}>
                <Flame className="size-4" /> {t(`${n(streak)} দিন`, `${streak} days`)}
              </Link>
              <span className="hidden md:inline-flex"><LangSwitch /></span>
              <ThemeToggle />
              <NotificationsMenu />
              <Menu
                trigger={(_, toggle) => (
                  <button onClick={toggle} className="ml-1 flex items-center gap-2 rounded-lg p-1 hover:bg-surface-2" aria-label="Profile menu">
                    <Avatar name={profile.name} size={32} />
                  </button>
                )}
              >
                {(close) => (
                  <>
                    <div className="px-2.5 pb-2 pt-1.5">
                      <p className="text-sm font-semibold text-ink">{profile.name}</p>
                      <p className="text-xs text-muted">{profile.className} · {profile.group}</p>
                      <Badge tone="primary" className="mt-2">
                        <Crown className="size-3" /> {t(plan.name, plan.nameEn)}
                      </Badge>
                    </div>
                    <div className="my-1 h-px bg-line" />
                    <MenuItem href="/dashboard/profile" onClick={close} icon={<UserRound className="size-4" />}>{t("প্রোফাইল", "Profile")}</MenuItem>
                    <MenuItem href="/dashboard/membership" onClick={close} icon={<Crown className="size-4" />}>{t("মেম্বারশিপ", "Membership")}</MenuItem>
                    <MenuItem href="/dashboard/settings" onClick={close} icon={<Settings className="size-4" />}>{t("সেটিংস", "Settings")}</MenuItem>
                    <div className="my-1 h-px bg-line" />
                    <MenuItem href="/admin" onClick={close} icon={<ShieldCheck className="size-4" />}>{t("অ্যাডমিন ডেমো", "Admin demo")}</MenuItem>
                    <MenuItem href="/" onClick={close} icon={<Globe className="size-4" />}>{t("পাবলিক ওয়েবসাইট", "Public website")}</MenuItem>
                    <MenuItem danger icon={<LogOut className="size-4" />} onClick={() => { close(); router.push("/login"); }}>{t("লগআউট", "Log out")}</MenuItem>
                  </>
                )}
              </Menu>
            </div>
          </div>
        </header>
        <ActiveExamBanner />
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-28 pt-6 sm:px-6 lg:pb-12">{children}</main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden" aria-label="Bottom">
        <div className="grid grid-cols-5">
          {BOTTOM.map((b) => {
            const active = isActive(pathname, b.href);
            return (
              <Link key={b.href} href={b.href} className={cn("flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium", active ? "text-primary" : "text-muted")}>
                <b.icon className="size-5" />
                {t(b.bn, b.en)}
              </Link>
            );
          })}
          <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium text-muted">
            <LayoutGrid className="size-5" />
            {t("আরও", "More")}
          </button>
        </div>
      </nav>

      <Drawer open={drawer} onClose={() => setDrawer(false)} side="left" width="max-w-[300px]" title={<Logo />}>
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <span className="text-[13px] text-muted">{t("ভাষা", "Language")}</span>
          <LangSwitch />
        </div>
        <SidebarNav onNavigate={() => setDrawer(false)} />
        <PlanCard />
      </Drawer>
      <CommandPalette open={search} onClose={() => setSearch(false)} items={items} />
    </div>
  );
}
