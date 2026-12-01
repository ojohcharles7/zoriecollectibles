"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { NEWSLETTER_TARGET } from "@/lib/constants";

export function NewsletterAdmin({ subscribers }: { subscribers: string[] }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const count = subscribers.length;
  const unlocked = count >= NEWSLETTER_TARGET;
  const pct = Math.min(100, Math.round((count / NEWSLETTER_TARGET) * 100));

  async function send(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, body }),
      });
      const data = await response.json();
      if (data?.ok) {
        setMessage(`Newsletter queued for ${data.count} subscribers.`);
        setSubject("");
        setBody("");
        toast.success("Newsletter queued");
      } else if (data?.error === "waitlist") {
        setMessage(`Still locked — ${data.count}/${data.target} subscribers.`);
      } else {
        setMessage(data?.error || "Could not send. Please try again.");
      }
    } catch {
      setMessage("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h2 className="serif text-2xl mb-6">Newsletter</h2>

      <div className="stat-card p-6 mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm text-muted">Waitlist progress</div>
          <b>{count} / {NEWSLETTER_TARGET}</b>
        </div>
        <div className="h-2 bg-surface-soft rounded-full overflow-hidden mb-3">
          <div className="h-full bg-gold rounded-full" style={{ width: `${pct}%` }} />
        </div>
        {unlocked ? (
          <p className="text-sm text-forest-ink">The waitlist is full — newsletter sending is unlocked.</p>
        ) : (
          <p className="text-sm text-muted-strong">
            The newsletter stays locked until the waitlist reaches <b>{NEWSLETTER_TARGET}</b>{" "}
            subscribers. {count === 0 ? "Share the footer signup form to start collecting emails." : `Keep collecting — ${NEWSLETTER_TARGET - count} more to go.`}
          </p>
        )}
      </div>

      <form onSubmit={send} className="stat-card p-6 mb-6">
        <label htmlFor="nl-subject">Subject</label>
        <input id="nl-subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="New arrivals at Zorie Collectibles" className="mb-4" autoComplete="off" />
        <label htmlFor="nl-body">Message</label>
        <textarea id="nl-body" rows={6} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Hi there," className="mb-4" />
        <button className="btn btn-forest" disabled={!unlocked || busy}>
          {busy ? "Queuing…" : `Send newsletter to ${count} subscribers`}
        </button>
        {message ? <div className="text-sm mt-3 text-muted-strong">{message}</div> : null}
      </form>

      <h3 className="serif text-xl mb-3">Subscribers ({count})</h3>
      <div className="text-sm text-muted-strong space-y-1">
        {subscribers.length ? (
          subscribers.map((email) => <div key={email}>{email}</div>)
        ) : (
          <div>None yet.</div>
        )}
      </div>
    </>
  );
}
