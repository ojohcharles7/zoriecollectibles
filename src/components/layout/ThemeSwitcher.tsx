"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { applyTheme, readThemeMode, type ThemeMode } from "@/lib/theme";
import { cn } from "@/lib/utils";

const OPTIONS: { mode: ThemeMode; label: string; icon: typeof Monitor }[] = [
  { mode: "system", label: "System", icon: Monitor },
  { mode: "light", label: "Light", icon: Sun },
  { mode: "dark", label: "Dark", icon: Moon },
];

export function ThemeSwitcher({ className }: { className?: string }) {
  const [mode, setMode] = useState<ThemeMode>("system");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = readThemeMode();
    setMode(stored);
    applyTheme(stored);
  }, []);

  useEffect(() => {
    const onThemeChange = (event: Event) => {
      const next = (event as CustomEvent<ThemeMode>).detail;
      if (next === "light" || next === "dark" || next === "system") setMode(next);
    };
    window.addEventListener("zorie-theme-change", onThemeChange);
    return () => window.removeEventListener("zorie-theme-change", onThemeChange);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (mode === "system") applyTheme("system");
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [mode]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function choose(next: ThemeMode) {
    setMode(next);
    applyTheme(next);
    setOpen(false);
  }

  const CurrentIcon = OPTIONS.find((option) => option.mode === mode)?.icon ?? Monitor;

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Theme: ${mode}`}
        title="Choose theme"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-edge/70 bg-surface/55 text-ink transition duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:text-gold"
      >
        <CurrentIcon size={19} />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Theme"
          className="glass-strong absolute right-0 top-full z-[90] mt-3 w-44 overflow-hidden rounded-2xl p-1.5 shadow-xl"
        >
          {OPTIONS.map(({ mode: option, label, icon: Icon }) => {
            const active = mode === option;
            return (
              <button
                key={option}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => choose(option)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition",
                  active
                    ? "bg-gold-pale text-forest-ink"
                    : "text-ink hover:bg-surface-soft hover:text-forest-ink",
                )}
              >
                <Icon size={15} />
                <span className="flex-1">{label}</span>
                {active ? <Check size={14} className="text-gold" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
