import "server-only";

import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { normalizeSecurityAnswer } from "./customer-auth";

const KEY_LENGTH = 64;

export function hashSecurityAnswer(answer: string): { hash: string; salt: string } {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(normalizeSecurityAnswer(answer), salt, KEY_LENGTH).toString("hex");
  return { hash, salt };
}

export function verifySecurityAnswer(answer: string, hash: string, salt: string): boolean {
  try {
    const expected = Buffer.from(hash, "hex");
    const actual = scryptSync(normalizeSecurityAnswer(answer), salt, KEY_LENGTH);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}
