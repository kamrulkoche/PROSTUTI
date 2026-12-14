"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, GraduationCap, Menu as MenuIcon, ShieldCheck, Smartphone } from "lucide-react";
import { Logo, LangSwitch, ThemeToggle } from "@/components/brand";
import { Button, DemoBadge } from "@/components/ui/primitives";
import { Drawer, Modal } from "@/components/ui/overlay";
import { useT } from "@/lib/i18n";
import { usePwaInstall } from "@/lib/pwa";
import { cn } from "@/lib/utils";

export function usePublicNav() {
  const t = useT();
  return [
    { href: "/", label: t("হোম", "Home") },
    { href: "/features", label: t("ফিচার", "Features") },
    { href: "/pricing", label: t("প্রাইসিং", "Pricing") },
    { href: "/about", label: t("আমাদের সম্পর্কে", "About") },
    { href: "/faq", label: t("FAQ", "FAQ") },
    { href: "/contact", label: t("যোগাযোগ", "Contact") },
  ];
}

export function DemoBar() {
  const t = useT();
  return (
    <div className="border-b border-line bg-surface-2/70 text-[12.5px]">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 text-muted">
          <DemoBadge />
          <span className="hidden truncate sm:inline">{t("ক্লায়েন্ট প্রেজেন্টেশনের জন্য ইন্টারঅ্যাকটিভ ডেমো — সব ডেটা নমুনা", "Interactive client demo — all data is sample data")}</span>
        </div>
        <div className="flex shrink-0 items-center gap-3 font-medium">
          <Link href="/dashboard" className="flex items-center gap-1 text-primary hover:underline">
            <GraduationCap className="size-3.5" />
            {t("শিক্ষার্থী ডেমো", "Student demo")}
          </Link>
          <span className="text-line-strong">|</span>
          <Link href="/admin" className="flex items-center gap-1 text-primary hover:underline">
            <ShieldCheck className="size-3.5" />
            {t("অ্যাডমিন ডেমো", "Admin demo")}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const nav = usePublicNav();
  const pathname = usePathname();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 8);
    h();
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <header className={cn("sticky top-0 z-50 transition-colors", scrolled ? "border-b border-line bg-bg/85 backdrop-blur-md" : "border-b border-transparent bg-bg")}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn("rounded-lg px-3 py-2 text-[14px] font-medium transition-colors", pathname === n.href ? "text-ink" : "text-muted hover:text-ink")}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <span className="hidden sm:inline-flex"><LangSwitch /></span>
          <ThemeToggle />
          <Button href="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
            {t("লগইন", "Login")}
          </Button>
          <Button href="/register" size="sm" className="hidden sm:inline-flex">
            {t("শুরু করুন", "Get Started")}
          </Button>
          <button className="inline-flex size-9 items-center justify-center rounded-lg text-ink hover:bg-surface-2 lg:hidden" aria-label="মেনু" onClick={() => setOpen(true)}>
            <MenuIcon className="size-5" />
          </button>
        </div>
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} title={<Logo />} width="max-w-sm">
        <nav className="flex flex-col p-3" aria-label="Mobile">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={cn("rounded-lg px-3 py-3 text-[15px] font-medium", pathname === n.href ? "bg-primary-soft text-primary" : "text-ink-2 hover:bg-surface-2")}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="space-y-2 border-t border-line p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-muted">{t("ভাষা", "Language")}</span>
            <LangSwitch />
          </div>
          <Button href="/register" className="w-full" onClick={() => setOpen(false)}>
            {t("এখনই শুরু করুন", "Get started")}
          </Button>
          <Button href="/login" variant="outline" className="w-full" onClick={() => setOpen(false)}>
            {t("লগইন", "Login")}
          </Button>
        </div>
      </Drawer>
    </header>
  );
}

