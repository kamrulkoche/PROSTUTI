"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock, GraduationCap, Sparkles, Target, Users } from "lucide-react";
import { Button, Field, Input, Progress, Select } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useDate, useN, useT } from "@/lib/i18n";
import { addDays, cn, daysBetween, fmtMinutes, isoDate } from "@/lib/utils";

const CLASSES = ["SSC (দশম শ্রেণি)", "HSC ১ম বর্ষ", "HSC ২য় বর্ষ", "বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি"];
const GROUPS = ["বিজ্ঞান", "ব্যবসায় শিক্ষা", "মানবিক"];
const BOARDS = ["ঢাকা", "রাজশাহী", "চট্টগ্রাম", "কুমিল্লা", "যশোর", "বরিশাল", "সিলেট", "দিনাজপুর", "ময়মনসিংহ", "মাদ্রাসা", "কারিগরি"];
const TARGETS = ["GPA 5.00", "GPA 4.50+", "GPA 4.00+", "মেডিকেল/বুয়েট ভর্তি"];

function Choice({ selected, onClick, children, sub }: { selected: boolean; onClick: () => void; children: React.ReactNode; sub?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn("flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-all", selected ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-line bg-surface hover:border-line-strong")}
    >
      <span>
        <span className="block text-[14.5px] font-medium text-ink">{children}</span>
        {sub && <span className="mt-0.5 block text-xs text-muted">{sub}</span>}
      </span>
      <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-full border-2", selected ? "border-primary bg-primary text-primary-ink" : "border-line-strong")}>{selected && <Check className="size-3" strokeWidth={3} />}</span>
    </button>
  );
}

export default function OnboardingPage() {
  const t = useT();
  const n = useN();
  const d = useDate();
  const router = useRouter();
  const toast = useToast();
  const profile = useStore((s) => s.profile);
  const lang = useStore((s) => s.lang);
  const complete = useStore((s) => s.completeOnboarding);
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ className: "HSC ২য় বর্ষ", group: "বিজ্ঞান", board: "ঢাকা", examDate: "2027-04-20", target: "GPA 5.00", dailyMinutes: 180 });
  const [err, setErr] = useState("");

  const steps = [
    { I: GraduationCap, title: t("আপনি কোন শ্রেণিতে পড়েন?", "Which class are you in?") },
    { I: Users, title: t("গ্রুপ ও বোর্ড", "Group & board") },
    { I: CalendarDays, title: t("পরীক্ষা কবে?", "When is your exam?") },
    { I: Target, title: t("আপনার লক্ষ্য কী?", "What is your target?") },
    { I: Clock, title: t("প্রতিদিন কতক্ষণ পড়তে পারবেন?", "How long can you study daily?") },
  ];
  const total = steps.length;
  const daysLeft = daysBetween(isoDate(), data.examDate);

  function next() {
    if (step === 2 && (!data.examDate || daysLeft < 7)) return setErr(t("পরীক্ষার তারিখ অন্তত ৭ দিন পরের হতে হবে", "Exam date must be at least 7 days away"));
    setErr("");
    if (step < total) setStep(step + 1);
  }

  function finish() {
    complete(data);
    toast(t("আপনার স্টাডি প্ল্যান প্রস্তুত! 🎉", "Your study plan is ready! 🎉"), { body: t("লক্ষ্য অনুযায়ী দৈনিক মিশন তৈরি হয়েছে।", "Daily missions were created for your goal.") });
    router.push("/dashboard");
  }

  const S = steps[step];
  return (
    <div>
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted">
          <span>{step < total ? t(`ধাপ ${n(step + 1)} / ${n(total)}`, `Step ${step + 1} of ${total}`) : t("সারসংক্ষেপ", "Summary")}</span>
          <span>{t(`স্বাগতম, ${profile.firstName}`, `Welcome, ${profile.firstName}`)}</span>
        </div>
        <Progress value={(Math.min(step, total) / total) * 100} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
          {step < total ? (
            <>
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <S.I className="size-5" />
              </span>
              <h1 className="mt-4 text-[24px] font-bold tracking-tight text-ink">{S.title}</h1>
              <div className="mt-6 space-y-2.5">
                {step === 0 && CLASSES.map((c) => <Choice key={c} selected={data.className === c} onClick={() => setData({ ...data, className: c })}>{c}</Choice>)}
                {step === 1 && (
                  <>
                    {GROUPS.map((g) => <Choice key={g} selected={data.group === g} onClick={() => setData({ ...data, group: g })}>{g}</Choice>)}
                    <Field label={t("শিক্ষা বোর্ড", "Education board")} className="pt-2">
                      <Select value={data.board} onChange={(e) => setData({ ...data, board: e.target.value })}>
                        {BOARDS.map((b) => (
                          <option key={b}>{b}</option>
                        ))}
                      </Select>
                    </Field>
                  </>
                )}
                {step === 2 && (
                  <>
                    <Field label={t("পরীক্ষার তারিখ", "Exam date")} error={err}>
                      <Input type="date" value={data.examDate} min={addDays(isoDate(), 7)} onChange={(e) => setData({ ...data, examDate: e.target.value })} invalid={!!err} />
                    </Field>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {[90, 180, 365].map((x) => (
                        <button key={x} type="button" onClick={() => setData({ ...data, examDate: addDays(isoDate(), x) })} className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] text-ink-2 hover:border-primary hover:text-primary">
                          {t(`${n(x)} দিন পর`, `In ${x} days`)}
                        </button>
                      ))}
                    </div>
                    {daysLeft >= 7 && (
                      <p className="rounded-lg bg-primary-soft px-3.5 py-2.5 text-[13px] text-primary">{t(`পরীক্ষার আর ${n(daysLeft)} দিন বাকি — ${d(data.examDate)}`, `${daysLeft} days to go — ${d(data.examDate)}`)}</p>
                    )}
                  </>
                )}
                {step === 3 && TARGETS.map((g) => <Choice key={g} selected={data.target === g} onClick={() => setData({ ...data, target: g })}>{g}</Choice>)}
                {step === 4 && (
                  <div className="rounded-xl border border-line bg-surface p-5">
                    <p className="text-center text-3xl font-bold text-ink">{fmtMinutes(data.dailyMinutes, lang)}</p>
                    <input
                      type="range"
                      min={30}
                      max={360}
                      step={15}
                      value={data.dailyMinutes}
                      onChange={(e) => setData({ ...data, dailyMinutes: Number(e.target.value) })}
                      className="mt-5 w-full accent-[var(--primary)]"
                      aria-label={t("দৈনিক পড়ার সময়", "Daily study time")}
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-subtle">
                      <span>{t("৩০ মি", "30m")}</span>
                      <span>{t("৬ ঘ", "6h")}</span>
                    </div>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {[60, 120, 180, 240].map((m) => (
                        <button key={m} type="button" onClick={() => setData({ ...data, dailyMinutes: m })} className={cn("rounded-full border px-3 py-1 text-[12.5px]", data.dailyMinutes === m ? "border-primary bg-primary-soft text-primary" : "border-line text-ink-2")}>
                          {fmtMinutes(m, lang)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <span className="flex size-11 items-center justify-center rounded-xl bg-success-soft text-success">
                <Sparkles className="size-5" />
              </span>
              <h1 className="mt-4 text-[24px] font-bold tracking-tight text-ink">{t("সব প্রস্তুত!", "All set!")}</h1>
              <p className="mt-1.5 text-sm text-muted">{t("এই তথ্যের ভিত্তিতে আপনার দৈনিক স্টাডি মিশন তৈরি হবে। পরে প্রোফাইল থেকে পরিবর্তন করা যাবে।", "Your daily missions will be built from this. You can change it later in your profile.")}</p>
              <dl className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
                {[
                  [t("শ্রেণি", "Class"), data.className],
                  [t("গ্রুপ / বোর্ড", "Group / board"), `${data.group} · ${data.board}`],
                  [t("পরীক্ষার তারিখ", "Exam date"), d(data.examDate)],
                  [t("লক্ষ্য", "Target"), data.target],
                  [t("দৈনিক পড়া", "Daily study"), fmtMinutes(data.dailyMinutes, lang)],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-medium text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="mt-8 flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => (step === 0 ? router.push("/register") : setStep(step - 1))} icon={<ArrowLeft className="size-4" />}>
          {t("পেছনে", "Back")}
        </Button>
        {step < total ? (
          <Button onClick={next}>
            {t("পরবর্তী", "Next")} <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button onClick={finish} variant="success">
            {t("ড্যাশবোর্ডে যান", "Go to dashboard")} <ArrowRight className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
