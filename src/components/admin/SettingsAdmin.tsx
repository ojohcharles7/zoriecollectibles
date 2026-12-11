"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, DollarSign, Lock, MapPin, MessageCircle, Phone, Plus, RotateCcw, Save, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import { naira, phoneDigits, usd } from "@/lib/format";
import type { DeliveryMethod, StoreSettings } from "@/lib/types";

type MethodDraft = { label: string; fee: string; enabled: boolean };
type ResetTarget = "orders" | "discounts" | "subscribers" | "products" | "settings" | "all";

const RESET_OPTIONS: { value: ResetTarget; label: string; description: string }[] = [
  { value: "orders", label: "Orders", description: "Clear all order history and reset sales reports." },
  { value: "discounts", label: "Discount Codes", description: "Remove all promo and discount codes." },
  { value: "subscribers", label: "Newsletter Subscribers", description: "Clear all newsletter subscriber emails." },
  { value: "products", label: "Products", description: "Remove all products from the store catalog." },
  { value: "settings", label: "Store Settings", description: "Reset delivery and contact details to defaults." },
  { value: "all", label: "All Store Data", description: "Clear orders, discounts, subscribers, products and reset settings." },
];

function toDrafts(methods: DeliveryMethod[]): MethodDraft[] {
  return methods.map((method) => ({
    label: method.label,
    fee: String(method.fee),
    enabled: method.enabled,
  }));
}

function fromDrafts(methods: MethodDraft[]): DeliveryMethod[] {
  return methods.map((method) => ({
    label: method.label.trim(),
    fee: Number(method.fee) || 0,
    enabled: method.enabled,
  }));
}

function validateMethods(methods: DeliveryMethod[]): string | null {
  if (!methods.length) return "Add at least one delivery method.";
  if (methods.some((method) => method.label.length < 2)) {
    return "Give every delivery method a name.";
  }
  const names = methods.map((method) => method.label.toLowerCase());
  if (new Set(names).size !== names.length) {
    return "Delivery method names must be unique.";
  }
  if (!methods.some((method) => method.enabled)) {
    return "Turn on at least one delivery method.";
  }
  return null;
}

