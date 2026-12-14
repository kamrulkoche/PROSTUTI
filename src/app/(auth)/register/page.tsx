"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleButton, OrDivider } from "@/components/auth/google-button";
import { Button, Field, Input } from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function strength(p: string) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}

export default function RegisterPage() {
  const t = useT();
  const router = useRouter();
  const updateProfile = useStore((s) => s.updateProfile);
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "", agree: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const st = strength(f.password);
  const stLabel = [t("খুব দুর্বল", "Very weak"), t("দুর্বল", "Weak"), t("মাঝারি", "Fair"), t("ভালো", "Good"), t("শক্তিশালী", "Strong")][st];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 3) er.name = t("পূর্ণ নাম লিখুন", "Enter your full name");
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = t("সঠিক ইমেইল ঠিকানা দিন", "Enter a valid email");
    if (f.password.length < 8) er.password = t("অন্তত ৮ অক্ষরের পাসওয়ার্ড দিন", "Use at least 8 characters");
    if (f.confirm !== f.password) er.confirm = t("পাসওয়ার্ড মিলছে না", "Passwords don't match");
    if (!f.agree) er.agree = t("শর্তাবলিতে সম্মতি প্রয়োজন", "Please accept the terms");
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    setTimeout(() => {
      const name = f.name.trim();
      updateProfile({ name, firstName: name.split(/\s+/)[0], email: f.email });
      router.push("/onboarding");
    }, 600);
  }

  return (
    <>
      <h1 className="text-[26px] font-bold tracking-tight text-ink">{t("অ্যাকাউন্ট তৈরি করুন", "Create your account")}</h1>
      <p className="mt-1.5 text-[14.5px] text-muted">{t("এক মিনিটেই শুরু করুন—ফ্রি প্ল্যানে কোনো কার্ড লাগবে না।", "Start in a minute — no card needed on the Free plan.")}</p>
      <div className="mt-8">
        <GoogleButton next="/onboarding" label={t("Google দিয়ে নিবন্ধন", "Sign up with Google")} />
      </div>
      <OrDivider />
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label={t("পূর্ণ নাম", "Full name")} error={errors.name}>
          <Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} invalid={!!errors.name} placeholder={t("যেমন: কামরুল হাসান", "e.g. Kamrul Hasan")} autoComplete="name" />
        </Field>
        <Field label={t("ইমেইল", "Email")} error={errors.email}>
          <Input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} invalid={!!errors.email} placeholder="you@example.com" autoComplete="email" />
        </Field>
        <Field label={t("পাসওয়ার্ড", "Password")} error={errors.password}>
          <Input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} invalid={!!errors.password} placeholder="••••••••" autoComplete="new-password" />
          {f.password && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex flex-1 gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={cn("h-1 flex-1 rounded-full", i < st ? (st <= 1 ? "bg-danger" : st === 2 ? "bg-warning" : "bg-success") : "bg-surface-3")} />
                ))}
              </div>
              <span className="text-[11.5px] text-muted">{stLabel}</span>
            </div>
          )}
        </Field>
        <Field label={t("পাসওয়ার্ড নিশ্চিত করুন", "Confirm password")} error={errors.confirm}>
          <Input type="password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} invalid={!!errors.confirm} placeholder="••••••••" autoComplete="new-password" />
        </Field>
        <label className="flex items-start gap-2.5 text-[13px] text-muted">
          <input type="checkbox" checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })} className="mt-0.5 size-4 accent-[var(--primary)]" />
          <span>
            {t("আমি ", "I agree to the ")}
            <Link href="/terms" className="font-medium text-primary hover:underline">
              {t("শর্তাবলি", "Terms")}
            </Link>
            {t(" ও ", " and ")}
            <Link href="/privacy-policy" className="font-medium text-primary hover:underline">
              {t("গোপনীয়তা নীতি", "Privacy Policy")}
            </Link>
            {t("-তে সম্মত।", ".")}
          </span>
        </label>
        {errors.agree && <p className="-mt-2 text-xs text-danger">{errors.agree}</p>}
        <Button type="submit" className="h-11 w-full" loading={loading}>
          {t("অ্যাকাউন্ট তৈরি করুন", "Create account")}
        </Button>
      </form>
      <p className="mt-6 text-center text-[13.5px] text-muted">
        {t("আগে থেকেই অ্যাকাউন্ট আছে?", "Already have an account?")}{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          {t("লগইন", "Sign in")}
        </Link>
      </p>
    </>
  );
}
