"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, MailCheck } from "lucide-react";
import { Button, Field, Input } from "@/components/ui/primitives";
import { useT } from "@/lib/i18n";

export default function ForgotPasswordPage() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError(t("সঠিক ইমেইল ঠিকানা দিন", "Enter a valid email"));
    setError("");
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 700);
  }

  return (
    <>
      <Link href="/login" className="mb-8 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> {t("লগইনে ফিরে যান", "Back to sign in")}
      </Link>
      {sent ? (
        <div>
          <span className="flex size-12 items-center justify-center rounded-2xl bg-success-soft text-success">
            <MailCheck className="size-6" />
          </span>
          <h1 className="mt-5 text-[26px] font-bold tracking-tight text-ink">{t("ইমেইল চেক করুন", "Check your email")}</h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
            {t(`${email} ঠিকানায় পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে। লিংকটি ৩০ মিনিট কার্যকর থাকবে।`, `A reset link was sent to ${email}. It is valid for 30 minutes.`)}
          </p>
          <p className="mt-3 rounded-lg bg-surface-2 p-3 text-xs text-muted">{t("ডেমো: কোনো ইমেইল পাঠানো হয়নি। প্রোডাকশনে নিরাপদ অথেনটিকেশন সার্ভিস এটি পাঠাবে।", "Demo: no email was sent. In production the auth service sends it.")}</p>
          <div className="mt-6 flex gap-2">
            <Button variant="outline" onClick={() => setSent(false)}>
              {t("আবার পাঠান", "Resend")}
            </Button>
            <Button href="/login">{t("লগইন করুন", "Sign in")}</Button>
          </div>
        </div>
      ) : (
        <>
          <h1 className="text-[26px] font-bold tracking-tight text-ink">{t("পাসওয়ার্ড পুনরুদ্ধার", "Reset your password")}</h1>
          <p className="mt-1.5 text-[14.5px] text-muted">{t("আপনার অ্যাকাউন্টের ইমেইল দিন, আমরা রিসেট লিংক পাঠাব।", "Enter your account email and we'll send a reset link.")}</p>
          <form onSubmit={submit} noValidate className="mt-8 space-y-4">
            <Field label={t("ইমেইল", "Email")} error={error}>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!error} placeholder="you@example.com" />
            </Field>
            <Button type="submit" className="h-11 w-full" loading={loading}>
              {t("রিসেট লিংক পাঠান", "Send reset link")}
            </Button>
          </form>
        </>
      )}
    </>
  );
}
