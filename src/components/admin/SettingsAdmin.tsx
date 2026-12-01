"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MapPin, MessageCircle, Phone, Save, Truck } from "lucide-react";
import { toast } from "sonner";
import { naira, phoneDigits } from "@/lib/format";
import type { StoreSettings } from "@/lib/types";

export function SettingsAdmin({ settings }: { settings: StoreSettings }) {
  const router = useRouter();
  const [deliveryEnabled, setDeliveryEnabled] = useState(settings.deliveryEnabled);
  const [homeFee, setHomeFee] = useState(String(settings.homeDeliveryFee));
  const [pickupFee, setPickupFee] = useState(String(settings.pickupFee));
  const [freeThreshold, setFreeThreshold] = useState(String(settings.freeDeliveryThreshold));
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp);
  const [phone, setPhone] = useState(settings.phone);
  const [address, setAddress] = useState(settings.address);
  const [busy, setBusy] = useState(false);

  const whatsappDigits = phoneDigits(whatsapp);
  const home = Number(homeFee) || 0;
  const pickup = Number(pickupFee) || 0;
  const threshold = Number(freeThreshold) || 0;

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deliveryEnabled,
          homeDeliveryFee: Number(homeFee) || 0,
          pickupFee: Number(pickupFee) || 0,
          freeDeliveryThreshold: Number(freeThreshold) || 0,
          whatsapp,
          phone,
          address,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Could not save settings.");
      toast.success("Settings saved");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save settings.");
    } finally {
      setBusy(false);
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
                  Turn charges on or off, then set the fees used at checkout.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={deliveryEnabled}
              onClick={() => setDeliveryEnabled((value) => !value)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                deliveryEnabled
                  ? "border-forest bg-forest text-white"
                  : "border-edge bg-surface-soft text-muted-strong"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${deliveryEnabled ? "bg-gold-light" : "bg-muted"}`}
              />
              {deliveryEnabled ? "Charges enabled" : "Charges disabled"}
            </button>
          </div>

          <div className={`grid gap-4 sm:grid-cols-3 ${deliveryEnabled ? "" : "opacity-60"}`}>
            <div>
              <label htmlFor="settings-home-fee">Home delivery (₦)</label>
              <input
                id="settings-home-fee"
                type="number"
                min={0}
                step={100}
                value={homeFee}
                onChange={(event) => setHomeFee(event.target.value)}
                disabled={!deliveryEnabled}
                inputMode="numeric"
              />
            </div>
            <div>
              <label htmlFor="settings-pickup-fee">Store pickup (₦)</label>
              <input
                id="settings-pickup-fee"
                type="number"
                min={0}
                step={100}
                value={pickupFee}
                onChange={(event) => setPickupFee(event.target.value)}
                disabled={!deliveryEnabled}
                inputMode="numeric"
              />
            </div>
            <div>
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
          </div>

          <div className="mt-4 rounded-lg bg-surface-soft/70 px-3 py-2.5 text-[11px] leading-relaxed text-muted-strong">
            {deliveryEnabled ? (
              <>
                Checkout charges {naira(home)} for home delivery and {naira(pickup)} for pickup.
                Orders from {naira(threshold)} get free delivery.
              </>
            ) : (
              <>Delivery is currently free on every order, regardless of method or order value.</>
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

        <div className="flex justify-end">
          <button className="btn btn-forest btn-sm" disabled={busy}>
            <Save size={14} /> {busy ? "Saving…" : "Save Settings"}
          </button>
        </div>
      </form>
    </>
  );
}
