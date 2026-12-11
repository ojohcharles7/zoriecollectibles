"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usd } from "@/lib/format";

const UsdRateContext = createContext<number>(0);

/**
 * Makes the owner-configured USD reference rate available to every client
 * price display under the storefront. A rate of 0 disables USD output.
 */
export function CurrencyProvider({
  usdRate,
  children,
}: {
  usdRate: number;
  children: ReactNode;
}) {
  return (
    <UsdRateContext.Provider value={Number(usdRate) || 0}>
      {children}
    </UsdRateContext.Provider>
  );
}

export function useUsdRate() {
  return useContext(UsdRateContext);
}

/** Renders the approximate USD value, or nothing when no rate is configured. */
export function UsdPrice({
  ngn,
  className,
  prefix = "≈ ",
}: {
  ngn: number;
  className?: string;
  prefix?: string;
}) {
  const rate = useUsdRate();
  const value = usd(ngn, rate);
  if (!value) return null;
  return (
    <span className={className}>
      {prefix}
      {value}
    </span>
  );
}
