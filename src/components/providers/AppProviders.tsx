"use client";

import { Toaster } from "sonner";
import { StoreHydrator } from "./StoreHydrator";
import { ProfileCartSync } from "./ProfileCartSync";
import { SessionKeeper } from "./SessionKeeper";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StoreHydrator />
      <SessionKeeper />
      <ProfileCartSync />
      <Toaster
        position="bottom-left"
        richColors
        closeButton
        toastOptions={{
          style: { fontFamily: "var(--font-jost), Jost, sans-serif" },
        }}
      />
      {children}
    </>
  );
}
