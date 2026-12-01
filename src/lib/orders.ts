import { getDiscounts, getProducts } from "./catalog";
import { getStoreSettings } from "./settings";
import type { CheckoutInput, DeliveryMethod, OrderItem, StoreDeliverySettings } from "./types";

export class OrderValidationError extends Error {
  status = 400;
  constructor(message: string) {
    super(message);
    this.name = "OrderValidationError";
  }
}

export function findDeliveryMethod(
  settings: StoreDeliverySettings,
  label: string,
): DeliveryMethod | null {
  const wanted = String(label || "").trim().toLowerCase();
  const enabled = settings.deliveryMethods.filter((method) => method.enabled);
  return (
    enabled.find((method) => method.label.toLowerCase() === wanted) ??
    enabled[0] ??
    null
  );
}

export function deliveryFee(
  subtotal: number,
  method: string,
  settings: StoreDeliverySettings,
) {
  if (!settings.deliveryEnabled || subtotal === 0) return 0;
  if (subtotal >= settings.freeDeliveryThreshold) return 0;
  return findDeliveryMethod(settings, method)?.fee ?? 0;
}

export type PricedOrder = {
  items: OrderItem[];
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  discountCode: string;
};

export async function priceOrder(input: CheckoutInput): Promise<PricedOrder> {
  if (!input.items.length) throw new OrderValidationError("Your bag is empty.");

  const products = await getProducts();
  const items: OrderItem[] = [];

  for (const line of input.items) {
    const product = products.find((p) => p.id === line.id);
    if (!product) {
      throw new OrderValidationError("One of the items in your bag is no longer available.");
    }
    const qty = Math.max(1, Math.min(99, Math.floor(Number(line.qty) || 1)));
    if (product.stock <= 0) {
      throw new OrderValidationError(`${product.name} is sold out.`);
    }
    if (qty > product.stock) {
      throw new OrderValidationError(`Only ${product.stock} of ${product.name} left in stock.`);
    }
    items.push({
      name: product.name,
      size: String(line.size || product.sizes[0] || "").slice(0, 40),
      note: String(line.note || "").slice(0, 60),
      qty,
      price: product.price,
      lineTotal: product.price * qty,
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

  let discountPct = 0;
  let discountCode = "";
  if (input.discountCode) {
    const code = input.discountCode.trim().toUpperCase();
    const discounts = await getDiscounts();
    const match = discounts.find((d) => d.code.toUpperCase() === code && d.active);
    if (!match) throw new OrderValidationError("That discount code is invalid or inactive.");
    discountPct = Math.max(0, Math.min(100, match.pct));
    discountCode = match.code;
  }

  const discount = Math.round((subtotal * discountPct) / 100);
  const settings = await getStoreSettings();
  const chosen = String(input.customer.method || "").trim().toLowerCase();
  const validMethod = settings.deliveryMethods.some(
    (method) => method.enabled && method.label.toLowerCase() === chosen,
  );
  if (!validMethod) {
    throw new OrderValidationError("Please choose a valid delivery method.");
  }
  const delivery = deliveryFee(subtotal, input.customer.method, settings);
  const total = subtotal - discount + delivery;

  return { items, subtotal, discount, delivery, total, discountCode };
}
