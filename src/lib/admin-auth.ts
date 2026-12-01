export const ADMIN_SESSION_COOKIE = "zorie_admin_session";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 12;

const encoder = new TextEncoder();

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "zorie@2026";
}

function getSessionSecret() {
  return `${process.env.ADMIN_SESSION_SECRET || getAdminPassword()}:zorie-admin`;
}

// Mobile keyboards and clipboard managers often add trailing spaces, non-breaking
// spaces or zero-width characters. Strip them before comparing so a correct
// password typed/pasted on a phone is not rejected.
export function normalizePasswordInput(value: string) {
  return value.normalize("NFC").replace(/[\u200B-\u200D\uFEFF]/g, "").replace(/\s+/g, " ").trim();
}

export function checkAdminPassword(rawInput: string) {
  const input = normalizePasswordInput(rawInput);
  const expected = getAdminPassword();
  if (!input || input.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) {
    difference |= input.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
}

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function sign(value: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return new Uint8Array(signature);
}

export async function createAdminSessionToken() {
  const expires = Date.now() + ADMIN_SESSION_MAX_AGE * 1000;
  const payload = `admin.${expires}`;
  const signature = await sign(payload);
  return `${payload}.${toBase64Url(signature)}`;
}

export async function verifyAdminSessionToken(token: string | undefined | null) {
  if (!token) return false;
  const [prefix, expiresRaw, signatureRaw] = token.split(".");
  if (prefix !== "admin" || !expiresRaw || !signatureRaw) return false;
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;

  try {
    const expected = await sign(`admin.${expiresRaw}`);
    const actual = fromBase64Url(signatureRaw);
    if (expected.length !== actual.length) return false;
    let difference = 0;
    for (let index = 0; index < expected.length; index += 1) {
      difference |= expected[index] ^ actual[index];
    }
    return difference === 0;
  } catch {
    return false;
  }
}

function isSecureRequest(request?: Request) {
  if (!request) return process.env.NODE_ENV === "production";
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedProto) return forwardedProto === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return process.env.NODE_ENV === "production";
  }
}

// `secure` must follow the protocol the browser actually used. Hard-coding it to
// production made phones testing over plain http (e.g. http://192.168.x.x:3000)
// silently drop the session cookie, which bounced every sign-in back to the
// login screen.
export function adminCookieOptions(request?: Request) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecureRequest(request),
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
  };
}
