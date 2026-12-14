"use client";

import { useState } from "react";
import { ArrowLeft, CheckCircle2, LifeBuoy, RotateCcw, Send } from "lucide-react";
import { MiniStat, PubBadge, SearchBox } from "@/components/admin/ui";
import { Avatar, Badge, Button, Card, EmptyState, PageHeader, Select, Tabs, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import type { Ticket } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";

const CAT: Record<Ticket["category"], [string, string]> = { account: ["অ্যাকাউন্ট", "Account"], payment: ["পেমেন্ট", "Payment"], content: ["কনটেন্ট", "Content"], exam: ["পরীক্ষা", "Exam"], technical: ["টেকনিক্যাল", "Technical"] };
const PRI: Record<Ticket["priority"], [string, string, "danger" | "warning" | "neutral"]> = { high: ["জরুরি", "High", "danger"], medium: ["মাঝারি", "Medium", "warning"], low: ["কম", "Low", "neutral"] };
const TEMPLATES = [
  ["ধন্যবাদ! আমরা বিষয়টি দেখছি এবং শীঘ্রই আপডেট জানাব।", "Thanks! We're looking into it and will update you shortly."],
  ["সমস্যাটি সমাধান করা হয়েছে। আবার চেষ্টা করে জানাবেন কি?", "This has been fixed. Could you try again and let us know?"],
  ["অনুগ্রহ করে আপনার ব্রাউজার ও ডিভাইসের নাম জানাবেন?", "Could you tell us your browser and device?"],
];

export default function SupportAdmin() {
  const t = useT();
  const n = useN();
  const toast = useToast();
  const lang = useStore((s) => s.lang);
  const tickets = useStore((s) => s.tickets);
  const { replyTicket, upsert, log } = useStore.getState();
  const [tab, setTab] = useState<"open" | "in-progress" | "resolved" | "all">("open");
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const list = tickets.filter((x) => (tab === "all" || x.status === tab) && (cat === "all" || x.category === cat) && (x.subject + x.studentName + x.id).toLowerCase().includes(q.toLowerCase()));
  const cur = tickets.find((x) => x.id === sel) ?? null;

  function send() {
    if (!cur || reply.trim().length < 2) return;
    replyTicket(cur.id, reply.trim());
    log("টিকেট উত্তর", cur.id);
    setReply("");
    toast(t("উত্তর পাঠানো হয়েছে", "Reply sent"), { body: t("শিক্ষার্থী ইমেইল ও অ্যাপে নোটিফিকেশন পাবে (ডেমো)", "The student is notified by email and in-app (demo)") });
  }
  function setStatus(s: Ticket["status"]) {
    if (!cur) return;
    upsert("tickets", { ...cur, status: s });
    log(s === "resolved" ? "টিকেট সমাধান" : "টিকেট পুনরায় খোলা", cur.id);
    toast(s === "resolved" ? t("টিকেট সমাধান হিসেবে চিহ্নিত", "Ticket marked resolved") : t("টিকেট আবার খোলা হয়েছে", "Ticket reopened"), { tone: s === "resolved" ? "success" : "info" });
  }

  return (
    <div>
      <PageHeader title={t("সাপোর্ট টিকেট", "Support tickets")} subtitle={t("শিক্ষার্থীদের অ্যাকাউন্ট, পেমেন্ট, কনটেন্ট ও পরীক্ষা সংক্রান্ত প্রশ্ন।", "Student questions about accounts, payments, content and exams.")} />
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <MiniStat label={t("খোলা", "Open")} value={n(tickets.filter((x) => x.status === "open").length)} tone="danger" />
        <MiniStat label={t("চলমান", "In progress")} value={n(tickets.filter((x) => x.status === "in-progress").length)} tone="warning" />
        <MiniStat label={t("সমাধান", "Resolved")} value={n(tickets.filter((x) => x.status === "resolved").length)} tone="success" />
        <MiniStat label={t("গড় প্রথম উত্তর", "Avg. first response")} value={t("২ ঘ ১০ মি", "2h 10m")} sub={t("লক্ষ্য: ৪ ঘণ্টার মধ্যে", "Target: under 4h")} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
        <Card className={cn("self-start", cur && "hidden lg:block")}>
          <div className="space-y-2 border-b border-line p-3">
            <SearchBox value={q} onChange={setQ} placeholder={t("টিকেট খুঁজুন", "Search tickets")} />
            <Select value={cat} onChange={(e) => setCat(e.target.value)} className="h-10" aria-label="Category"><option value="all">{t("সব ক্যাটাগরি", "All categories")}</option>{Object.entries(CAT).map(([k, v]) => <option key={k} value={k}>{t(v[0], v[1])}</option>)}</Select>
          </div>
          <Tabs className="px-3 pt-2" value={tab} onChange={setTab} options={[{ value: "open", label: t("খোলা", "Open") }, { value: "in-progress", label: t("চলমান", "Active") }, { value: "resolved", label: t("সমাধান", "Resolved") }, { value: "all", label: t("সব", "All") }]} />
          {list.length === 0 ? <EmptyState icon={<LifeBuoy className="size-5" />} title={t("কোনো টিকেট নেই", "No tickets")} /> : (
            <ul className="divide-y divide-line">
              {list.map((x) => (
                <li key={x.id}>
                  <button onClick={() => setSel(x.id)} className={cn("w-full px-4 py-3.5 text-left", sel === x.id ? "bg-primary-soft/50" : "hover:bg-surface-2/50")}>
                    <div className="flex items-center gap-2"><span className="text-[12px] font-semibold text-muted">{x.id}</span><Badge tone={PRI[x.priority][2]}>{t(PRI[x.priority][0], PRI[x.priority][1])}</Badge><span className="ml-auto text-[11.5px] text-subtle">{timeAgo(x.createdAt, lang)}</span></div>
                    <p className="mt-1 line-clamp-1 text-[14px] font-medium text-ink">{x.subject}</p>
                    <p className="text-[12.5px] text-muted">{x.studentName} · {t(CAT[x.category][0], CAT[x.category][1])}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        {cur ? (
          <Card className="flex min-h-[520px] flex-col">
            <div className="flex flex-wrap items-start gap-3 border-b border-line p-5">
              <button onClick={() => setSel(null)} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 lg:hidden" aria-label={t("ফিরে যান", "Back")}><ArrowLeft className="size-4" /></button>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] text-muted">{cur.id} · {t(CAT[cur.category][0], CAT[cur.category][1])}</p>
                <p className="text-[17px] font-semibold text-ink">{cur.subject}</p>
                <p className="text-[12.5px] text-muted">{cur.studentName} · {cur.studentId}</p>
              </div>
              <div className="flex items-center gap-2"><PubBadge status={cur.status} />{cur.status !== "resolved" ? <Button size="sm" variant="success" icon={<CheckCircle2 className="size-4" />} onClick={() => setStatus("resolved")}>{t("সমাধান", "Resolve")}</Button> : <Button size="sm" variant="outline" icon={<RotateCcw className="size-4" />} onClick={() => setStatus("open")}>{t("আবার খুলুন", "Reopen")}</Button>}</div>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {cur.messages.map((m, i) => (
                <div key={i} className={cn("flex gap-3", m.from === "admin" && "flex-row-reverse")}>
                  <Avatar name={m.from === "admin" ? "শামীম রেজা" : cur.studentName} size={32} />
                  <div className={cn("max-w-[80%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed", m.from === "admin" ? "rounded-tr-md bg-primary text-primary-ink" : "rounded-tl-md bg-surface-2 text-ink-2")}>
                    {m.text}
                    <p className={cn("mt-1 text-[11px]", m.from === "admin" ? "text-primary-ink/70" : "text-subtle")}>{m.from === "admin" ? t("সাপোর্ট টিম", "Support team") : cur.studentName} · {timeAgo(m.at, lang)}</p>
                  </div>
                </div>
              ))}
            </div>
            {cur.status !== "resolved" && (
              <div className="border-t border-line p-4">
                <div className="no-scrollbar mb-2 flex gap-2 overflow-x-auto">
                  {TEMPLATES.map(([bn, en]) => <button key={bn} onClick={() => setReply(t(bn, en))} className="shrink-0 rounded-full border border-line px-3 py-1 text-[12px] text-muted hover:text-ink">{t(bn, en).slice(0, 34)}…</button>)}
                </div>
                <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2">
                  <Textarea rows={2} value={reply} onChange={(e) => setReply(e.target.value)} placeholder={t("উত্তর লিখুন…", "Write a reply…")} className="flex-1" />
                  <Button type="submit" disabled={reply.trim().length < 2} icon={<Send className="size-4" />}>{t("পাঠান", "Send")}</Button>
                </form>
              </div>
            )}
          </Card>
        ) : (
          <Card className="hidden lg:block"><EmptyState icon={<LifeBuoy className="size-5" />} title={t("একটি টিকেট নির্বাচন করুন", "Select a ticket")} body={t("বাম দিকের তালিকা থেকে টিকেট খুলে উত্তর দিন।", "Open a ticket from the list to reply.")} /></Card>
        )}
      </div>
    </div>
  );
}
