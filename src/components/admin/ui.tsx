"use client";

import { Search } from "lucide-react";
import { Badge, Input } from "@/components/ui/primitives";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Horizontal-scrolling table wrapper; tables keep a min width so columns never squash on phones. */
export function TableWrap({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full min-w-[720px] text-left text-[13.5px]">{children}</table>
    </div>
  );
}
export function Th({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <th className={cn("whitespace-nowrap border-b border-line bg-surface-2/60 px-4 py-2.5 text-[12px] font-semibold text-muted first:pl-5 last:pr-5", className)}>{children}</th>;
}
export function Td({ children, className, ...rest }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn("border-b border-line px-4 py-3 align-middle text-ink-2 first:pl-5 last:pr-5", className)} {...rest}>{children}</td>;
}

export function SearchBox({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="h-10 pl-9" aria-label={placeholder} />
    </div>
  );
}

export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-2 border-b border-line p-4 md:flex-row md:flex-wrap md:items-center">{children}</div>;
}

export function PubBadge({ status }: { status: string }) {
  const t = useT();
  const map: Record<string, [string, string, "success" | "neutral" | "warning" | "info" | "danger" | "violet"]> = {
    published: ["প্রকাশিত", "Published", "success"],
    draft: ["খসড়া", "Draft", "neutral"],
    review: ["রিভিউ", "In review", "warning"],
    scheduled: ["নির্ধারিত", "Scheduled", "info"],
    closed: ["বন্ধ", "Closed", "neutral"],
    active: ["সক্রিয়", "Active", "success"],
    suspended: ["স্থগিত", "Suspended", "danger"],
    pending: ["যাচাই বাকি", "Pending", "warning"],
    reported: ["রিপোর্টেড", "Reported", "warning"],
    removed: ["সরানো", "Removed", "danger"],
    open: ["খোলা", "Open", "danger"],
    "in-progress": ["চলমান", "In progress", "warning"],
    resolved: ["সমাধান", "Resolved", "success"],
  };
  const m = map[status] ?? [status, status, "neutral"];
  return <Badge tone={m[2]} dot>{t(m[0], m[1])}</Badge>;
}

export function PlanBadge({ plan }: { plan: string }) {
  const t = useT();
  if (plan === "premium") return <Badge tone="violet">{t("প্রিমিয়াম", "Premium")}</Badge>;
  if (plan === "standard") return <Badge tone="primary">{t("স্ট্যান্ডার্ড", "Standard")}</Badge>;
  return <Badge>{t("ফ্রি", "Free")}</Badge>;
}

export function MiniStat({ label, value, sub, tone = "default" }: { label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: "default" | "success" | "warning" | "danger" }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-4 py-3">
      <p className="text-[12px] text-muted">{label}</p>
      <p className={cn("mt-0.5 text-[20px] font-bold", tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : tone === "danger" ? "text-danger" : "text-ink")}>{value}</p>
      {sub && <p className="text-[11.5px] text-subtle">{sub}</p>}
    </div>
  );
}
