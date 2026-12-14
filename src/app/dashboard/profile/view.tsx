"use client";

import { useState } from "react";
import { Award, CalendarDays, Clock, Flame, GraduationCap, Mail, Phone, Save, School, Target, Trophy } from "lucide-react";
import { Avatar, Badge, Button, Card, CardHeader, Field, Input, PageHeader, Select } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { usePlan, useStore } from "@/lib/store";
import { useAccuracyStats, useStudyTotals } from "@/lib/selectors";
import { useDate, useN, useT } from "@/lib/i18n";
import type { StudentProfile } from "@/lib/types";
import { fmtMinutes } from "@/lib/utils";

export default function ProfileView() {
  const t = useT();
  const n = useN();
  const d = useDate();
  const toast = useToast();
  const plan = usePlan();
  const lang = useStore((s) => s.lang);
  const profile = useStore((s) => s.profile);
  const attempts = useStore((s) => s.attempts);
  const updateProfile = useStore((s) => s.updateProfile);
  const totals = useStudyTotals();
  const acc = useAccuracyStats();
  const [form, setForm] = useState<StudentProfile>(profile);
  const [errors, setErrors] = useState<Partial<Record<keyof StudentProfile, string>>>({});
  const dirty = JSON.stringify(form) !== JSON.stringify(profile);

  function save() {
    const e: typeof errors = {};
    if (form.name.trim().length < 3) e.name = t("পূর্ণ নাম লিখুন", "Enter your full name");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = t("সঠিক ইমেইল দিন", "Enter a valid email");
    if (!/^01[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, ""))) e.phone = t("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)", "Enter a valid mobile number (01XXXXXXXXX)");
    if (!form.examDate) e.examDate = t("পরীক্ষার তারিখ দিন", "Set your exam date");
    setErrors(e);
    if (Object.keys(e).length) return;
    updateProfile({ ...form, firstName: form.name.trim().split(" ")[0] });
    toast(t("প্রোফাইল সংরক্ষিত হয়েছে", "Profile saved"));
  }

  const set = <K extends keyof StudentProfile>(k: K, v: StudentProfile[K]) => { setForm({ ...form, [k]: v }); setErrors({ ...errors, [k]: undefined }); };
  const best = attempts.reduce((m, a) => Math.max(m, a.accuracy), 0);

  return (
    <div>
      <PageHeader title={t("প্রোফাইল", "Profile")} subtitle={t("আপনার তথ্য ও একাডেমিক লক্ষ্য — স্টাডি প্ল্যান ও রিমাইন্ডার এগুলোর উপর ভিত্তি করে তৈরি হয়।", "Your details and academic goals — study plans and reminders are built from these.")} />
      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card className="p-6 text-center">
            <div className="flex justify-center"><Avatar name={profile.name} size={84} /></div>
            <p className="mt-4 text-[19px] font-bold text-ink">{profile.name}</p>
            <p className="text-[13px] text-muted">{profile.className} · {profile.group} · {profile.board}</p>
            <div className="mt-3 flex justify-center gap-2"><Badge tone="primary">{t(plan.name, plan.nameEn)}</Badge><Badge tone="warning"><Flame className="size-3" /> {t(`${n(totals.streak)} দিন`, `${totals.streak} days`)}</Badge></div>
            <div className="mt-6 space-y-2.5 border-t border-line pt-5 text-left text-[13.5px]">
              <p className="flex items-center gap-2.5 text-ink-2"><Mail className="size-4 text-muted" /> <span className="truncate">{profile.email}</span></p>
              <p className="flex items-center gap-2.5 text-ink-2"><Phone className="size-4 text-muted" /> {profile.phone}</p>
              <p className="flex items-center gap-2.5 text-ink-2"><School className="size-4 text-muted" /> {profile.institution}</p>
              <p className="flex items-center gap-2.5 text-ink-2"><CalendarDays className="size-4 text-muted" /> {t("পরীক্ষা:", "Exam:")} {d(profile.examDate)}</p>
            </div>
          </Card>
          <Card>
            <CardHeader title={t("অর্জন", "Highlights")} icon={<Award className="size-4" />} />
            <div className="grid grid-cols-2 gap-px bg-line">
              {[
                [Clock, t("মোট পড়া", "Studied"), fmtMinutes(totals.totalMin, lang)],
                [Target, t("নির্ভুলতা", "Accuracy"), `${n(acc.accuracy)}%`],
                [Trophy, t("সেরা স্কোর", "Best score"), `${n(best)}%`],
                [GraduationCap, t("পরীক্ষা", "Exams"), n(attempts.length)],
              ].map(([I, l, v]) => {
                const Icon = I as typeof Clock;
                return <div key={l as string} className="bg-surface p-4"><Icon className="size-4 text-muted" /><p className="mt-2 text-[17px] font-bold text-ink">{v as string}</p><p className="text-[12px] text-muted">{l as string}</p></div>;
              })}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title={t("ব্যক্তিগত তথ্য", "Personal details")} />
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Field label={t("পূর্ণ নাম", "Full name")} error={errors.name} required><Input value={form.name} onChange={(e) => set("name", e.target.value)} /></Field>
              <Field label={t("ইমেইল", "Email")} error={errors.email} required><Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></Field>
              <Field label={t("মোবাইল", "Mobile")} error={errors.phone} required><Input value={form.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" /></Field>
              <Field label={t("প্রতিষ্ঠান", "Institution")}><Input value={form.institution} onChange={(e) => set("institution", e.target.value)} /></Field>
            </div>
          </Card>
          <Card>
            <CardHeader title={t("একাডেমিক তথ্য ও লক্ষ্য", "Academic details & goals")} />
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Field label={t("ক্লাস", "Class")}>
                <Select value={form.className} onChange={(e) => set("className", e.target.value)}>
                  {["SSC পরীক্ষার্থী", "HSC ১ম বর্ষ", "HSC ২য় বর্ষ", "ভর্তি প্রস্তুতি"].map((x) => <option key={x}>{x}</option>)}
                </Select>
              </Field>
              <Field label={t("গ্রুপ", "Group")}>
                <Select value={form.group} onChange={(e) => set("group", e.target.value)}>{["বিজ্ঞান", "ব্যবসায় শিক্ষা", "মানবিক"].map((x) => <option key={x}>{x}</option>)}</Select>
              </Field>
              <Field label={t("বোর্ড", "Board")}>
                <Select value={form.board} onChange={(e) => set("board", e.target.value)}>{["ঢাকা", "রাজশাহী", "চট্টগ্রাম", "খুলনা", "বরিশাল", "সিলেট", "কুমিল্লা", "দিনাজপুর", "ময়মনসিংহ", "যশোর", "মাদ্রাসা", "কারিগরি"].map((x) => <option key={x}>{x}</option>)}</Select>
              </Field>
              <Field label={t("পরীক্ষার তারিখ", "Exam date")} error={errors.examDate}><Input type="date" value={form.examDate} onChange={(e) => set("examDate", e.target.value)} /></Field>
              <Field label={t("লক্ষ্য", "Target")}>
                <Select value={form.target} onChange={(e) => set("target", e.target.value)}>{["GPA 5.00", "GPA 4.50+", "মেডিকেল ভর্তি", "ইঞ্জিনিয়ারিং ভর্তি", "বিশ্ববিদ্যালয় ভর্তি"].map((x) => <option key={x}>{x}</option>)}</Select>
              </Field>
              <Field label={t("দৈনিক পড়ার সময়", "Daily study time")}>
                <Select value={form.dailyMinutes} onChange={(e) => set("dailyMinutes", Number(e.target.value))}>{[60, 90, 120, 180, 240, 300].map((m) => <option key={m} value={m}>{fmtMinutes(m, lang)}</option>)}</Select>
              </Field>
            </div>
          </Card>
          <div className="flex justify-end gap-2">
            <Button variant="outline" disabled={!dirty} onClick={() => { setForm(profile); setErrors({}); }}>{t("বাতিল", "Discard")}</Button>
            <Button icon={<Save className="size-4" />} disabled={!dirty} onClick={save}>{t("সংরক্ষণ করুন", "Save changes")}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
