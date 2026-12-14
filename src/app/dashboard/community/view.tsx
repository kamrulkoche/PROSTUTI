"use client";

import { useState } from "react";
import { Award, Flag, HelpCircle, Lightbulb, MessageCircle, MoreHorizontal, PartyPopper, PenSquare, ShieldCheck, ThumbsUp, TrendingUp, BookOpen, Send, Info } from "lucide-react";
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, Field, Input, Select, Tabs, Textarea } from "@/components/ui/primitives";
import { Menu, MenuItem, Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useStudyTotals } from "@/lib/selectors";
import { useN, useT } from "@/lib/i18n";
import type { Post, ReactionKey } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";

const TYPE_META: Record<Post["type"], { bn: string; en: string; icon: typeof BookOpen; tone: "primary" | "success" | "warning" | "violet" }> = {
  study: { bn: "পড়াশোনা", en: "Study", icon: BookOpen, tone: "primary" },
  progress: { bn: "অগ্রগতি", en: "Progress", icon: TrendingUp, tone: "success" },
  achievement: { bn: "অর্জন", en: "Achievement", icon: Award, tone: "warning" },
  question: { bn: "প্রশ্ন", en: "Question", icon: HelpCircle, tone: "violet" },
};
const REACTIONS: { key: ReactionKey; icon: typeof ThumbsUp; bn: string; en: string }[] = [
  { key: "like", icon: ThumbsUp, bn: "ভালো লাগা", en: "Like" },
  { key: "insightful", icon: Lightbulb, bn: "উপকারী", en: "Insightful" },
  { key: "celebrate", icon: PartyPopper, bn: "অভিনন্দন", en: "Celebrate" },
];
const REPORT_REASONS = [
  ["spam", "স্প্যাম বা বিজ্ঞাপন", "Spam or advertising"],
  ["leak", "প্রশ্ন ফাঁস / অসদুপায়", "Question leak / cheating"],
  ["abuse", "অশোভন বা আপত্তিকর ভাষা", "Abusive or offensive language"],
  ["misinfo", "ভুল তথ্য", "Misinformation"],
] as const;
const ME = "s-001"; // the demo student (কামরুল) — matches store.addPost
const LINK_RE = /(https?:\/\/|www\.|\.com\b|\.xyz\b|t\.me\/|wa\.me\/)/i;
const BANNED = ["ফাঁস", "leak", "নকল", "বিক্রি"];

