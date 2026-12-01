"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

const MAX_LENGTH = 6;

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  masked?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
  ariaLabel?: string;
  className?: string;
};

export function PinInput({
  id,
  value,
  onChange,
  masked = true,
  disabled,
  autoFocus,
  autoComplete = "off",
  ariaLabel = "PIN",
  className,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const digits = value.slice(0, MAX_LENGTH).split("");

  return (
    <div
      className={cn("relative", className)}
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex gap-2" aria-hidden="true">
        {Array.from({ length: MAX_LENGTH }).map((_, index) => {
          const filled = index < digits.length;
          const active =
            focused && index === digits.length && digits.length < MAX_LENGTH;
          return (
            <div
              key={index}
              className={cn(
                "flex h-12 min-w-0 flex-1 items-center justify-center rounded-xl border-2 bg-surface text-lg font-semibold transition sm:h-14",
                filled
                  ? "border-forest-ink/45 text-forest-ink"
                  : "border-edge text-muted",
                active && "border-gold ring-2 ring-gold/25",
              )}
            >
              {filled ? (
                <span className={cn("leading-none", masked ? "text-xl" : "text-lg")}>
                  {masked ? "•" : digits[index]}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      <input
        ref={inputRef}
        id={id}
        type="password"
        value={value}
        onChange={(event) =>
          onChange(event.target.value.replace(/\D/g, "").slice(0, MAX_LENGTH))
        }
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        disabled={disabled}
        autoFocus={autoFocus}
        autoComplete={autoComplete}
        inputMode="numeric"
        maxLength={MAX_LENGTH}
        aria-label={ariaLabel}
        className="absolute inset-0 h-full w-full cursor-text rounded-xl bg-transparent text-transparent caret-transparent opacity-0"
      />
    </div>
  );
}