export function SettingsAdmin({ settings }: { settings: StoreSettings }) {
  const router = useRouter();
  const [deliveryEnabled, setDeliveryEnabled] = useState(settings.deliveryEnabled);
  const [methods, setMethods] = useState<MethodDraft[]>(() => toDrafts(settings.deliveryMethods));
  const [freeThreshold, setFreeThreshold] = useState(String(settings.freeDeliveryThreshold));
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp);
  const [phone, setPhone] = useState(settings.phone);
  const [address, setAddress] = useState(settings.address);
  const [usdRate, setUsdRate] = useState(String(settings.usdRate));
  const [busy, setBusy] = useState(false);
  const [savingDelivery, setSavingDelivery] = useState(false);
  const [resetTarget, setResetTarget] = useState<ResetTarget>("orders");
  const [resetPassword, setResetPassword] = useState("");
  const [resetBusy, setResetBusy] = useState(false);

  const whatsappDigits = phoneDigits(whatsapp);
  const threshold = Number(freeThreshold) || 0;
  const previewUsd = usd(12_500, Number(usdRate));
  const deliveryMethods = fromDrafts(methods);
  const enabledMethods = deliveryMethods.filter((method) => method.enabled);
  const dirty =
    deliveryEnabled !== settings.deliveryEnabled ||
    JSON.stringify(deliveryMethods) !== JSON.stringify(settings.deliveryMethods) ||
    Number(freeThreshold) !== settings.freeDeliveryThreshold ||
    Number(usdRate) !== settings.usdRate ||
    phoneDigits(whatsapp) !== settings.whatsapp ||
    phone !== settings.phone ||
    address !== settings.address;

  function applySettings(next: StoreSettings) {
    setDeliveryEnabled(next.deliveryEnabled);
    setMethods(toDrafts(next.deliveryMethods));
    setFreeThreshold(String(next.freeDeliveryThreshold));
    setWhatsapp(next.whatsapp);
    setPhone(next.phone);
    setAddress(next.address);
    setUsdRate(String(next.usdRate));
  }

  function updateMethod(index: number, patch: Partial<MethodDraft>) {
    setMethods((current) =>
      current.map((method, position) =>
        position === index ? { ...method, ...patch } : method,
      ),
    );
  }

  function addMethod() {
    setMethods((current) => [...current, { label: "", fee: "0", enabled: true }]);
  }

  function removeMethod(index: number) {
    setMethods((current) => current.filter((_, position) => position !== index));
  }

  async function sendSettings(enabled: boolean) {
    const invalid = validateMethods(fromDrafts(methods));
    if (invalid) throw new Error(invalid);

    const rate = Number(usdRate);
    if (!Number.isFinite(rate) || rate <= 0) {
      throw new Error("Enter a valid Naira-per-dollar rate (greater than 0).");
    }

    const response = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deliveryEnabled: enabled,
        deliveryMethods: fromDrafts(methods),
        freeDeliveryThreshold: Number(freeThreshold) || 0,
        whatsapp,
        phone,
        address,
        usdRate: rate,
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error || "Could not save settings.");
    return data as { settings?: StoreSettings };
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const data = await sendSettings(deliveryEnabled);
      if (data.settings) applySettings(data.settings);
      toast.success("Settings saved");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save settings.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleDelivery() {
    const next = !deliveryEnabled;
    setDeliveryEnabled(next);
    setSavingDelivery(true);
    try {
      const data = await sendSettings(next);
      if (data.settings) applySettings(data.settings);
      toast.success(next ? "Delivery charges enabled" : "Delivery charges disabled");
      router.refresh();
    } catch (error) {
      setDeliveryEnabled(!next);
      toast.error(error instanceof Error ? error.message : "Could not update delivery charges.");
    } finally {
      setSavingDelivery(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5 sm:mb-6">
        <div>
          <h2 className="serif text-2xl sm:text-3xl leading-none">Settings</h2>
          <div className="text-xs text-muted mt-1.5">
            Delivery charges and the contact details shown across the store.
          </div>
        </div>
      </div>

      <form onSubmit={save} className="space-y-5 sm:space-y-6">
        <section className="stat-card p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
            <div className="flex items-start gap-3">
              <span className="stat-icon shrink-0" style={{ background: "#fdf0e0", color: "#e09a4e" }}>
                <Truck size={20} />
              </span>
              <div>
                <h3 className="text-base font-medium text-forest-ink">Delivery Charges</h3>
                <p className="mt-1 text-xs text-muted-strong">
                  Turn charges on or off, then manage the fees used at checkout. The switch saves
                  immediately.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={deliveryEnabled}
              aria-busy={savingDelivery}
              disabled={savingDelivery}
              onClick={toggleDelivery}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition disabled:opacity-60 ${
                deliveryEnabled
                  ? "border-forest bg-forest text-white"
                  : "border-edge bg-surface-soft text-muted-strong"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${deliveryEnabled ? "bg-gold-light" : "bg-muted"}`}
              />
              {savingDelivery
                ? "Saving…"
                : deliveryEnabled
                  ? "Charges enabled"
                  : "Charges disabled"}
            </button>
          </div>

          <div className="max-w-xs">
            <label htmlFor="settings-free-threshold">Free delivery from (₦)</label>
            <input
              id="settings-free-threshold"
              type="number"
              min={0}
              step={1000}
              value={freeThreshold}
              onChange={(event) => setFreeThreshold(event.target.value)}
              disabled={!deliveryEnabled}
              inputMode="numeric"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h4 className="text-sm font-medium text-forest-ink">Delivery Methods</h4>
              <p className="mt-0.5 text-[11px] text-muted-strong">
                Shown in the checkout dropdown with their fee. Names must be unique.
              </p>
            </div>
            <button type="button" onClick={addMethod} className="btn btn-outline btn-xs">
              <Plus size={13} /> Add method
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {methods.map((entry, index) => (
              <div
                key={index}
                className="grid gap-2 rounded-xl border border-edge-soft bg-surface-soft/40 p-2.5 sm:grid-cols-[auto_minmax(0,1fr)_8rem_auto] sm:items-center"
              >
                <button
                  type="button"
                  role="switch"
                  aria-checked={entry.enabled}
                  aria-label={`${entry.enabled ? "Disable" : "Enable"} ${
                    entry.label || "delivery method"
                  }`}
                  onClick={() => updateMethod(index, { enabled: !entry.enabled })}
                  className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-2 text-[10px] font-medium uppercase tracking-[0.08em] transition ${
                    entry.enabled
                      ? "border-forest/30 bg-forest/5 text-forest-ink"
                      : "border-edge bg-surface text-muted"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${entry.enabled ? "bg-forest" : "bg-muted"}`}
                  />
                  {entry.enabled ? "On" : "Off"}
                </button>
                <div>
                  <label className="sr-only" htmlFor={`settings-method-label-${index}`}>
                    Delivery method name
                  </label>
                  <input
                    id={`settings-method-label-${index}`}
                    value={entry.label}
                    onChange={(event) => updateMethod(index, { label: event.target.value })}
                    placeholder="Pickup — City"
                    maxLength={60}
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="sr-only" htmlFor={`settings-method-fee-${index}`}>
                    {entry.label || "Delivery method"} fee (₦)
                  </label>
                  <input
                    id={`settings-method-fee-${index}`}
                    type="number"
                    min={0}
                    step={100}
                    value={entry.fee}
                    onChange={(event) => updateMethod(index, { fee: event.target.value })}
                    placeholder="Fee (₦)"
                    inputMode="numeric"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeMethod(index)}
                  disabled={methods.length <= 1}
                  aria-label={`Remove ${entry.label || "delivery method"}`}
                  className="inline-flex h-9 w-9 items-center justify-center justify-self-end rounded-lg border border-edge text-muted-strong transition hover:border-red-300 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-lg bg-surface-soft/70 px-3 py-2.5 text-[11px] leading-relaxed text-muted-strong">
            {deliveryEnabled ? (
              <>
                Checkout charges{" "}
                {enabledMethods.length ? (
                  enabledMethods
                    .map((method) => `${method.label} ${method.fee > 0 ? naira(method.fee) : "free"}`)
                    .join(" · ")
                ) : (
                  "no delivery methods"
                )}
                . Orders from {naira(threshold)} get free home delivery; pickup fees are always
                charged.
              </>
            ) : (
              <>Delivery is currently free on every order, regardless of method or order value.</>
            )}
          </div>
        </section>

        <section className="stat-card p-4 sm:p-6">
          <div className="flex items-start gap-3 mb-5">
            <span className="stat-icon shrink-0" style={{ background: "#e7f6ec", color: "#2f8a4f" }}>
              <DollarSign size={20} />
            </span>
            <div>
              <h3 className="text-base font-medium text-forest-ink">Currency Display</h3>
              <p className="mt-1 text-xs text-muted-strong">
                Show an approximate US-dollar value beside Naira prices for international
                visitors. Orders are still charged in Naira.
              </p>
            </div>
          </div>

          <div className="max-w-xs">
            <label htmlFor="settings-usd-rate">Naira per US dollar (₦ per $1)</label>
            <input
              id="settings-usd-rate"
              type="number"
              min={1}
              step="0.01"
              value={usdRate}
              onChange={(event) => setUsdRate(event.target.value)}
              inputMode="decimal"
              placeholder="1600"
              required
            />
            <p className="mt-1.5 text-[11px] text-muted">
              Example: enter 1600 if $1 ≈ ₦1,600.
            </p>
          </div>

          <div className="mt-4 rounded-lg bg-surface-soft/70 px-3 py-2.5 text-[11px] leading-relaxed text-muted-strong">
            {previewUsd ? (
              <>
                International shoppers will see the dollar value next to every Naira price. For
                example, {naira(12_500)} ≈ {previewUsd}.
              </>
            ) : (
              <>Enter a rate above 0 to enable dollar pricing across the storefront.</>
            )}
          </div>
        </section>

        <section className="stat-card p-4 sm:p-6">
          <div className="flex items-start gap-3 mb-5">
            <span className="stat-icon shrink-0" style={{ background: "#ece9fb", color: "#7a6cf0" }}>
              <MessageCircle size={20} />
            </span>
            <div>
              <h3 className="text-base font-medium text-forest-ink">Contact Details</h3>
              <p className="mt-1 text-xs text-muted-strong">
                Used in the footer, contact page, invoices and WhatsApp buttons.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="settings-whatsapp">WhatsApp number</label>
              <input
                id="settings-whatsapp"
                value={whatsapp}
                onChange={(event) => setWhatsapp(event.target.value)}
                placeholder="2348169577178"
                inputMode="tel"
                autoComplete="off"
                required
              />
              <p className="mt-1.5 text-[11px] text-muted">
                Include the country code (e.g. 234 for Nigeria).
                {whatsappDigits ? ` Opens as wa.me/${whatsappDigits}` : ""}
              </p>
            </div>
            <div>
              <label htmlFor="settings-phone">
                <span className="inline-flex items-center gap-1.5">
                  <Phone size={12} /> Phone number
                </span>
              </label>
              <input
                id="settings-phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+234 816 957 7178"
                inputMode="tel"
                autoComplete="off"
                required
              />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="settings-address">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={12} /> Store address
              </span>
            </label>
            <textarea
              id="settings-address"
              rows={2}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Lagos, Nigeria"
              required
            />
          </div>
        </section>

        <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-edge bg-surface/95 px-4 py-3 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.45)] backdrop-blur">
          <span className={`text-xs ${dirty ? "text-amber-700" : "text-muted-strong"}`}>
            {dirty ? "You have unsaved changes." : "All changes are saved."}
            <span className="hidden sm:inline"> The delivery switch saves immediately.</span>
          </span>
          <button className="btn btn-forest btn-sm" disabled={busy || !dirty}>
            <Save size={14} /> {busy ? "Saving…" : "Save Settings"}
          </button>
        </div>
      </form>

      <section className="stat-card mt-8 border-red-300/80 p-4 sm:p-6">
        <div className="flex items-start gap-3 mb-5">
          <span className="stat-icon shrink-0 bg-red-100 text-red-600">
            <AlertTriangle size={20} />
          </span>
          <div>
            <h3 className="text-base font-medium text-forest-ink">Reset Store Data</h3>
            <p className="mt-1 text-xs text-muted-strong">
              Clear a specific section of store data or start fresh. Your admin password is required
              to confirm.
            </p>
          </div>
        </div>

        <form
          onSubmit={async (event) => {
            event.preventDefault();
            const chosen = RESET_OPTIONS.find((option) => option.value === resetTarget);
            if (!resetPassword.trim()) {
              toast.error("Enter your admin password.");
              return;
            }
            if (
              !confirm(
                `Reset ${chosen?.label || resetTarget}? ${chosen?.description || ""} This cannot be undone.`,
              )
            ) {
              return;
            }
            setResetBusy(true);
            try {
              const response = await fetch("/api/admin/reset", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ target: resetTarget, password: resetPassword }),
              });
              const data = await response.json();
              if (!response.ok) throw new Error(data?.error || "Could not reset store data.");
              if (data.settings) applySettings(data.settings as StoreSettings);
              setResetPassword("");
              toast.success(data.message || "Store data reset.");
              router.refresh();
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "Could not reset store data.");
            } finally {
              setResetBusy(false);
            }
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reset-target">Data to reset</label>
              <select
                id="reset-target"
                value={resetTarget}
                onChange={(event) => setResetTarget(event.target.value as ResetTarget)}
                disabled={resetBusy}
              >
                {RESET_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-muted-strong">
                {RESET_OPTIONS.find((option) => option.value === resetTarget)?.description}
              </p>
            </div>

            <div>
              <label htmlFor="reset-password">
                <span className="inline-flex items-center gap-1.5">
                  <Lock size={12} /> Admin password
                </span>
              </label>
              <input
                id="reset-password"
                type="password"
                value={resetPassword}
                onChange={(event) => setResetPassword(event.target.value)}
                placeholder="Enter admin password to confirm"
                autoComplete="current-password"
                disabled={resetBusy}
                required
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50/70 px-3.5 py-2.5 text-[11px] text-red-700">
            <span>This permanently clears the selected data from your store database.</span>
            <button
              type="submit"
              disabled={resetBusy || !resetPassword.trim()}
              className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={13} />
              {resetBusy ? "Resetting…" : "Reset Selected Data"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
