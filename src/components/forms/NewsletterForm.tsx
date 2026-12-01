"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function NewsletterForm({
  variant = "footer",
}: {
  variant?: "footer" | "page" | "compact";
}) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Could not subscribe.");
      toast.success(
        `You're on the waitlist (${data.count}/${data.target}). We'll email you when it's live!`,
      );
      setEmail("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not subscribe.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className={cn(
        variant === "footer" &&
          "mt-4 flex items-center gap-2 rounded-full border border-cream/20 bg-cream/[0.06] p-1.5 pl-4 transition focus-within:border-gold/60",
        variant === "compact" &&
          "mt-0 flex items-center gap-1.5 rounded-full border border-cream/20 bg-cream/[0.05] p-1 pl-3 transition focus-within:border-gold/60",
        variant === "page" && "mt-1 flex items-stretch gap-2",
      )}
    >
      <input
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder={variant === "compact" ? "Email address" : "Your email address"}
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className={cn(
          variant === "footer" &&
            "!min-w-0 flex-1 !border-0 !bg-transparent !p-0 !text-sm !text-cream placeholder:!text-cream/40 focus:!outline-none focus:!ring-0",
          variant === "compact" &&
            "!min-w-0 flex-1 !border-0 !bg-transparent !p-0 !text-xs !text-cream placeholder:!text-cream/40 focus:!outline-none focus:!ring-0",
          variant === "page" &&
            "!rounded-full !border-cream/25 !bg-cream/5 !text-sm !text-cream placeholder:!text-cream/40",
        )}
      />
      <button
        className={cn(
          "btn btn-gold !shrink-0",
          variant === "footer" && "btn-xs !px-4",
          variant === "compact" && "btn-xs !px-3 !text-[10px]",
          variant === "page" && "btn-sm",
        )}
        disabled={busy}
        type="submit"
        aria-label="Join newsletter"
      >
        {busy ? "…" : variant === "footer" ? "Subscribe" : "Join"}
      </button>
    </form>
  );
}
