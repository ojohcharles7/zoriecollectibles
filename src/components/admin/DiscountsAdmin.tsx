"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Discount } from "@/lib/types";

export function DiscountsAdmin({ discounts }: { discounts: Discount[] }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [pct, setPct] = useState("");
  const [active, setActive] = useState(true);
  const [busy, setBusy] = useState(false);

  async function create(event: FormEvent) {
    event.preventDefault();
    const normalizedCode = code.trim().toUpperCase();
    const pctValue = Number(pct);
    if (normalizedCode.length < 2) {
      toast.error("Enter a code with at least 2 characters.");
      return;
    }
    if (!Number.isInteger(pctValue) || pctValue < 1 || pctValue > 100) {
      toast.error("Enter a whole-number percentage from 1 to 100.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/admin/discounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: normalizedCode, pct: pctValue, active }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Could not create code.");
      toast.success("Discount code created");
      setCode("");
      setPct("");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create code.");
    } finally {
      setBusy(false);
    }
  }

  async function toggle(discount: Discount) {
    try {
      const response = await fetch("/api/admin/discounts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: discount.code, active: !discount.active }),
      });
      if (!response.ok) throw new Error("Could not update code.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update code.");
    }
  }

  async function remove(discount: Discount) {
    if (!confirm(`Remove ${discount.code}?`)) return;
    try {
      const response = await fetch("/api/admin/discounts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: discount.code }),
      });
      if (!response.ok) throw new Error("Could not remove code.");
      toast.success("Code removed");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove code.");
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="serif text-2xl">Discount Codes</h2>
      </div>

      <form onSubmit={create} className="bg-surface border border-edge rounded-xl p-5 sm:p-6 grid sm:grid-cols-[1fr_1fr_auto] gap-4 items-end mb-8">
        <div>
          <label>Code</label>
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. SUMMER20" required style={{ textTransform: "uppercase" }} autoComplete="off" />
        </div>
        <div>
          <label>Percentage Off (%)</label>
          <input type="number" min={1} max={100} value={pct} onChange={(e) => setPct(e.target.value)} placeholder="e.g. 20" required />
        </div>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 !mb-0">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="w-4 h-4" />
            <span className="text-sm">Active now</span>
          </label>
          <button className="btn btn-forest btn-sm" disabled={busy}>Create Code</button>
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="admin-table w-full min-w-[420px] responsive">
          <thead>
            <tr>
              <th>Code</th>
              <th>Discount</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {discounts.map((discount) => (
              <tr key={discount.code}>
                <td className="font-semibold">{discount.code}</td>
                <td data-label="Discount">{discount.pct}%</td>
                <td data-label="Status">
                  <button
                    type="button"
                    onClick={() => toggle(discount)}
                    className={`text-xs px-2 py-1 rounded-full ${discount.active ? "bg-forest text-white" : "bg-surface-soft text-muted-strong"}`}
                  >
                    {discount.active ? "Active" : "Inactive"}
                  </button>
                </td>
                <td data-label="">
                  <button type="button" onClick={() => remove(discount)} className="text-red-500 underline text-xs">
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            {discounts.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center text-muted-strong py-8">No codes yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
