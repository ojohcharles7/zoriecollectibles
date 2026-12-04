"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function AdminLoginForm({ forbidden }: { forbidden?: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState(forbidden ? "That account does not have admin access." : "");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.body.classList.add("admin-mode");
    return () => document.body.classList.remove("admin-mode");
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data?.error || "Incorrect password.");
        return;
      }
      toast.success("Welcome back");
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Sign-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-6 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-edge bg-surface p-7 shadow-sm">
        <div className="mb-6 text-center">
          <Link
            href="/"
            aria-label="Back to storefront"
            title="Back to storefront"
            className="mx-auto mb-3 grid h-14 w-14 place-items-center overflow-hidden rounded-full bg-cream ring-1 ring-gold/40 transition hover:scale-105 hover:ring-gold"
          >
            <Image
              src="/logo.png"
              alt="Zorie Collectibles"
              width={277}
              height={197}
              className="h-auto w-full p-1.5"
            />
          </Link>
          <div className="serif text-2xl">Admin Sign In</div>
          <p className="mt-1 text-[11px] text-muted">Enter your password to open the dashboard.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoFocus
              name="admin-password"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              data-1p-ignore
              data-lpignore="true"
              placeholder="Enter admin password"
            />
          </div>
          {error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </div>
          ) : null}
          <button className="btn btn-forest btn-sm w-full" disabled={busy}>
            {busy ? "Signing in…" : "Enter Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
