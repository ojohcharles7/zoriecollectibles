export const PHONE_EMAIL_DOMAIN = "phone.zoriecollectibles.com";

const PIN_PREFIX = "zorie-pin:";

export const SECURITY_QUESTIONS = [
  {
    key: "mother_maiden_name",
    label: "What is your mother's maiden name?",
  },
  {
    key: "primary_school",
    label: "What was the name of your primary school?",
  },
] as const;

export type SecurityQuestionKey = (typeof SECURITY_QUESTIONS)[number]["key"];

export function isSecurityQuestionKey(value: string): value is SecurityQuestionKey {
  return SECURITY_QUESTIONS.some((question) => question.key === value);
}

export function securityQuestionLabel(key: string): string {
  return SECURITY_QUESTIONS.find((question) => question.key === key)?.label || "";
}

export function normalizeSecurityAnswer(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, " ");
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  let value = digits;
  if (value.startsWith("00")) value = value.slice(2);
  if (value.startsWith("0") && value.length === 11) value = `234${value.slice(1)}`;
  else if (value.length === 10) value = `234${value}`;
  return value;
}

export function isValidPhone(phone: string): boolean {
  return /^\d{10,15}$/.test(phone);
}

export function isValidPin(pin: string): boolean {
  return /^(\d{4}|\d{6})$/.test(pin);
}

export function syntheticEmailForPhone(phone: string): string {
  return `${phone}@${PHONE_EMAIL_DOMAIN}`;
}

export function isSyntheticEmail(email: string): boolean {
  return email.toLowerCase().endsWith(`@${PHONE_EMAIL_DOMAIN}`);
}

export function pinToPassword(pin: string): string {
  return `${PIN_PREFIX}${pin}`;
}

export function formatPhone(phone: string): string {
  if (!phone) return "";
  if (phone.startsWith("234") && phone.length === 13) {
    return `+234 ${phone.slice(3, 6)} ${phone.slice(6, 9)} ${phone.slice(9)}`;
  }
  return phone.startsWith("+") ? phone : `+${phone}`;
}

export function phonePrefill(value: unknown): string {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return "";
  const normalized = normalizePhone(raw);
  return normalized ? formatPhone(normalized) : raw;
}
