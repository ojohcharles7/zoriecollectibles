export const naira = (n: number | string | null | undefined) =>
  "₦" + Number(n || 0).toLocaleString("en-NG");

/**
 * Approximate US-dollar value of a Naira amount.
 * `rate` is Naira per 1 USD; returns "" when no usable rate is configured.
 */
export const usd = (n: number | string | null | undefined, rate: number) => {
  const amount = Number(n || 0);
  const nairaPerUsd = Number(rate);
  if (!Number.isFinite(amount) || !Number.isFinite(nairaPerUsd) || nairaPerUsd <= 0) {
    return "";
  }
  return (
    "$" +
    (amount / nairaPerUsd).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
};

export function formatDate(
  value: string | Date,
  opts: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
  },
) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-NG", opts);
}

export function phoneDigits(phone: string) {
  let d = String(phone || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("0")) d = "234" + d.slice(1);
  return d;
}

export function socialHref(value: string, prefix: string) {
  if (!value) return "#";
  return /^https?:\/\//i.test(value) ? value : prefix + value;
}
