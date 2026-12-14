"use client";

import { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { SectionHead } from "@/components/public/section-head";
import { Button, Card, Field, Input, Select, Textarea } from "@/components/ui/primitives";
import { useT } from "@/lib/i18n";

interface Form {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
}
const EMPTY: Form = { name: "", email: "", phone: "", topic: "", message: "" };

export default function ContactPage() {
  const t = useT();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  function validate() {
    const e: typeof errors = {};
    if (form.name.trim().length < 2) e.name = t("আপনার নাম লিখুন", "Enter your name");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = t("সঠিক ইমেইল ঠিকানা দিন", "Enter a valid email");
    if (form.phone && !/^(\+?88)?01[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, ""))) e.phone = t("সঠিক বাংলাদেশি মোবাইল নম্বর দিন", "Enter a valid Bangladeshi mobile number");
    if (!form.topic) e.topic = t("একটি বিষয় নির্বাচন করুন", "Choose a topic");
    if (form.message.trim().length < 15) e.message = t("অন্তত ১৫ অক্ষরের বার্তা লিখুন", "Write at least 15 characters");
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 700);
  }

  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 sm:pt-20">
      <SectionHead eyebrow={t("যোগাযোগ", "Contact")} title={t("আমরা সাহায্য করতে প্রস্তুত", "We're here to help")} body={t("প্রশ্ন, পরামর্শ বা প্রাতিষ্ঠানিক অংশীদারত্ব—আমাদের লিখুন।", "Questions, feedback or institutional partnerships — write to us.")} />
      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-3">
          {[
            { I: Mail, l: t("ইমেইল", "Email"), v: "support@prostuti.example" },
            { I: Phone, l: t("হেল্পলাইন", "Helpline"), v: "+880 1XXX-XXXXXX" },
            { I: Clock, l: t("সাপোর্ট সময়", "Support hours"), v: t("শনি–বৃহস্পতি, সকাল ১০টা – রাত ৮টা", "Sat–Thu, 10am – 8pm") },
            { I: MapPin, l: t("ঠিকানা", "Address"), v: t("ঢাকা, বাংলাদেশ", "Dhaka, Bangladesh") },
          ].map((c) => (
            <Card key={c.l} className="flex items-center gap-4 p-5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <c.I className="size-5" />
              </span>
              <div>
                <p className="text-[12.5px] text-muted">{c.l}</p>
                <p className="font-medium text-ink">{c.v}</p>
              </div>
            </Card>
          ))}
          <p className="px-1 text-xs text-subtle">{t("ডেমো: যোগাযোগের তথ্য উদাহরণমাত্র; ক্লায়েন্টের প্রকৃত তথ্য দিয়ে প্রতিস্থাপিত হবে।", "Demo: contact details are placeholders to be replaced with the client's.")}</p>
        </div>
        <Card className="p-6 sm:p-8">
          {sent ? (
            <div className="flex flex-col items-center py-12 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
                <CheckCircle2 className="size-7" />
              </span>
              <h3 className="mt-5 text-xl font-bold text-ink">{t("বার্তা পাঠানো হয়েছে!", "Message sent!")}</h3>
              <p className="mt-2 max-w-sm text-sm text-muted">{t("ধন্যবাদ, " + form.name + "। আমাদের সাপোর্ট টিম ২৪ ঘণ্টার মধ্যে আপনার ইমেইলে উত্তর দেবে। (ডেমো — কোনো ইমেইল পাঠানো হয়নি)", "Thanks, " + form.name + ". Our team will reply within 24 hours. (Demo — no email was sent)")}</p>
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => {
                  setForm(EMPTY);
                  setSent(false);
                }}
              >
                {t("আরেকটি বার্তা লিখুন", "Send another message")}
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
              <Field label={t("নাম", "Name")} error={errors.name} required>
                <Input value={form.name} onChange={set("name")} invalid={!!errors.name} placeholder={t("আপনার পূর্ণ নাম", "Your full name")} />
              </Field>
              <Field label={t("ইমেইল", "Email")} error={errors.email} required>
                <Input type="email" value={form.email} onChange={set("email")} invalid={!!errors.email} placeholder="you@example.com" />
              </Field>
              <Field label={t("মোবাইল (ঐচ্ছিক)", "Mobile (optional)")} error={errors.phone}>
                <Input value={form.phone} onChange={set("phone")} invalid={!!errors.phone} placeholder="01XXXXXXXXX" inputMode="tel" />
              </Field>
              <Field label={t("বিষয়", "Topic")} error={errors.topic} required>
                <Select value={form.topic} onChange={set("topic")}>
                  <option value="">{t("নির্বাচন করুন", "Select")}</option>
                  <option value="account">{t("অ্যাকাউন্ট ও লগইন", "Account & login")}</option>
                  <option value="plan">{t("প্ল্যান ও পেমেন্ট", "Plans & payment")}</option>
                  <option value="content">{t("কনটেন্ট ও প্রশ্ন", "Content & questions")}</option>
                  <option value="partner">{t("প্রাতিষ্ঠানিক অংশীদারত্ব", "Institutional partnership")}</option>
                  <option value="other">{t("অন্যান্য", "Other")}</option>
                </Select>
              </Field>
              <Field label={t("বার্তা", "Message")} error={errors.message} required className="sm:col-span-2">
                <Textarea rows={5} value={form.message} onChange={set("message")} invalid={!!errors.message} placeholder={t("কীভাবে সাহায্য করতে পারি?", "How can we help?")} />
              </Field>
              <div className="flex items-center justify-between gap-3 sm:col-span-2">
                <p className="text-xs text-subtle">{t("জমা দিয়ে আপনি আমাদের গোপনীয়তা নীতিতে সম্মত হচ্ছেন।", "By submitting you agree to our privacy policy.")}</p>
                <Button type="submit" loading={loading}>
                  {t("বার্তা পাঠান", "Send message")}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </section>
  );
}
