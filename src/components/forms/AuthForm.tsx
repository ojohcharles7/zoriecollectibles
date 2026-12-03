"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/Container";
import {
  SECURITY_QUESTIONS,
  isValidPhone,
  isValidPin,
  normalizePhone,
} from "@/lib/customer-auth";

type Mode = "in" | "up" | "forgot";

export function AuthForm({ nextPath = "/account" }: { nextPath?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("in");
  const [forgotStep, setForgotStep] = useState<"phone" | "answer" | "reset">("phone");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [questionLabel, setQuestionLabel] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const lastLookup = useRef("");

  useEffect(() => {
    const clearAutofilledEmail = () => {
      const phoneInput = document.getElementById("auth-phone") as HTMLInputElement | null;
      if (phoneInput?.value.includes("@")) {
        phoneInput.value = "";
        setPhone("");
      }
      const nameInput = document.getElementById("su-name") as HTMLInputElement | null;
      if (nameInput?.value.includes("@")) {
        nameInput.value = "";
        setName("");
      }
    };
    const timer = window.setTimeout(clearAutofilledEmail, 250);
    return () => window.clearTimeout(timer);
  }, []);

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setForgotStep("phone");
    setQuestionLabel("");
    setNewPin("");
    setConfirmPin("");
    lastLookup.current = "";
  }

  async function lookupQuestion() {
    const cleanPhone = normalizePhone(phone);
    if (mode !== "forgot" || forgotStep !== "phone" || !isValidPhone(cleanPhone)) return;
    if (lastLookup.current === cleanPhone) return;
    lastLookup.current = cleanPhone;

    try {
      const response = await fetch("/api/auth/forgot/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanPhone }),
      });
      const data = (await response.json().catch(() => ({}))) as { label?: string };
      if (response.ok && data.label) {
        setQuestionLabel(data.label);
      } else {
        setQuestionLabel("");
        lastLookup.current = "";
      }
    } catch {
      setQuestionLabel("");
      lastLookup.current = "";
    }
  }

  async function submitAuth(event: FormEvent) {
    event.preventDefault();
    setError("");

    const cleanPhone = normalizePhone(phone);
    if (!isValidPhone(cleanPhone)) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (!isValidPin(pin)) {
      setError("Your PIN must be 4 or 6 digits.");
      return;
    }
    if (mode === "up") {
      if (name.trim().length < 2) {
        setError("Please enter your full name.");
        return;
      }
      if (!question) {
        setError("Please choose a security question.");
        return;
      }
      if (answer.trim().length < 2) {
        setError("Please enter your security answer.");
        return;
      }
    }

    setBusy(true);
    try {
      const response = await fetch(`/api/auth/${mode === "in" ? "login" : "register"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "in"
            ? { phone: cleanPhone, pin }
            : {
                name: name.trim(),
                phone: cleanPhone,
                pin,
                question,
                answer: answer.trim(),
              },
        ),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      toast.success(mode === "in" ? "Signed in" : "Account created");
      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Network problem — please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submitForgotStart(event: FormEvent) {
    event.preventDefault();
    setError("");

    const cleanPhone = normalizePhone(phone);
    if (!isValidPhone(cleanPhone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/auth/forgot/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanPhone }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        label?: string;
      };

      if (!response.ok) {
        setError(data.error || "Could not find that account.");
        return;
      }

      setPhone(cleanPhone);
      setQuestionLabel(data.label || "Your security question");
      setAnswer("");
      setForgotStep("answer");
    } catch {
      setError("Network problem — please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submitForgotAnswer(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (answer.trim().length < 2) {
      setError("Please enter your security answer.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/auth/forgot/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: normalizePhone(phone), answer: answer.trim() }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setError(data.error || "That answer does not match our records.");
        return;
      }

      setNewPin("");
      setConfirmPin("");
      setForgotStep("reset");
    } catch {
      setError("Network problem — please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submitForgotReset(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (answer.trim().length < 2) {
      setError("Please enter your security answer.");
      return;
    }
    if (!isValidPin(newPin)) {
      setError("Your new PIN must be 4 or 6 digits.");
      return;
    }
    if (newPin !== confirmPin) {
      setError("Your new PINs do not match.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/auth/forgot/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: normalizePhone(phone),
          answer: answer.trim(),
          pin: newPin,
          confirmPin,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setError(data.error || "Could not reset your PIN. Please try again.");
        return;
      }

      toast.success("PIN reset. Sign in with your new PIN.");
      setPin(newPin);
      setNewPin("");
      setConfirmPin("");
      setAnswer("");
      setQuestionLabel("");
      setForgotStep("phone");
      setMode("in");
    } catch {
      setError("Network problem — please try again.");
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent) {
    if (mode === "forgot") {
      if (forgotStep === "phone") void submitForgotStart(event);
      else if (forgotStep === "answer") void submitForgotAnswer(event);
      else void submitForgotReset(event);
      return;
    }
    void submitAuth(event);
  }

  return (
    <Container className="max-w-md py-14 sm:py-16">
      <div className="glass relative overflow-hidden rounded-[28px] p-6 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-gold/20 blur-3xl"
        />
        <div className="relative">
        <div className="mb-7 text-center">
          <div className="eyebrow mb-2">
            {mode === "forgot" ? "Account Recovery" : "Welcome Back"}
          </div>
          <h1 className="serif text-3xl">
            {mode === "forgot" ? "Reset Your PIN" : "My Account"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {mode === "forgot"
              ? forgotStep === "phone"
                ? "Enter your phone number to find your account."
                : forgotStep === "answer"
                  ? "Answer your security question to continue."
                  : "Answer verified. Choose your new PIN."
              : "Sign in with your phone number and PIN, or create an account for faster checkout."}
          </p>
        </div>

        {mode !== "forgot" ? (
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-full border border-edge-soft bg-surface-soft/70 p-1">
            {(["in", "up"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => switchMode(tab)}
                className={cn(
                  "rounded-full py-2.5 text-[11px] uppercase tracking-[0.1em] transition",
                  mode === tab
                    ? "bg-gradient-to-r from-[#4a2410] to-[#361608] text-cream shadow-sm"
                    : "text-muted-strong hover:text-forest-ink",
                )}
              >
                {tab === "in" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>
        ) : null}

        <form onSubmit={onSubmit} autoComplete="off" className="space-y-4">
          <div aria-hidden="true" className="h-0 w-0 overflow-hidden opacity-0">
            <input type="text" name="fakeusernameremembered" autoComplete="username" tabIndex={-1} />
            <input type="password" name="fakepasswordremembered" autoComplete="current-password" tabIndex={-1} />
          </div>
          {mode === "up" ? (
            <div>
              <label htmlFor="su-name">Full Name</label>
              <input
                id="su-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
                maxLength={120}
              />
            </div>
          ) : null}

          {mode === "forgot" && forgotStep !== "phone" ? (
            <div className="rounded-lg border border-edge-soft bg-surface-soft/60 px-3 py-2.5">
              <div className="text-[10px] uppercase tracking-[0.12em] text-muted">
                Phone number
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-3">
                <span className="text-sm text-forest-ink">{phone}</span>
                <button
                  type="button"
                  onClick={() => {
                    setForgotStep("phone");
                    setQuestionLabel("");
                    setAnswer("");
                    setNewPin("");
                    setConfirmPin("");
                    setError("");
                  }}
                  className="text-[11px] text-gold underline underline-offset-2"
                >
                  Change
                </button>
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="auth-phone">Phone Number</label>
              <input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setQuestionLabel("");
                  lastLookup.current = "";
                }}
                onBlur={() => void lookupQuestion()}
                onFocus={(e) => {
                  if (e.currentTarget.value.includes("@")) setPhone("");
                }}
                required
                autoComplete="off"
                inputMode="tel"
                placeholder="0801 234 5678"
              />
              {mode === "forgot" && forgotStep === "phone" ? (
                <div className="mt-3 rounded-lg border border-edge-soft bg-surface-soft/60 px-3 py-2.5">
                  <div className="text-[10px] uppercase tracking-[0.12em] text-muted">
                    Security Question
                  </div>
                  <div className="mt-0.5 text-sm text-forest-ink">
                    {questionLabel || "Enter your phone number above to load your security question."}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {mode === "forgot" && forgotStep === "answer" ? (
            <div>
              <label htmlFor="forgot-answer">{questionLabel}</label>
              <input
                id="forgot-answer"
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                required
                autoComplete="off"
                spellCheck={false}
                autoFocus
              />
              <p className="mt-1.5 text-[11px] text-muted">
                Answer correctly to unlock the new PIN fields.
              </p>
            </div>
          ) : mode === "forgot" && forgotStep === "reset" ? (
            <>
              <div className="rounded-lg border border-edge-soft bg-surface-soft/60 px-3 py-2 text-[11px] text-forest-ink">
                Security answer verified. Choose your new PIN below.
              </div>
              <div>
                <label htmlFor="forgot-pin">New PIN</label>
                <input
                  id="forgot-pin"
                  type="password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
                  required
                  inputMode="numeric"
                  pattern="[0-9]{4}|[0-9]{6}"
                  minLength={4}
                  maxLength={6}
                  autoComplete="new-password"
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="forgot-confirm">Confirm New PIN</label>
                <input
                  id="forgot-confirm"
                  type="password"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
                  required
                  inputMode="numeric"
                  pattern="[0-9]{4}|[0-9]{6}"
                  minLength={4}
                  maxLength={6}
                  autoComplete="new-password"
                />
                <p className="mt-1.5 text-[11px] text-muted">Use 4 or 6 digits.</p>
              </div>
            </>
          ) : mode !== "forgot" ? (
            <>
              <div>
                <label htmlFor="auth-pin">{mode === "up" ? "Create PIN" : "PIN"}</label>
                <input
                  id="auth-pin"
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  required
                  inputMode="numeric"
                  pattern="[0-9]{4}|[0-9]{6}"
                  minLength={4}
                  maxLength={6}
                  autoComplete={mode === "in" ? "current-password" : "new-password"}
                />
                {mode === "in" ? (
                  <div className="mt-1.5 text-right">
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-[11px] text-gold underline underline-offset-2"
                    >
                      Forgot PIN?
                    </button>
                  </div>
                ) : (
                  <p className="mt-1.5 text-[11px] text-muted">
                    Choose a 4 or 6 digit PIN. You will use your phone number and PIN to sign in.
                  </p>
                )}
              </div>

              {mode === "up" ? (
                <>
                  <div>
                    <label htmlFor="su-question">Security Question</label>
                    <select
                      id="su-question"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      required
                    >
                      <option value="" disabled>
                        Select a security question
                      </option>
                      {SECURITY_QUESTIONS.map((item) => (
                        <option key={item.key} value={item.key}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="su-answer">Security Answer</label>
                    <input
                      id="su-answer"
                      type="text"
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      required
                      autoComplete="off"
                      spellCheck={false}
                      maxLength={120}
                    />
                    <p className="mt-1.5 text-[11px] text-muted">
                      You will use this answer to reset your PIN if you forget it.
                    </p>
                  </div>
                </>
              ) : null}
            </>
          ) : null}

          {error ? (
            <div className="rounded-2xl border border-red-300/40 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-300">
              {error}
            </div>
          ) : null}

          <button className="btn btn-gold w-full" disabled={busy}>
            {busy
              ? "Please wait…"
              : mode === "forgot"
                ? forgotStep === "phone"
                  ? "Continue"
                  : forgotStep === "answer"
                    ? "Verify Answer"
                    : "Reset PIN"
                : mode === "in"
                  ? "Sign In"
                  : "Create Account"}
          </button>

          {mode === "forgot" ? (
            <button
              type="button"
              onClick={() => switchMode("in")}
              className="w-full text-xs text-muted-strong underline underline-offset-2 transition hover:text-gold"
            >
              Back to sign in
            </button>
          ) : null}
        </form>
        </div>
      </div>
    </Container>
  );
}
