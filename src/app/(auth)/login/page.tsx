"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, GraduationCap, ShieldCheck } from "lucide-react";
import { GoogleButton, OrDivider } from "@/components/auth/google-button";
import { Button, Field, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { useT } from "@/lib/i18n";

export default function LoginPage() {
  const t = useT();
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) er.email = t("সঠিক ইমেইল ঠিকানা দিন", "Enter a valid email");
    if (password.length < 6) er.password = t("পাসওয়ার্ড অন্তত ৬ অক্ষরের", "Password must be at least 6 characters");
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    setTimeout(() => {
      toast(t("লগইন সফল (ডেমো)", "Signed in (demo)"));
      router.push(email.startsWith("admin") ? "/admin" : "/dashboard");
    }, 600);
  }

  return (
    <>
      <h1 className="text-[26px] font-bold tracking-tight text-ink">{t("আবার স্বাগতম 👋", "Welcome back 👋")}</h1>
      <p className="mt-1.5 text-[14.5px] text-muted">{t("আপনার অ্যাকাউন্টে লগইন করে প্রস্তুতি চালিয়ে যান।", "Sign in to continue your preparation.")}</p>

      <div className="mt-8">
        <GoogleButton />
      </div>
      <OrDivider />

      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label={t("ইমেইল", "Email")} error={errors.email}>
          <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!errors.email} placeholder="you@example.com" />
        </Field>
        <Field label={t("পাসওয়ার্ড", "Password")} error={errors.password}>
          <div className="relative">
            <Input type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} invalid={!!errors.password} placeholder="••••••••" className="pr-10" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-subtle hover:text-ink">
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-[13px] font-medium text-primary hover:underline">
            {t("পাসওয়ার্ড ভুলে গেছেন?", "Forgot password?")}
          </Link>
        </div>
        <Button type="submit" className="h-11 w-full" loading={loading}>
          {t("লগইন করুন", "Sign in")}
        </Button>
      </form>

      <p className="mt-6 text-center text-[13.5px] text-muted">
        {t("অ্যাকাউন্ট নেই?", "No account?")}{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          {t("নিবন্ধন করুন", "Create one")}
        </Link>
      </p>

      <div className="mt-8 rounded-xl border border-dashed border-line-strong p-4">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-subtle">{t("ডেমো অ্যাক্সেস", "Demo access")}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button href="/dashboard" variant="soft" size="sm" icon={<GraduationCap className="size-4" />}>
            {t("শিক্ষার্থী", "Student")}
          </Button>
          <Button href="/admin" variant="outline" size="sm" icon={<ShieldCheck className="size-4" />}>
            {t("অ্যাডমিন", "Admin")}
          </Button>
        </div>
        <p className="mt-2.5 text-[11.5px] text-subtle">{t("যেকোনো ইমেইল/পাসওয়ার্ড দিয়েও লগইন করা যাবে; “admin” দিয়ে শুরু হওয়া ইমেইল অ্যাডমিন প্যানেলে যাবে।", "Any email/password works; emails starting with “admin” open the admin panel.")}</p>
      </div>
    </>
  );
}
