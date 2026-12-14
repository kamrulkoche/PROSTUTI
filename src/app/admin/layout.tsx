import { BrowserOnly } from "@/components/browser-only";
import { AdminShell } from "@/components/admin/shell";

// Admin demo renders only in the browser (state lives in localStorage), so it opts out of instant-UI prerender validation.
export const instant = false;

export const metadata = { title: "অ্যাডমিন প্যানেল" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <BrowserOnly>
      <AdminShell>{children}</AdminShell>
    </BrowserOnly>
  );
}
