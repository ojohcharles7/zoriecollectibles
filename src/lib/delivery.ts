import type { DeliveryMethod, StoreDeliverySettings } from "./types";

/** Home delivery is the only method eligible for the free-delivery threshold. */
export function isHomeDelivery(label: string) {
  return String(label || "").trim().toLowerCase().startsWith("home delivery");
}

export function findDeliveryMethod(
  settings: StoreDeliverySettings,
  label: string,
): DeliveryMethod | null {
  const wanted = String(label || "").trim().toLowerCase();
  return (
    settings.deliveryMethods.find(
      (method) => method.enabled && method.label.toLowerCase() === wanted,
    ) ?? null
  );
}

/**
 * Fee charged for one delivery method. Pickup fees are always charged; the
 * free-delivery threshold only waives home delivery.
 */
export function deliveryFee(
  subtotal: number,
  method: string,
  settings: StoreDeliverySettings,
) {
  if (!settings.deliveryEnabled || subtotal === 0) return 0;
  const chosen = findDeliveryMethod(settings, method);
  if (!chosen) return 0;
  if (isHomeDelivery(chosen.label) && subtotal >= settings.freeDeliveryThreshold) return 0;
  return chosen.fee;
}
