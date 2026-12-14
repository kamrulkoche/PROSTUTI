"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { BookOpenText, Copy, History, Info, MessageSquarePlus, PanelLeft, Send, ShieldAlert, Sparkles, ThumbsDown, ThumbsUp, Trash2, FileQuestion, HelpCircle } from "lucide-react";
import { LogoMark } from "@/components/brand";
import { Badge, Button, Progress, Select } from "@/components/ui/primitives";
import { Drawer, Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { SUGGESTED_PROMPTS, tutorReply } from "@/lib/ai";
import { usePlan, useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import type { ChatMessage, ChatSource } from "@/lib/types";
import { cn, timeAgo, uid } from "@/lib/utils";

const GREETING = "আসসালামু আলাইকুম! আমি আপনার AI Study Assistant। আজ কোন বিষয়টি বুঝতে সাহায্য করতে পারি?";

/** Minimal, safe markdown: **bold**, "- " bullets, "1. " numbered lists, paragraphs. */
function RichText({ text }: { text: string }) {
  const inline = (s: string) => s.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith("**") ? <strong key={i} className="font-semibold text-ink">{p.slice(2, -2)}</strong> : <Fragment key={i}>{p}</Fragment>));
  const blocks = text.split(/\n\n+/);
  return (
    <div className="space-y-2.5">
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (lines.every((l) => /^- /.test(l))) return <ul key={i} className="list-disc space-y-1 pl-5 marker:text-subtle">{lines.map((l) => <li key={l}>{inline(l.slice(2))}</li>)}</ul>;
        if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={i} className="list-decimal space-y-1 pl-5 marker:text-subtle">{lines.map((l) => <li key={l}>{inline(l.replace(/^\d+\. /, ""))}</li>)}</ol>;
        return <p key={i}>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l)}</Fragment>)}</p>;
      })}
    </div>
  );
}

const SRC_ICON = { lesson: BookOpenText, faq: HelpCircle, question: FileQuestion };

function SourceCard({ s }: { s: ChatSource }) {
  const I = SRC_ICON[s.type];
  const body = (
    <>
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary"><I className="size-3.5" /></span>
      <span className="min-w-0"><span className="block truncate text-[12.5px] font-medium text-ink">{s.title}</span><span className="block truncate text-[11px] text-muted">{s.ref}</span></span>
    </>
  );
  return s.href ? (
    <Link href={s.href} className="flex max-w-[240px] items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-2 hover:border-primary-line">{body}</Link>
  ) : (
    <div className="flex max-w-[240px] items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-2">{body}</div>
  );
}

