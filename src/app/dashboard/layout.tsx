import { BrowserOnly } from "@/components/browser-only";
import { StudentShell } from "@/components/student/shell";

// App screens render only in the browser (state lives in localStorage), so they opt out of instant-UI prerender validation.
export const instant = false;

export const metadata = { title: "ড্যাশবোর্ড" };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <BrowserOnly>
      <StudentShell>{children}</StudentShell>
    </BrowserOnly>
  );
}
