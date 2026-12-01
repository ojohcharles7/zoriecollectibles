"use client";

import { useState } from "react";
import { toast } from "sonner";
import { naira, phoneDigits } from "@/lib/format";
import { STORE } from "@/lib/config";

type Props = { id: string; name: string; phone: string; total: number; whatsapp?: string };

export function InvoiceActions({ id, name, phone, total, whatsapp }: Props) {
  const [busy, setBusy] = useState(false);
  const digits = phoneDigits(phone) || whatsapp || STORE.whatsapp;
  const waHref = `https://wa.me/${digits}?text=${encodeURIComponent(
    `Hello ${name || "there"}! Thank you for your order ${id} (${naira(total)}). — Zorie Collectibles`,
  )}`;

  async function renderCanvas() {
    const element = document.getElementById("admin-invoice-print");
    if (!element) return null;
    const html2canvas = (await import("html2canvas")).default;
    return html2canvas(element, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
  }

  async function download() {
    setBusy(true);
    try {
      const canvas = await renderCanvas();
      if (!canvas) throw new Error("Invoice not found");
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `Zorie-Invoice-${id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not generate image.");
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    if (!navigator.share || !navigator.canShare) {
      toast.message("Sharing is not supported here — use Download PNG.");
      return;
    }
    setBusy(true);
    try {
      const canvas = await renderCanvas();
      if (!canvas) throw new Error("Invoice not found");
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Could not create image");
      const file = new File([blob], `Zorie-Invoice-${id}.png`, { type: "image/png" });
      if (!navigator.canShare({ files: [file] })) {
        toast.message("Sharing files is not supported — use Download PNG.");
        return;
      }
      await navigator.share({ files: [file], title: `Invoice ${id}`, text: "Zorie Collectibles invoice" });
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-3 mt-6 no-print">
      <button type="button" onClick={download} disabled={busy} className="btn btn-forest btn-sm">
        {busy ? "Working…" : "Download PNG"}
      </button>
      <button type="button" onClick={share} disabled={busy} className="btn btn-gold btn-sm">
        Share
      </button>
      <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
        Send via WhatsApp
      </a>
      <button type="button" onClick={() => window.print()} className="btn btn-outline btn-sm">
        Print
      </button>
    </div>
  );
}