export default function AiTutorView() {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const plan = usePlan();
  const lang = useStore((s) => s.lang);
  const profile = useStore((s) => s.profile);
  const conversations = useStore((s) => s.conversations);
  const usage = useStore((s) => s.usage);
  const subjects = useStore((s) => s.subjects).filter((s) => s.status === "published");
  const { newConversation, pushMessage, setFeedback, deleteConversation, consumeAi, ensureUsageToday } = useStore.getState();
  const [activeId, setActiveId] = useState<string | null>(conversations[0]?.id ?? null);
  const [subject, setSubject] = useState<string>(conversations[0]?.subjectId ?? "physics");
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [limitOpen, setLimitOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const active = conversations.find((c) => c.id === activeId) ?? null;
  const left = Math.max(0, plan.aiPerDay - usage.ai);

  useEffect(() => { ensureUsageToday(); }, [ensureUsageToday]);
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [active?.messages.length, typing]);

  function send(textArg?: string) {
    const text = (textArg ?? input).trim();
    if (!text || typing) return;
    if (!consumeAi()) {
      setLimitOpen(true);
      return;
    }
    let cid = activeId;
    if (!cid || !conversations.some((c) => c.id === cid)) {
      cid = newConversation(subject);
      setActiveId(cid);
    }
    const userMsg: ChatMessage = { id: uid("msg"), role: "user", text, at: new Date().toISOString() };
    pushMessage(cid, userMsg);
    setInput("");
    setTyping(true);
    const reply = tutorReply(text, subject);
    const delay = 700 + Math.min(1600, reply.text.length * 4);
    window.setTimeout(() => {
      pushMessage(cid!, { ...reply, at: new Date().toISOString() });
      setTyping(false);
    }, delay);
  }

  function startNew() {
    const id = newConversation(subject);
    setActiveId(id);
    setHistoryOpen(false);
    inputRef.current?.focus();
  }

  const history = (
    <div className="flex h-full flex-col">
      <div className="p-3">
        <Button className="w-full" icon={<MessageSquarePlus className="size-4" />} onClick={startNew}>{t("নতুন কথোপকথন", "New conversation")}</Button>
      </div>
      <p className="px-4 pb-1.5 pt-2 text-[11.5px] font-semibold uppercase tracking-wide text-subtle">{t("চ্যাট ইতিহাস", "Chat history")}</p>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
        {conversations.map((c) => {
          const s = subjects.find((x) => x.id === c.subjectId);
          return (
            <li key={c.id} className="group relative">
              <button onClick={() => { setActiveId(c.id); setSubject(c.subjectId === "general" ? subject : c.subjectId); setHistoryOpen(false); }} className={cn("w-full rounded-lg px-3 py-2.5 pr-9 text-left", c.id === activeId ? "bg-primary-soft" : "hover:bg-surface-2")}>
                <p className={cn("truncate text-[13.5px]", c.id === activeId ? "font-medium text-primary" : "text-ink-2")}>{c.title}</p>
                <p className="mt-0.5 truncate text-[11.5px] text-subtle">{s?.name ?? t("সাধারণ", "General")} · {timeAgo(c.updatedAt, lang)}</p>
              </button>
              <button onClick={() => { deleteConversation(c.id); if (c.id === activeId) setActiveId(null); toast(t("কথোপকথন মুছে ফেলা হয়েছে", "Conversation deleted"), { tone: "info" }); }} aria-label={t("মুছুন", "Delete")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-subtle opacity-0 hover:bg-danger-soft hover:text-danger focus:opacity-100 group-hover:opacity-100">
                <Trash2 className="size-3.5" />
              </button>
            </li>
          );
        })}
        {!conversations.length && <li className="px-3 py-6 text-center text-[13px] text-muted">{t("এখনো কোনো কথোপকথন নেই", "No conversations yet")}</li>}
      </ul>
      <div className="border-t border-line p-4">
        <div className="mb-1.5 flex justify-between text-[12px]"><span className="text-muted">{t("আজকের AI প্রশ্ন", "AI questions today")}</span><b className="text-ink">{n(usage.ai)}/{n(plan.aiPerDay)}</b></div>
        <Progress value={(usage.ai / plan.aiPerDay) * 100} size="sm" tone={left === 0 ? "danger" : left <= 3 ? "warning" : "violet"} />
        <p className="mt-1.5 text-[11.5px] text-subtle">{t(`${plan.name} প্ল্যান · প্রতিদিন রাত ১২টায় রিসেট`, `${plan.nameEn} plan · resets at midnight`)}</p>
      </div>
    </div>
  );

  return (
    <div className="-mx-4 -mb-28 -mt-6 flex h-[calc(100dvh-4rem-4rem-env(safe-area-inset-bottom))] overflow-hidden border-line sm:-mx-6 lg:mx-0 lg:-mb-6 lg:mt-0 lg:h-[calc(100dvh-4rem-3rem)] lg:rounded-2xl lg:border lg:bg-surface lg:shadow-card">
      <aside className="hidden w-72 shrink-0 border-r border-line bg-surface-2/40 lg:block">{history}</aside>
      <Drawer open={historyOpen} onClose={() => setHistoryOpen(false)} side="left" title={t("চ্যাট ইতিহাস", "Chat history")} width="max-w-xs">{history}</Drawer>

      <section className="flex min-w-0 flex-1 flex-col bg-surface">
        <header className="flex items-center gap-2 border-b border-line px-3 py-2.5 sm:px-5">
          <button onClick={() => setHistoryOpen(true)} className="rounded-lg p-2 text-muted hover:bg-surface-2 lg:hidden" aria-label={t("চ্যাট ইতিহাস", "Chat history")}><PanelLeft className="size-5" /></button>
          <span className="flex size-9 items-center justify-center rounded-xl bg-violet-soft text-violet"><Sparkles className="size-4.5" /></span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14.5px] font-semibold text-ink">{active?.title ?? t("AI স্টাডি অ্যাসিস্ট্যান্ট", "AI Study Assistant")}</p>
            <p className="flex items-center gap-1 text-[11.5px] text-muted"><Badge tone="warning" className="!px-1.5 !py-0 !text-[10px]">{t("সিমুলেটেড", "SIMULATED")}</Badge> {t("ডেমো উত্তর — লাইভ AI সংযুক্ত নয়", "Demo replies — live AI not connected")}</p>
          </div>
          <Select value={subject} onChange={(e) => setSubject(e.target.value)} className="h-9 w-32 text-[13px] sm:w-40" aria-label={t("বিষয় প্রেক্ষাপট", "Subject context")}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
          <button onClick={() => setHistoryOpen(true)} className="hidden rounded-lg p-2 text-muted hover:bg-surface-2 sm:block lg:hidden" aria-label="History"><History className="size-4.5" /></button>
        </header>

        <div ref={scroller} className="flex-1 overflow-y-auto px-3 py-5 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-5">
            {/* greeting */}
            <div className="flex gap-3">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-violet-soft"><LogoMark size={18} /></span>
              <div className="min-w-0 flex-1">
                <div className="rounded-2xl rounded-tl-md bg-surface-2 px-4 py-3 text-[14.5px] leading-relaxed text-ink-2">{GREETING}</div>
                {(!active || active.messages.length === 0) && (
                  <div className="mt-4">
                    <p className="mb-2 text-[12.5px] font-medium text-muted">{t("এগুলো জিজ্ঞেস করে দেখুন", "Try asking")}</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {SUGGESTED_PROMPTS.map((p) => (
                        <button key={p} onClick={() => send(p)} className="rounded-xl border border-line bg-surface px-3.5 py-3 text-left text-[13.5px] text-ink-2 transition-colors hover:border-violet/40 hover:bg-violet-soft/50">
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {active?.messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="flex justify-end gap-3">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-primary px-4 py-2.5 text-[14.5px] leading-relaxed text-primary-ink">{m.text}</div>
                </div>
              ) : (
                <div key={m.id} className="flex gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-violet-soft"><LogoMark size={18} /></span>
                  <div className="min-w-0 flex-1">
                    {m.mode === "fallback" && <p className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-medium text-warning"><Info className="size-3.5" /> {t("AI ফলব্যাক · ডেমো সিমুলেশন", "AI fallback · demo simulation")}</p>}
                    {m.mode === "safety" && <p className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-medium text-danger"><ShieldAlert className="size-3.5" /> {t("নিরাপত্তা নীতি", "Safety policy")}</p>}
                    {m.mode === "approved" && <p className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-medium text-success"><BookOpenText className="size-3.5" /> {t("অনুমোদিত কনটেন্ট থেকে", "From approved content")}</p>}
                    <div className={cn("rounded-2xl rounded-tl-md px-4 py-3 text-[14.5px] leading-relaxed text-ink-2", m.mode === "safety" ? "border border-danger/25 bg-danger-soft" : "bg-surface-2")}>
                      <RichText text={m.text} />
                    </div>
                    {m.sources && m.sources.length > 0 && (
                      <div className="mt-2.5">
                        <p className="mb-1.5 text-[11.5px] font-medium text-subtle">{t("সূত্র", "Sources")}</p>
                        <div className="flex flex-wrap gap-2">{m.sources.map((s) => <SourceCard key={s.title + s.ref} s={s} />)}</div>
                      </div>
                    )}
                    <div className="mt-2 flex items-center gap-0.5">
                      <button onClick={() => { setFeedback(active.id, m.id, m.feedback === "up" ? undefined : "up"); if (m.feedback !== "up") toast(t("ধন্যবাদ! মতামত সংরক্ষিত হয়েছে", "Thanks! Feedback saved")); }} aria-label={t("সহায়ক", "Helpful")} aria-pressed={m.feedback === "up"} className={cn("rounded-md p-1.5 hover:bg-surface-2", m.feedback === "up" ? "text-success" : "text-subtle")}><ThumbsUp className={cn("size-3.5", m.feedback === "up" && "fill-current")} /></button>
                      <button onClick={() => { setFeedback(active.id, m.id, m.feedback === "down" ? undefined : "down"); if (m.feedback !== "down") toast(t("মতামতের জন্য ধন্যবাদ — আমরা উন্নত করব", "Thanks — we'll improve this"), { tone: "info" }); }} aria-label={t("সহায়ক নয়", "Not helpful")} aria-pressed={m.feedback === "down"} className={cn("rounded-md p-1.5 hover:bg-surface-2", m.feedback === "down" ? "text-danger" : "text-subtle")}><ThumbsDown className={cn("size-3.5", m.feedback === "down" && "fill-current")} /></button>
                      <button onClick={() => { navigator.clipboard?.writeText(m.text.replace(/\*\*/g, "")); toast(t("কপি হয়েছে", "Copied")); }} aria-label={t("কপি", "Copy")} className="rounded-md p-1.5 text-subtle hover:bg-surface-2 hover:text-ink"><Copy className="size-3.5" /></button>
                      <span className="ml-2 text-[11px] text-subtle">{timeAgo(m.at, lang)}</span>
                    </div>
                  </div>
                </div>
              ),
            )}

            {typing && (
              <div className="flex gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-violet-soft"><LogoMark size={18} /></span>
                <div className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-surface-2 px-4 py-3.5" aria-label={t("উত্তর লিখছে", "Typing")}>
                  {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-bounce rounded-full bg-subtle" style={{ animationDelay: `${i * 0.15}s` }} />)}
                </div>
              </div>
            )}
          </div>
        </div>

        <footer className="border-t border-line bg-surface px-3 pb-3 pt-3 sm:px-6">
          <div className="mx-auto max-w-3xl">
            {active && active.messages.length > 0 && (
              <div className="no-scrollbar mb-2 flex gap-2 overflow-x-auto">
                {SUGGESTED_PROMPTS.map((p) => <button key={p} onClick={() => send(p)} disabled={typing} className="shrink-0 rounded-full border border-line px-3 py-1 text-[12px] text-muted hover:border-violet/40 hover:text-ink disabled:opacity-50">{p}</button>)}
              </div>
            )}
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2 rounded-2xl border border-line-strong bg-surface p-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, 600))}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                rows={1}
                placeholder={left === 0 ? t("আজকের AI সীমা শেষ", "Today's AI limit reached") : t(`${profile.firstName}, আপনার প্রশ্ন লিখুন…`, `Ask your question, ${profile.firstName}…`)}
                aria-label={t("বার্তা লিখুন", "Write a message")}
                className="max-h-36 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-[14.5px] text-ink outline-none placeholder:text-subtle"
              />
              <Button type="submit" size="md" disabled={!input.trim() || typing} aria-label={t("পাঠান", "Send")} className="!px-3"><Send className="size-4" /></Button>
            </form>
            <p className="mt-1.5 text-center text-[11px] text-subtle">{t(`আজ আরও ${n(left)}টি প্রশ্ন করতে পারবেন · উত্তর অনুমোদিত সিলেবাস কনটেন্ট থেকে, না পেলে AI ফলব্যাক (ডেমোতে সিমুলেটেড)`, `${left} questions left today · Answers come from approved syllabus content, else AI fallback (simulated in demo)`)}</p>
          </div>
        </footer>
      </section>

      <Modal open={limitOpen} onClose={() => setLimitOpen(false)} title={t("আজকের AI প্রশ্নের সীমা শেষ", "Daily AI limit reached")} size="sm" footer={<><Button variant="outline" onClick={() => setLimitOpen(false)}>{t("ঠিক আছে", "OK")}</Button><Button href="/dashboard/membership">{t("আপগ্রেড", "Upgrade")}</Button></>}>
        <p className="text-sm leading-relaxed text-muted">{t(`${plan.name} প্ল্যানে দিনে ${n(plan.aiPerDay)}টি AI প্রশ্ন করা যায়। খরচ নিয়ন্ত্রণে রাখতে প্রতিটি প্ল্যানে নির্দিষ্ট কোটা থাকে; সীমা রাত ১২টায় রিসেট হয়।`, `The ${plan.nameEn} plan includes ${plan.aiPerDay} AI questions per day. Every plan has a quota to keep costs controlled; it resets at midnight.`)}</p>
      </Modal>
    </div>
  );
}
