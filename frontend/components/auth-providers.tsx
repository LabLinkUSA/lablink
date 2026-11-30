"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

// Lazy (from a client module, so Next actually code-splits them): the Supabase client is only
// downloaded when this component renders, i.e. when AUTH_ENABLED (see lib/site-mode.ts).
const AuthStateSync = dynamic(() => import("@/components/auth-state-sync").then((m) => m.AuthStateSync));
const NotificationProvider = dynamic(() =>
  import("@/components/notification-center").then((m) => m.NotificationProvider),
);

/** Client-side auth plumbing (session sync + notification polling). */
export function AuthProviders({ children }: { children: ReactNode }) {
  return (
    <>
      <AuthStateSync />
      <NotificationProvider>{children}</NotificationProvider>
    </>
  );
}
