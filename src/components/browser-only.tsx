"use client";

import { Suspense, use, useSyncExternalStore } from "react";
import { browser } from "react-dom";
import { useStore } from "@/lib/store";
import { LogoMark } from "./brand";

function subscribe(cb: () => void) {
  return useStore.persist.onFinishHydration(cb);
}

/** The demo's state lives in localStorage, so app screens render only in the browser after it is restored. */
function Gate({ children }: { children: React.ReactNode }) {
  use(browser("Prostuti demo data is stored in this browser's localStorage."));
  const hydrated = useSyncExternalStore(subscribe, () => useStore.persist.hasHydrated(), () => false);
  if (!hydrated) return <AppLoading />;
  return <>{children}</>;
}

export function AppLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg">
      <div className="flex flex-col items-center gap-3">
        <LogoMark size={40} className="animate-pulse" />
        <span className="text-xs font-medium tracking-wide text-subtle">PROSTUTI</span>
      </div>
    </div>
  );
}

export function BrowserOnly({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return (
    <Suspense fallback={fallback ?? <AppLoading />}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