export default function CommunityView() {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const lang = useStore((s) => s.lang);
  const profile = useStore((s) => s.profile);
  const posts = useStore((s) => s.posts);
  const subjects = useStore((s) => s.subjects).filter((s) => s.status === "published");
  const { addPost, react, addComment, reportPost } = useStore.getState();
  const totals = useStudyTotals();
  const [filter, setFilter] = useState<"all" | Post["type"]>("all");
  const [compose, setCompose] = useState(false);
  const [draft, setDraft] = useState<{ type: Post["type"]; text: string; subjectId: string; shareStat: boolean }>({ type: "study", text: "", subjectId: "physics", shareStat: false });
  const [err, setErr] = useState("");
  const [openComments, setOpenComments] = useState<Set<string>>(new Set());
  const [commentDraft, setCommentDraft] = useState<Record<string, string>>({});
  const [reporting, setReporting] = useState<Post | null>(null);
  const [reason, setReason] = useState<string>("spam");

  const visible = posts.filter((p) => (p.status !== "removed" || p.authorId === ME) && (filter === "all" || p.type === filter));
  const mine = posts.filter((p) => p.authorId === ME);

  function submit() {
    const text = draft.text.trim();
    if (text.length < 10) return setErr(t("কমপক্ষে ১০ অক্ষর লিখুন।", "Write at least 10 characters."));
    if (LINK_RE.test(text)) return setErr(t("স্প্যাম প্রতিরোধে বাইরের লিংক শেয়ার করা যাবে না।", "External links aren't allowed (spam protection)."));
    if (BANNED.some((w) => text.toLowerCase().includes(w))) return setErr(t("কমিউনিটি নীতিমালা অনুযায়ী এই ধরনের কনটেন্ট অনুমোদিত নয়।", "This content isn't allowed under community guidelines."));
    const recent = mine.filter((p) => Date.now() - new Date(p.createdAt).getTime() < 60_000).length;
    if (recent >= 2) return setErr(t("খুব দ্রুত পোস্ট করছেন — এক মিনিট পর আবার চেষ্টা করুন।", "You're posting too fast — try again in a minute."));
    addPost({
      type: draft.type,
      text,
      subjectId: draft.subjectId,
      stat: draft.shareStat ? (draft.type === "achievement" ? { label: t("স্টাডি স্ট্রিক", "Study streak"), value: t(`${n(totals.streak)} দিন`, `${totals.streak} days`) } : { label: t("মোট পড়াশোনা", "Total study"), value: t(`${n(Math.round(totals.totalMin / 60))} ঘণ্টা`, `${Math.round(totals.totalMin / 60)} h`) }) : undefined,
    });
    setCompose(false);
    setDraft({ type: "study", text: "", subjectId: "physics", shareStat: false });
    setErr("");
    toast(t("পোস্ট প্রকাশিত হয়েছে", "Post published"), { body: t("কমিউনিটি নীতিমালা মেনে চলার জন্য ধন্যবাদ।", "Thanks for following the community guidelines.") });
  }

  function sendComment(p: Post) {
    const text = (commentDraft[p.id] ?? "").trim();
    if (text.length < 2) return;
    if (LINK_RE.test(text)) return toast(t("মন্তব্যে লিংক দেওয়া যাবে না", "Links aren't allowed in comments"), { tone: "warning" });
    addComment(p.id, text);
    setCommentDraft({ ...commentDraft, [p.id]: "" });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-[24px] font-bold tracking-tight text-ink">{t("স্টুডেন্ট কমিউনিটি", "Student community")}</h1>
            <p className="mt-1 text-[14px] text-muted">{t("পড়াশোনা, অগ্রগতি ও অর্জন শেয়ার করুন — একে অপরকে অনুপ্রাণিত করুন।", "Share studies, progress and achievements — motivate each other.")}</p>
          </div>
          <Button icon={<PenSquare className="size-4" />} onClick={() => setCompose(true)}>{t("পোস্ট লিখুন", "Write a post")}</Button>
        </div>

        <button onClick={() => setCompose(true)} className="mb-5 flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 text-left shadow-card hover:border-line-strong">
          <Avatar name={profile.name} size={38} />
          <span className="flex-1 rounded-xl bg-surface-2 px-4 py-2.5 text-[14px] text-subtle">{t(`আজ কী পড়লেন, ${profile.firstName}?`, `What did you study today, ${profile.firstName}?`)}</span>
        </button>

        <Tabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: t("সব পোস্ট", "All posts") },
            { value: "study", label: t("পড়াশোনা", "Study") },
            { value: "progress", label: t("অগ্রগতি", "Progress") },
            { value: "achievement", label: t("অর্জন", "Achievements") },
            { value: "question", label: t("প্রশ্ন", "Questions") },
          ]}
        />

        <div className="mt-4 space-y-4">
          {visible.map((p) => {
            const M = TYPE_META[p.type];
            const I = M.icon;
            const s = subjects.find((x) => x.id === p.subjectId);
            const showC = openComments.has(p.id);
            const isMine = p.authorId === ME;
            const reportedByMe = p.reports.some((r) => r.by === profile.name);
            return (
              <Card key={p.id} className={cn("p-5", p.status === "removed" && "opacity-70")}>
                <div className="flex items-start gap-3">
                  <Avatar name={p.author} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <p className="text-[14.5px] font-semibold text-ink">{p.author}{isMine && <span className="ml-1 text-[12px] font-normal text-muted">({t("আপনি", "you")})</span>}</p>
                      <Badge tone={M.tone}><I className="size-3" /> {t(M.bn, M.en)}</Badge>
                    </div>
                    <p className="text-[12px] text-muted">{p.institution} · {timeAgo(p.createdAt, lang)}{s && <> · <span style={{ color: s.color }}>{s.name}</span></>}</p>
                  </div>
                  <Menu trigger={(_, toggle) => <button onClick={toggle} aria-label={t("আরও", "More")} className="rounded-lg p-1.5 text-subtle hover:bg-surface-2 hover:text-ink"><MoreHorizontal className="size-4" /></button>}>
                    {(close) => (
                      <>
                        {!isMine && <MenuItem icon={<Flag className="size-4" />} danger onClick={() => { close(); if (reportedByMe) toast(t("আপনি ইতিমধ্যে রিপোর্ট করেছেন", "You already reported this"), { tone: "info" }); else { setReporting(p); setReason("spam"); } }}>{t("রিপোর্ট করুন", "Report post")}</MenuItem>}
                        <MenuItem icon={<MessageCircle className="size-4" />} onClick={() => { close(); setOpenComments((o) => new Set(o).add(p.id)); }}>{t("মন্তব্য করুন", "Comment")}</MenuItem>
                      </>
                    )}
                  </Menu>
                </div>

                {(p.status === "reported" && (isMine || reportedByMe)) && (
                  <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-warning-soft px-3 py-2 text-[12.5px] text-ink-2"><ShieldCheck className="size-3.5 text-warning" /> {t("রিপোর্ট করা হয়েছে — মডারেশন টিম পর্যালোচনা করছে", "Reported — under moderator review")}</p>
                )}
                {p.status === "removed" && isMine && (
                  <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-danger-soft px-3 py-2 text-[12.5px] text-ink-2"><ShieldCheck className="size-3.5 text-danger" /> {t("নীতিমালা লঙ্ঘনের কারণে পোস্টটি সরানো হয়েছে — শুধু আপনি দেখতে পাচ্ছেন", "Removed for violating guidelines — only you can see it")}</p>
                )}

                <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-2">{p.text}</p>
                {p.stat && (
                  <div className="mt-3 inline-flex items-center gap-3 rounded-xl border border-line bg-surface-2/60 px-4 py-2.5">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-success-soft text-success"><I className="size-4" /></span>
                    <div><p className="text-[11.5px] text-muted">{p.stat.label}</p><p className="text-[16px] font-bold text-ink">{p.stat.value}</p></div>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-1 border-t border-line pt-3">
                  {REACTIONS.map((r) => {
                    const RI = r.icon;
                    const on = p.myReaction === r.key;
                    return (
                      <button key={r.key} onClick={() => react(p.id, r.key)} aria-pressed={on} title={t(r.bn, r.en)} className={cn("flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] transition-colors", on ? "bg-primary-soft font-semibold text-primary" : "text-muted hover:bg-surface-2 hover:text-ink")}>
                        <RI className={cn("size-4", on && "fill-current/20")} />
                        <span className="tabular-nums">{n(p.reactions[r.key])}</span>
                        <span className="hidden sm:inline">{t(r.bn, r.en)}</span>
                      </button>
                    );
                  })}
                  <button onClick={() => setOpenComments((o) => { const x = new Set(o); if (x.has(p.id)) x.delete(p.id); else x.add(p.id); return x; })} className="ml-auto flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] text-muted hover:bg-surface-2 hover:text-ink">
                    <MessageCircle className="size-4" /> {t(`${n(p.comments.length)} মন্তব্য`, `${p.comments.length} comments`)}
                  </button>
                </div>

                {showC && (
                  <div className="mt-3 space-y-3">
                    {p.comments.map((c) => (
                      <div key={c.id} className="flex gap-2.5">
                        <Avatar name={c.author} size={30} />
                        <div className="min-w-0 flex-1 rounded-xl bg-surface-2 px-3.5 py-2">
                          <p className="text-[12.5px] font-semibold text-ink">{c.author} <span className="font-normal text-subtle">· {timeAgo(c.at, lang)}</span></p>
                          <p className="text-[13.5px] text-ink-2">{c.text}</p>
                        </div>
                      </div>
                    ))}
                    {p.status !== "removed" && (
                      <form onSubmit={(e) => { e.preventDefault(); sendComment(p); }} className="flex gap-2">
                        <Avatar name={profile.name} size={30} />
                        <Input value={commentDraft[p.id] ?? ""} onChange={(e) => setCommentDraft({ ...commentDraft, [p.id]: e.target.value.slice(0, 300) })} placeholder={t("মন্তব্য লিখুন…", "Write a comment…")} className="h-9 flex-1" aria-label={t("মন্তব্য", "Comment")} />
                        <Button type="submit" size="sm" disabled={(commentDraft[p.id] ?? "").trim().length < 2} aria-label={t("পাঠান", "Send")}><Send className="size-3.5" /></Button>
                      </form>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
          {!visible.length && <Card><EmptyState icon={<MessageCircle className="size-5" />} title={t("এখানে এখনো কোনো পোস্ট নেই", "No posts here yet")} action={<Button onClick={() => setCompose(true)}>{t("প্রথম পোস্ট লিখুন", "Write the first post")}</Button>} /></Card>}
        </div>
      </div>

      <aside className="space-y-6">
        <Card>
          <CardHeader title={t("কমিউনিটি নীতিমালা", "Community guidelines")} icon={<ShieldCheck className="size-4" />} />
          <ul className="space-y-2.5 p-5 text-[13.5px] text-ink-2">
            {[
              t("শুধু পড়াশোনা-সংক্রান্ত পোস্ট করুন", "Keep posts about studying"),
              t("সম্মানজনক ভাষা ব্যবহার করুন", "Be respectful"),
              t("প্রশ্ন ফাঁস বা অসদুপায় সম্পূর্ণ নিষিদ্ধ", "No question leaks or cheating"),
              t("বাইরের লিংক ও বিজ্ঞাপন নিষিদ্ধ", "No external links or ads"),
              t("অনুপযুক্ত পোস্ট রিপোর্ট করুন — মডারেটর পর্যালোচনা করবেন", "Report inappropriate posts — moderators review them"),
            ].map((x) => <li key={x} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />{x}</li>)}
          </ul>
        </Card>
        <Card>
          <CardHeader title={t("আমার কার্যক্রম", "My activity")} />
          <div className="grid grid-cols-3 divide-x divide-line py-4 text-center">
            <div><p className="text-xl font-bold text-ink">{n(mine.length)}</p><p className="text-[12px] text-muted">{t("পোস্ট", "Posts")}</p></div>
            <div><p className="text-xl font-bold text-ink">{n(mine.reduce((a, p) => a + p.reactions.like + p.reactions.insightful + p.reactions.celebrate, 0))}</p><p className="text-[12px] text-muted">{t("রিঅ্যাকশন", "Reactions")}</p></div>
            <div><p className="text-xl font-bold text-ink">{n(posts.reduce((a, p) => a + p.comments.filter((c) => c.author === profile.name).length, 0))}</p><p className="text-[12px] text-muted">{t("মন্তব্য", "Comments")}</p></div>
          </div>
        </Card>
        <div className="flex gap-2.5 rounded-xl border border-line bg-surface-2/60 p-4 text-[12.5px] text-muted">
          <Info className="mt-0.5 size-4 shrink-0" />
          {t("কমিউনিটি একটি সীমিত ফিচার: পোস্ট, রিঅ্যাকশন, মন্তব্য ও রিপোর্ট। প্রাইভেট মেসেজিং বা মিডিয়া আপলোড এই স্কোপে নেই।", "Community is intentionally scoped: posts, reactions, comments and reports. Private messaging and media uploads are not included.")}
        </div>
      </aside>

      <Modal
        open={compose}
        onClose={() => { setCompose(false); setErr(""); }}
        title={t("নতুন পোস্ট", "New post")}
        footer={<><Button variant="outline" onClick={() => { setCompose(false); setErr(""); }}>{t("বাতিল", "Cancel")}</Button><Button onClick={submit} icon={<Send className="size-4" />}>{t("প্রকাশ করুন", "Publish")}</Button></>}
      >
        <div className="space-y-4">
          <Field label={t("পোস্টের ধরন", "Post type")}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(TYPE_META) as Post["type"][]).map((k) => {
                const M = TYPE_META[k];
                const I = M.icon;
                return (
                  <button key={k} type="button" onClick={() => setDraft({ ...draft, type: k })} aria-pressed={draft.type === k} className={cn("flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-[12.5px]", draft.type === k ? "border-primary bg-primary-soft font-semibold text-primary" : "border-line text-muted hover:bg-surface-2")}>
                    <I className="size-4" /> {t(M.bn, M.en)}
                  </button>
                );
              })}
            </div>
          </Field>
          <Field label={t("বিষয়", "Subject")}>
            <Select value={draft.subjectId} onChange={(e) => setDraft({ ...draft, subjectId: e.target.value })}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
          </Field>
          <Field label={t("লিখুন", "Write")} error={err} hint={t(`${n(draft.text.length)}/৫০০ · বাইরের লিংক অনুমোদিত নয়`, `${draft.text.length}/500 · external links not allowed`)}>
            <Textarea value={draft.text} onChange={(e) => { setDraft({ ...draft, text: e.target.value.slice(0, 500) }); setErr(""); }} rows={5} placeholder={t("যেমন: আজ ভেক্টরের ডট ও ক্রস গুণন শেষ করলাম, কালকে MCQ প্র্যাকটিস…", "e.g. Finished vector dot & cross products today, MCQ practice tomorrow…")} />
          </Field>
          {(draft.type === "progress" || draft.type === "achievement") && (
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line p-3">
              <input type="checkbox" checked={draft.shareStat} onChange={(e) => setDraft({ ...draft, shareStat: e.target.checked })} className="size-4 accent-[var(--primary)]" />
              <span className="text-[13.5px] text-ink-2">{draft.type === "achievement" ? t(`আমার স্টাডি স্ট্রিক (${n(totals.streak)} দিন) যুক্ত করুন`, `Attach my study streak (${totals.streak} days)`) : t(`আমার মোট পড়ার সময় (${n(Math.round(totals.totalMin / 60))} ঘণ্টা) যুক্ত করুন`, `Attach my total study time (${Math.round(totals.totalMin / 60)} h)`)}</span>
            </label>
          )}
        </div>
      </Modal>

      <Modal
        open={!!reporting}
        onClose={() => setReporting(null)}
        title={t("পোস্ট রিপোর্ট করুন", "Report post")}
        size="sm"
        footer={<><Button variant="outline" onClick={() => setReporting(null)}>{t("বাতিল", "Cancel")}</Button><Button variant="danger" icon={<Flag className="size-4" />} onClick={() => { const r = REPORT_REASONS.find((x) => x[0] === reason)!; reportPost(reporting!.id, r[1]); setReporting(null); toast(t("রিপোর্ট জমা হয়েছে", "Report submitted"), { body: t("মডারেশন টিম শীঘ্রই পর্যালোচনা করবে।", "Moderators will review it shortly.") }); }}>{t("রিপোর্ট জমা দিন", "Submit report")}</Button></>}
      >
        <p className="mb-3 text-sm text-muted">{t("কেন এই পোস্টটি রিপোর্ট করছেন?", "Why are you reporting this post?")}</p>
        <div className="space-y-2">
          {REPORT_REASONS.map(([k, bn, en]) => (
            <label key={k} className={cn("flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[14px]", reason === k ? "border-primary bg-primary-soft" : "border-line")}>
              <input type="radio" name="reason" checked={reason === k} onChange={() => setReason(k)} className="accent-[var(--primary)]" />
              {t(bn, en)}
            </label>
          ))}
        </div>
      </Modal>
    </div>
  );
}
