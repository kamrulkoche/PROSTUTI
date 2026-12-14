"use client";

import { useSearchParams } from "next/navigation";
import { TopicsAdmin } from "@/components/admin/catalog";

export default function View() {
  const p = useSearchParams();
  return <TopicsAdmin initialChapter={p.get("chapter") ?? undefined} />;
}
