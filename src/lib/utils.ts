import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export function orderId() {
  return "ZC-" + Date.now().toString().slice(-6) + Math.floor(100 + Math.random() * 900);
}
