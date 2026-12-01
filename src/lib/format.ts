export const naira = (n: number | string | null | undefined) =>
  "₦" + Number(n || 0).toLocaleString("en-NG");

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
