"use client";

import { useSearchParams } from "next/navigation";
import { ChaptersAdmin } from "@/components/admin/catalog";

export default function View() {
  const p = useSearchParams();
  return <ChaptersAdmin initialSubject={p.get("subject") ?? undefined} />;
}
