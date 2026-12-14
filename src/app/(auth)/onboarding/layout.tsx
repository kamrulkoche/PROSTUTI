import { BrowserOnly } from "@/components/browser-only";

// App screens render only in the browser (state lives in localStorage), so they opt out of instant-UI prerender validation.
export const instant = false;

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <BrowserOnly fallback={<div className="h-96" />}>{children}</BrowserOnly>;
}
