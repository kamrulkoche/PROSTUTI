"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, Download, KeyRound, LogOut, MessageSquare, Monitor, Moon, RotateCcw, Smartphone, Sun } from "lucide-react";
import { Badge, Button, Card, CardHeader, Field, Input, PageHeader, Segmented, Switch } from "@/components/ui/primitives";
import { ConfirmDialog, Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { usePwaInstall } from "@/lib/pwa";
import { useT } from "@/lib/i18n";

function Row({ title, desc, children }: { title: string; desc?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="text-[14.5px] font-medium text-ink">{title}</p>
        {desc && <p className="mt-0.5 text-[12.5px] text-muted">{desc}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export default function SettingsView() {
  const t = useT();
  const toast = useToast();
  const router = useRouter();
  const theme = useStore((s) => s.theme);
  const lang = useStore((s) => s.lang);
  const reminders = useStore((s) => s.reminders);
  const { setTheme, setLang, setReminders, resetDemo } = useStore.getState();
  const pwa = usePwaInstall();
  const [resetOpen, setResetOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState({ cur: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState("");
  const [installHelp, setInstallHelp] = useState(false);

  const rem = (k: keyof typeof reminders, v: boolean | string) => {
    setReminders({ [k]: v });
    toast(t("সেটিং সংরক্ষিত হয়েছে", "Setting saved"), { tone: "info" });
  };

  function changePw() {
    if (pw.cur.length < 6) return setPwErr(t("বর্তমান পাসওয়ার্ড দিন", "Enter your current password"));
    if (pw.next.length < 8) return setPwErr(t("নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষর", "New password must be 8+ characters"));
    if (pw.next !== pw.confirm) return setPwErr(t("পাসওয়ার্ড মেলেনি", "Passwords don't match"));
    setPwOpen(false);
    setPw({ cur: "", next: "", confirm: "" });
    toast(t("পাসওয়ার্ড পরিবর্তিত হয়েছে (ডেমো)", "Password changed (demo)"));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title={t("সেটিংস", "Settings")} subtitle={t("রিমাইন্ডার, থিম, ভাষা, অ্যাপ ইনস্টল ও অ্যাকাউন্ট।", "Reminders, theme, language, app install and account.")} />

      <Card>
        <CardHeader title={t("স্টাডি রিমাইন্ডার", "Study reminders")} icon={<Bell className="size-4" />} />
        <div className="divide-y divide-line">
          <Row title={t("দৈনিক রিমাইন্ডারের সময়", "Daily reminder time")} desc={t("প্রতিদিন এই সময়ে আজকের স্টাডি মিশনের কথা মনে করিয়ে দেওয়া হবে", "We'll remind you about today's study mission at this time")}>
            <Input type="time" value={reminders.dailyTime} onChange={(e) => rem("dailyTime", e.target.value)} className="h-9 w-32" aria-label={t("সময়", "Time")} />
          </Row>
          <Row title={t("ইমেইল রিমাইন্ডার", "Email reminders")} desc={t("দৈনিক টাস্ক ও সাপ্তাহিক সারাংশ", "Daily tasks and weekly digest")}><Switch checked={reminders.email} onChange={(v) => rem("email", v)} label="Email" /></Row>
          <Row title={t("ব্রাউজার পুশ নোটিফিকেশন", "Browser push notifications")} desc={t("ব্রাউজার বা ইনস্টল করা অ্যাপে নোটিফিকেশন", "Notifications in the browser or installed app")}>
            <Switch checked={reminders.push} onChange={async (v) => {
              if (v && typeof Notification !== "undefined" && Notification.permission === "default") {
                const p = await Notification.requestPermission();
                if (p !== "granted") return toast(t("ব্রাউজার অনুমতি দেওয়া হয়নি", "Browser permission not granted"), { tone: "warning" });
              }
              rem("push", v);
            }} label="Push" />
          </Row>
          <Row title={t("SMS রিমাইন্ডার", "SMS reminders")} desc={<span className="flex items-center gap-1.5"><Badge tone="warning">{t("অনুমোদন সাপেক্ষ", "Subject to approval")}</Badge> {t("SMS গেটওয়ে ক্লায়েন্টের অনুমোদনের পর যুক্ত হবে", "SMS gateway added after client approval")}</span>}>
            <Switch checked={false} onChange={() => {}} label="SMS" disabled />
          </Row>
          <Row title={t("স্ট্রিক অ্যালার্ট", "Streak alerts")} desc={t("স্ট্রিক ভাঙার আগে মনে করিয়ে দেওয়া", "Reminder before your streak breaks")}><Switch checked={reminders.streak} onChange={(v) => rem("streak", v)} label="Streak" /></Row>
          <Row title={t("পরীক্ষার রিমাইন্ডার", "Exam reminders")} desc={t("নির্ধারিত মডেল টেস্টের আগে", "Before scheduled model tests")}><Switch checked={reminders.exam} onChange={(v) => rem("exam", v)} label="Exam" /></Row>
          <Row title={t("মেম্বারশিপ মেয়াদ সতর্কতা", "Membership expiry alerts")} desc={t("মেয়াদ শেষ হওয়ার ৭ দিন ও ১ দিন আগে", "7 days and 1 day before expiry")}><Switch checked={reminders.expiry} onChange={(v) => rem("expiry", v)} label="Expiry" /></Row>
        </div>
      </Card>

      <Card>
        <CardHeader title={t("প্রদর্শন", "Appearance")} icon={<Monitor className="size-4" />} />
        <div className="divide-y divide-line">
          <Row title={t("থিম", "Theme")}>
            <Segmented size="sm" value={theme} onChange={(v) => setTheme(v)} options={[{ value: "light", label: <span className="flex items-center gap-1.5"><Sun className="size-3.5" />{t("লাইট", "Light")}</span> }, { value: "dark", label: <span className="flex items-center gap-1.5"><Moon className="size-3.5" />{t("ডার্ক", "Dark")}</span> }]} />
          </Row>
          <Row title={t("ভাষা", "Language")} desc={t("ইন্টারফেসের ভাষা; শিক্ষামূলক কনটেন্ট বাংলায় থাকবে", "Interface language; learning content stays in Bangla")}>
            <Segmented size="sm" value={lang} onChange={(v) => setLang(v)} options={[{ value: "bn", label: "বাংলা" }, { value: "en", label: "English" }]} />
          </Row>
        </div>
      </Card>

      <Card>
        <CardHeader title={t("অ্যাপ হিসেবে ইনস্টল", "Install as app")} icon={<Smartphone className="size-4" />} />
        <Row title={t("Prostuti হোম স্ক্রিনে যোগ করুন", "Add Prostuti to your home screen")} desc={pwa.installed ? t("ইতিমধ্যে ইনস্টল করা আছে", "Already installed") : t("মোবাইল বা ডেস্কটপে অ্যাপের মতো দ্রুত খুলুন (PWA)", "Open it like an app on mobile or desktop (PWA)")}>
          <Button size="sm" variant="outline" icon={<Download className="size-4" />} disabled={pwa.installed} onClick={async () => { if (pwa.canPrompt) { const ok = await pwa.install(); if (ok) toast(t("অ্যাপ ইনস্টল হয়েছে", "App installed")); } else setInstallHelp(true); }}>
            {pwa.installed ? t("ইনস্টল করা", "Installed") : t("ইনস্টল", "Install")}
          </Button>
        </Row>
      </Card>

      <Card>
        <CardHeader title={t("অ্যাকাউন্ট", "Account")} icon={<KeyRound className="size-4" />} />
        <div className="divide-y divide-line">
          <Row title={t("পাসওয়ার্ড পরিবর্তন", "Change password")}><Button size="sm" variant="outline" onClick={() => { setPwOpen(true); setPwErr(""); }}>{t("পরিবর্তন", "Change")}</Button></Row>
          <Row title={t("সাপোর্টে যোগাযোগ", "Contact support")} desc={t("অ্যাকাউন্ট, পেমেন্ট বা কনটেন্ট সংক্রান্ত সমস্যা", "Account, payment or content issues")}><Button size="sm" variant="outline" href="/contact" icon={<MessageSquare className="size-4" />}>{t("যোগাযোগ", "Contact")}</Button></Row>
          <Row title={t("ডেমো ডেটা রিসেট", "Reset demo data")} desc={t("সব টাস্ক, পরীক্ষা, নোট ও পরিবর্তন শুরুর অবস্থায় ফিরিয়ে আনুন", "Restore tasks, exams, notes and all changes to the starting state")}><Button size="sm" variant="outline" icon={<RotateCcw className="size-4" />} onClick={() => setResetOpen(true)}>{t("রিসেট", "Reset")}</Button></Row>
          <Row title={t("লগ আউট", "Log out")}><Button size="sm" variant="danger" icon={<LogOut className="size-4" />} onClick={() => { toast(t("লগ আউট হয়েছে (ডেমো)", "Logged out (demo)"), { tone: "info" }); router.push("/login"); }}>{t("লগ আউট", "Log out")}</Button></Row>
        </div>
      </Card>

      <ConfirmDialog open={resetOpen} onClose={() => setResetOpen(false)} onConfirm={() => { resetDemo(); toast(t("ডেমো ডেটা রিসেট হয়েছে", "Demo data reset")); router.push("/dashboard"); }} title={t("ডেমো ডেটা রিসেট করবেন?", "Reset demo data?")} body={t("আপনার করা সব পরিবর্তন মুছে যাবে এবং নমুনা ডেটা ফিরে আসবে।", "All your changes will be cleared and the sample data restored.")} confirmLabel={t("রিসেট করুন", "Reset")} cancelLabel={t("বাতিল", "Cancel")} />
      <Modal open={pwOpen} onClose={() => setPwOpen(false)} title={t("পাসওয়ার্ড পরিবর্তন", "Change password")} size="sm" footer={<><Button variant="outline" onClick={() => setPwOpen(false)}>{t("বাতিল", "Cancel")}</Button><Button onClick={changePw}>{t("পরিবর্তন করুন", "Change")}</Button></>}>
        <div className="space-y-3">
          <Field label={t("বর্তমান পাসওয়ার্ড", "Current password")}><Input type="password" value={pw.cur} onChange={(e) => { setPw({ ...pw, cur: e.target.value }); setPwErr(""); }} /></Field>
          <Field label={t("নতুন পাসওয়ার্ড", "New password")}><Input type="password" value={pw.next} onChange={(e) => { setPw({ ...pw, next: e.target.value }); setPwErr(""); }} /></Field>
          <Field label={t("নতুন পাসওয়ার্ড আবার", "Confirm new password")} error={pwErr}><Input type="password" value={pw.confirm} onChange={(e) => { setPw({ ...pw, confirm: e.target.value }); setPwErr(""); }} /></Field>
          <p className="text-[12px] text-subtle">{t("ডেমো: কোনো আসল অ্যাকাউন্ট পরিবর্তন হয় না।", "Demo: no real account is changed.")}</p>
        </div>
      </Modal>
      <Modal open={installHelp} onClose={() => setInstallHelp(false)} title={t("কীভাবে ইনস্টল করবেন", "How to install")} size="sm">
        <ul className="space-y-2.5 text-[14px] text-ink-2">
          <li><b>Android (Chrome):</b> {t("মেনু ⋮ → ‘Add to Home screen’", "Menu ⋮ → ‘Add to Home screen’")}</li>
          <li><b>iPhone (Safari):</b> {t("শেয়ার → ‘Add to Home Screen’", "Share → ‘Add to Home Screen’")}</li>
          <li><b>Desktop (Chrome/Edge):</b> {t("অ্যাড্রেস বারের ইনস্টল আইকন", "Install icon in the address bar")}</li>
        </ul>
      </Modal>
    </div>
  );
}