export function InstallAppButton({ className }: { className?: string }) {
  const { canPrompt, install, installed } = usePwaInstall();
  const t = useT();
  const [help, setHelp] = useState(false);
  if (installed) return null;
  return (
    <>
      <Button variant="outline" size="sm" className={className} icon={<Smartphone className="size-4" />} onClick={() => (canPrompt ? install() : setHelp(true))}>
        {t("অ্যাপ ইনস্টল করুন", "Install app")}
      </Button>
      <Modal open={help} onClose={() => setHelp(false)} title={t("Prostuti ইনস্টল করুন", "Install Prostuti")} description={t("Prostuti একটি ইনস্টলযোগ্য ওয়েব অ্যাপ (PWA)", "Prostuti is an installable web app (PWA)")} size="sm">
        <ul className="space-y-3 text-sm text-ink-2">
          <li>
            <b>Android / Chrome:</b> {t("ব্রাউজার মেনু (⋮) → “অ্যাপ ইনস্টল করুন” / “Add to Home screen”।", "Browser menu (⋮) → “Install app”.")}
          </li>
          <li>
            <b>iPhone / Safari:</b> {t("Share বাটন → “Add to Home Screen”।", "Share → “Add to Home Screen”.")}
          </li>
          <li>
            <b>Desktop Chrome / Edge:</b> {t("অ্যাড্রেস বারের ইনস্টল আইকনে ক্লিক করুন।", "Click the install icon in the address bar.")}
          </li>
        </ul>
        <p className="mt-4 rounded-lg bg-surface-2 p-3 text-xs text-muted">{t("ইনস্টল প্রম্পট শুধু সমর্থিত ব্রাউজারে এবং প্রোডাকশন বিল্ডে (HTTPS) সরাসরি দেখা যায়।", "The native install prompt appears only in supported browsers on the production (HTTPS) build.")}</p>
      </Modal>
    </>
  );
}

export function SiteFooter() {
  const t = useT();
  const cols = [
    { title: t("প্রোডাক্ট", "Product"), links: [["/features", t("ফিচার", "Features")], ["/pricing", t("প্রাইসিং", "Pricing")], ["/faq", "FAQ"]] },
    { title: t("প্রতিষ্ঠান", "Company"), links: [["/about", t("আমাদের সম্পর্কে", "About")], ["/contact", t("যোগাযোগ", "Contact")]] },
    { title: t("আইনি", "Legal"), links: [["/privacy-policy", t("গোপনীয়তা নীতি", "Privacy Policy")], ["/terms", t("শর্তাবলি", "Terms")]] },
    { title: t("ডেমো", "Demo"), links: [["/dashboard", t("শিক্ষার্থী ড্যাশবোর্ড", "Student dashboard")], ["/admin", t("অ্যাডমিন প্যানেল", "Admin panel")], ["/login", t("লগইন", "Login")]] },
  ];
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {t("পরিকল্পিত পড়াশোনা, প্রশ্নব্যাংকভিত্তিক পরীক্ষা ও স্মার্ট বিশ্লেষণ—বাংলাদেশি শিক্ষার্থীদের প্রস্তুতির নির্ভরযোগ্য সঙ্গী।", "Planned study, question-bank exams and smart analytics — a reliable preparation partner for Bangladeshi students.")}
            </p>
            <InstallAppButton className="mt-5" />
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {cols.map((c) => (
              <div key={c.title}>
                <p className="text-[13px] font-semibold text-ink">{c.title}</p>
                <ul className="mt-3 space-y-2.5">
                  {c.links.map(([href, label]) => (
                    <li key={href}>
                      <Link href={href} className="text-[13.5px] text-muted hover:text-ink">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-[12.5px] text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>© ২০২৬ Prostuti · {t("পরিকল্পনা ও উন্নয়নে", "Designed & built by")} BISWAS IT FIRM</p>
          <div className="flex items-center gap-3">
            <DemoBadge />
            <span>{t("ডেমোতে দেখানো মূল্য ও পরিসংখ্যান উদাহরণমাত্র", "Prices & figures shown are illustrative")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function CtaBand() {
  const t = useT();
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-[#14183a] px-6 py-12 text-center sm:px-12 sm:py-16">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-[0.08]" />
        <h2 className="relative text-2xl font-bold text-white sm:text-[32px] sm:leading-tight">{t("আজ থেকেই শুরু হোক পরিকল্পিত প্রস্তুতি", "Start your planned preparation today")}</h2>
        <p className="relative mx-auto mt-3 max-w-xl text-[15px] text-white/70">{t("ফ্রি প্ল্যানে শুরু করুন—কোনো কার্ড লাগবে না। প্রস্তুত হলে আপগ্রেড করুন।", "Start on the Free plan — no card needed. Upgrade when you're ready.")}</p>
        <div className="relative mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href="/register" size="lg" className="!bg-white !text-[#14183a] hover:!bg-white/90">
            {t("এখনই শুরু করুন", "Get started now")} <ArrowRight className="size-4" />
          </Button>
          <Button href="/dashboard" size="lg" variant="ghost" className="text-white hover:bg-white/10 hover:text-white">
            {t("ডেমো ড্যাশবোর্ড দেখুন", "View demo dashboard")}
          </Button>
        </div>
      </div>
    </section>
  );
}
