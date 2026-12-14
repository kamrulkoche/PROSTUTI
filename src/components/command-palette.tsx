"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { Modal } from "./ui/overlay";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

export interface PaletteItem {
  id: string;
  label: string;
  sub?: string;
  href: string;
  group: string;
  icon?: React.ReactNode;
}

export function CommandPalette({ open, onClose, items, placeholder }: { open: boolean; onClose: () => void; items: PaletteItem[]; placeholder?: string }) {
  const t = useT();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const router = useRouter();
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    const r = s ? items.filter((i) => (i.label + " " + (i.sub ?? "")).toLowerCase().includes(s)) : items.filter((i) => i.group === items[0]?.group);
    return r.slice(0, 40);
  }, [q, items]);

  // reset the query when the palette closes (derived-state pattern, no effect needed)
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (!open) {
      setQ("");
      setIdx(0);
    }
  }

  function go(item?: PaletteItem) {
    if (!item) return;
    onClose();
    router.push(item.href);
  }

  const groups = Array.from(new Set(results.map((r) => r.group)));
  let running = -1;

  return (
    <Modal open={open} onClose={onClose} title={t("খুঁজুন", "Search")} size="md">
      <div className="-mt-1">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setIdx((i) => Math.min(i + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setIdx((i) => Math.max(i - 1, 0));
              } else if (e.key === "Enter") go(results[idx]);
            }}
            placeholder={placeholder ?? t("লেসন, অধ্যায় বা পাতা খুঁজুন…", "Search lessons, chapters or pages…")}
            className="h-11 w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-[15px] text-ink placeholder:text-subtle focus:border-primary focus:outline-none"
            aria-label="Search"
          />
        </div>
        <div ref={listRef} className="mt-3 max-h-[50vh] overflow-y-auto">
          {results.length === 0 && <p className="py-10 text-center text-sm text-muted">{t("কিছু পাওয়া যায়নি", "Nothing found")}</p>}
          {groups.map((g) => (
            <div key={g} className="mb-2">
              <p className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-subtle">{g}</p>
              {results
                .filter((r) => r.group === g)
                .map((r) => {
                  running++;
                  const i = running;
                  return (
                    <button
                      key={r.id}
                      onMouseEnter={() => setIdx(i)}
                      onClick={() => go(r)}
                      className={cn("flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left", i === idx ? "bg-primary-soft" : "hover:bg-surface-2")}
                    >
                      {r.icon && <span className="text-muted">{r.icon}</span>}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-medium text-ink">{r.label}</span>
                        {r.sub && <span className="block truncate text-xs text-muted">{r.sub}</span>}
                      </span>
                      {i === idx && <CornerDownLeft className="size-3.5 text-subtle" />}
                    </button>
                  );
                })}
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
