import { Gift, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { naira, usd } from "@/lib/format";

export function ServiceRibbon({
  deliveryEnabled = true,
  freeDeliveryThreshold = 50_000,
  usdRate = 0,
}: {
  deliveryEnabled?: boolean;
  freeDeliveryThreshold?: number;
  usdRate?: number;
}) {
  const thresholdUsd = usd(freeDeliveryThreshold, usdRate);
  const items = [
    { icon: Truck, label: deliveryEnabled ? `Free Lagos delivery over ${naira(freeDeliveryThreshold)}${thresholdUsd ? ` (≈ ${thresholdUsd})` : ""}` : "Free delivery on every order" },
    { icon: Sparkles, label: "Handcrafted in small batches" },
    { icon: Gift, label: "Gift-ready packaging" },
    { icon: ShieldCheck, label: "Secure payment & order tracking" },
  ];

  return (
    <div className="relative overflow-hidden border-y border-gold/20 bg-gold-pale/55">
      <div className="marquee-track py-3">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 items-center gap-8 pr-8 text-[10px] font-semibold uppercase tracking-[0.22em] text-forest-ink/80 sm:text-[11px]"
          >
            {items.map(({ icon: Icon, label }) => (
              <span key={label} className="flex items-center gap-2.5">
                <Icon size={13} className="text-gold" />
                {label}
                <span className="bead !h-1 !w-1 !shadow-none" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
