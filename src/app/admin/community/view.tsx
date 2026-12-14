"use client";

import { useState } from "react";
import { CheckCircle2, Flag, MessageCircle, RotateCcw, ShieldAlert, ThumbsUp, Trash2 } from "lucide-react";
import { MiniStat, PubBadge, SearchBox } from "@/components/admin/ui";
import { Avatar, Badge, Button, Card, EmptyState, PageHeader, Tabs } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import type { Post } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";

export default function CommunityModeration() {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const lang = useStore((s) => s.lang);
  const posts = useStore((s) => s.posts);
  const subjects = useStore((s) => s.subjects);
  const moderatePost = useStore((s) => s.moderatePost);
  const [tab, setTab] = useState<"reported" | "published" | "removed" | "all">("reported");
  const [q, setQ] = useState("");
  const [removing, setRemoving] = useState<Post | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const list = posts.filter((p) => (tab === "all" || p.status === tab) && (p.text + p.author).toLowerCase().includes(q.toLowerCase()));
  const cur = posts.find((p) => p.id === selected) ?? list[0] ?? null;

  return (
    <div>
      <PageHeader title={t("কমিউনিটি মডারেশন", "Community moderation")} subtitle={t("রিপোর্ট করা পোস্ট পর্যালোচনা করুন — অনুমোদন বা অপসারণ। প্রতিটি সিদ্ধান্ত অডিট লগে থাকে।", "Review reported posts — approve or remove. Every decision is kept in the audit log.")} />
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <MiniStat label={t("রিপোর্টেড", "Reported")} value={n(posts.filter((p) => p.status === "reported").length)} tone="warning" />
        <MiniStat label={t("প্রকাশিত", "Published")} value={n(posts.filter((p) => p.status === "published").length)} tone="success" />
        <MiniStat label={t("সরানো", "Removed")} value={n(posts.filter((p) => p.status === "removed").length)} tone="danger" />
        <MiniStat label={t("মোট মন্তব্য", "Total comments")} value={n(posts.reduce((a, p) => a + p.comments.length, 0))} />
      </div>
      <Tabs value={tab} onChange={(v) => { setTab(v); setSelected(null); }} options={[{ value: "reported", label: t("রিপোর্টেড", "Reported"), count: posts.filter((p) => p.status === "reported").length }, { value: "published", label: t("প্রকাশিত", "Published") }, { value: "removed", label: t("সরানো", "Removed") }, { value: "all", label: t("সব", "All") }]} />
      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card className="self-start">
          <div className="border-b border-line p-3"><SearchBox value={q} onChange={setQ} placeholder={t("পোস্ট বা লেখক খুঁজুন", "Search posts or authors")} /></div>
          {list.length === 0 ? <EmptyState icon={<CheckCircle2 className="size-5" />} title={tab === "reported" ? t("কোনো রিপোর্ট বাকি নেই 🎉", "No pending reports 🎉") : t("কোনো পোস্ট নেই", "No posts")} /> : (
            <ul className="max-h-[640px] divide-y divide-line overflow-y-auto">
              {list.map((p) => (
                <li key={p.id}>
                  <button onClick={() => setSelected(p.id)} className={cn("flex w-full items-start gap-3 px-4 py-3.5 text-left", cur?.id === p.id ? "bg-primary-soft/50" : "hover:bg-surface-2/50")}>
                    <Avatar name={p.author} size={34} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2"><p className="truncate text-[14px] font-medium text-ink">{p.author}</p><span className="shrink-0 text-[11.5px] text-subtle">{timeAgo(p.createdAt, lang)}</span></div>
                      <p className="line-clamp-2 text-[13px] text-muted">{p.text}</p>
                      <div className="mt-1.5 flex items-center gap-2"><PubBadge status={p.status} />{p.reports.length > 0 && <span className="flex items-center gap-1 text-[11.5px] text-warning"><Flag className="size-3" />{n(p.reports.length)}</span>}</div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {cur && (
          <Card className="self-start p-5 lg:sticky lg:top-24">
            <div className="flex items-start gap-3">
              <Avatar name={cur.author} size={42} />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-ink">{cur.author}</p>
                <p className="text-[12.5px] text-muted">{cur.institution} · {timeAgo(cur.createdAt, lang)} · {subjects.find((s) => s.id === cur.subjectId)?.name}</p>
              </div>
              <PubBadge status={cur.status} />
            </div>
            <p className="mt-4 whitespace-pre-line rounded-xl bg-surface-2 px-4 py-3 text-[14.5px] leading-relaxed text-ink-2">{cur.text}</p>
            <div className="mt-3 flex gap-4 text-[12.5px] text-muted">
              <span className="flex items-center gap-1"><ThumbsUp className="size-3.5" />{n(cur.reactions.like + cur.reactions.insightful + cur.reactions.celebrate)}</span>
              <span className="flex items-center gap-1"><MessageCircle className="size-3.5" />{n(cur.comments.length)}</span>
              <span>ID: {cur.id}</span>
            </div>
            {cur.reports.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-ink"><ShieldAlert className="size-4 text-warning" />{t(`রিপোর্ট বিবরণ (${n(cur.reports.length)})`, `Report details (${cur.reports.length})`)}</p>
                <ul className="space-y-2">
                  {cur.reports.map((r, i) => (
                    <li key={i} className="rounded-lg border border-warning/30 bg-warning-soft px-3.5 py-2.5 text-[13px]">
                      <p className="font-medium text-ink">{r.reason}</p>
                      <p className="text-[12px] text-muted">{r.by} · {timeAgo(r.at, lang)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {cur.comments.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-[13px] font-semibold text-ink">{t("মন্তব্য", "Comments")}</p>
                <ul className="space-y-1.5">{cur.comments.map((c) => <li key={c.id} className="text-[13px] text-ink-2"><b className="text-ink">{c.author}:</b> {c.text}</li>)}</ul>
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-4">
              {cur.status !== "published" && <Button variant="success" icon={cur.status === "removed" ? <RotateCcw className="size-4" /> : <CheckCircle2 className="size-4" />} onClick={() => { moderatePost(cur.id, "published"); toast(cur.status === "removed" ? t("পোস্ট পুনর্বহাল হয়েছে", "Post restored") : t("পোস্ট অনুমোদিত — রিপোর্ট খারিজ", "Post approved — reports dismissed")); }}>{cur.status === "removed" ? t("পুনর্বহাল", "Restore") : t("অনুমোদন", "Approve")}</Button>}
              {cur.status !== "removed" && <Button variant="danger" icon={<Trash2 className="size-4" />} onClick={() => setRemoving(cur)}>{t("সরিয়ে দিন", "Remove")}</Button>}
              <Badge className="ml-auto self-center">{cur.type}</Badge>
            </div>
          </Card>
        )}
      </div>
      <ConfirmDialog open={!!removing} onClose={() => setRemoving(null)} onConfirm={() => { if (removing) { moderatePost(removing.id, "removed"); toast(t("পোস্ট সরানো হয়েছে", "Post removed"), { body: t("লেখক একটি নোটিফিকেশন পাবেন।", "The author will be notified."), tone: "info" }); } }} title={t("পোস্টটি সরিয়ে দেবেন?", "Remove this post?")} body={t("পোস্টটি কমিউনিটি ফিড থেকে লুকানো হবে। প্রয়োজনে পরে পুনর্বহাল করা যাবে।", "The post will be hidden from the feed. You can restore it later.")} confirmLabel={t("সরিয়ে দিন", "Remove")} />
    </div>
  );
}
