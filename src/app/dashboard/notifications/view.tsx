"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, CalendarClock, CheckCheck, ClipboardList, Crown, Flame, Info, Settings, Trash2, Users } from "lucide-react";
import { Button, Card, EmptyState, PageHeader, Tabs } from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import type { AppNotification } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";

const META: Record<AppNotification["type"], { icon: typeof Bell; cls: string }> = {
  reminder: { icon: CalendarClock, cls: "bg-primary-soft text-primary" },
  streak: { icon: Flame, cls: "bg-warning-soft text-warning" },
  expiry: { icon: Crown, cls: "bg-violet-soft text-violet" },
  exam: { icon: ClipboardList, cls: "bg-success-soft text-success" },
  community: { icon: Users, cls: "bg-info-soft text-info" },
  system: { icon: Info, cls: "bg-surface-3 text-muted" },
};

export default function NotificationsView() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const items = useStore((s) => s.notifications);
  const { markNotification, markAllNotifications, removeNotification } = useStore.getState();
  const [tab, setTab] = useState<"all" | "unread">("all");
  const list = items.filter((n) => tab === "all" || !n.read);
  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title={t("নোটিফিকেশন", "Notifications")}
        subtitle={t("স্টাডি রিমাইন্ডার, স্ট্রিক, পরীক্ষা ও মেম্বারশিপ আপডেট।", "Study reminders, streaks, exams and membership updates.")}
        actions={<><Button variant="ghost" href="/dashboard/settings" icon={<Settings className="size-4" />}>{t("সেটিংস", "Settings")}</Button><Button variant="outline" icon={<CheckCheck className="size-4" />} disabled={!unread} onClick={markAllNotifications}>{t("সব পড়া হয়েছে", "Mark all read")}</Button></>}
      />
      <Tabs value={tab} onChange={setTab} options={[{ value: "all", label: t("সব", "All"), count: items.length }, { value: "unread", label: t("অপঠিত", "Unread"), count: unread }]} />
      <Card className="mt-4">
        {list.length === 0 ? (
          <EmptyState icon={<Bell className="size-5" />} title={tab === "unread" ? t("সব নোটিফিকেশন পড়া হয়েছে", "You're all caught up") : t("কোনো নোটিফিকেশন নেই", "No notifications")} />
        ) : (
          <ul className="divide-y divide-line">
            {list.map((n) => {
              const M = META[n.type];
              const I = M.icon;
              const inner = (
                <>
                  <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", M.cls)}><I className="size-4.5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-[14.5px] text-ink", !n.read && "font-semibold")}>{n.title}</p>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{n.body}</p>
                    <p className="mt-1 text-[11.5px] text-subtle">{timeAgo(n.at, lang)}</p>
                  </div>
                </>
              );
              return (
                <li key={n.id} className={cn("group flex items-start gap-3 px-4 py-4 sm:px-5", !n.read && "bg-primary-soft/30")}>
                  {n.href ? <Link href={n.href} onClick={() => markNotification(n.id)} className="flex min-w-0 flex-1 items-start gap-3">{inner}</Link> : <button onClick={() => markNotification(n.id)} className="flex min-w-0 flex-1 items-start gap-3 text-left">{inner}</button>}
                  <div className="flex shrink-0 items-center gap-1">
                    {!n.read && <span className="mr-1 size-2 rounded-full bg-primary" aria-label={t("অপঠিত", "Unread")} />}
                    <button onClick={() => markNotification(n.id, !n.read)} className="rounded-md px-2 py-1 text-[11.5px] text-muted hover:bg-surface-2 hover:text-ink">{n.read ? t("অপঠিত করুন", "Mark unread") : t("পড়া হয়েছে", "Mark read")}</button>
                    <button onClick={() => removeNotification(n.id)} aria-label={t("মুছুন", "Delete")} className="rounded-md p-1.5 text-subtle hover:bg-danger-soft hover:text-danger"><Trash2 className="size-3.5" /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      <p className="mt-4 text-center text-[12px] text-subtle">{t("ইমেইল ও ব্রাউজার পুশ রিমাইন্ডার সেটিংস থেকে নিয়ন্ত্রণ করুন। SMS রিমাইন্ডার অনুমোদন সাপেক্ষ।", "Control email and browser push reminders in Settings. SMS reminders are subject to approval.")}</p>
    </div>
  );
}
