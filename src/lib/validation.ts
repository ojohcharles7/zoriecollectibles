import { z } from "zod";
import { ORDER_STATUSES } from "./constants";
import { phoneDigits } from "./format";

export const emailSchema = z.string().trim().toLowerCase().email().max(200);

export const optionalEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(200)
  .refine((value) => value === "" || emailSchema.safeParse(value).success, {
    message: "Enter a valid email address.",
  });

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: emailSchema,
  message: z.string().trim().min(5).max(4000),
});

export const newsletterSchema = z.object({ email: emailSchema });

export const trackSchema = z.object({
  orderId: z.string().trim().min(3).max(60),
  email: emailSchema,
});

export const checkoutSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(1).max(120),
    phone: z.string().trim().min(5).max(40),
    email: optionalEmailSchema.optional().default(""),
    address: z.string().trim().min(3).max(300),
    city: z.string().trim().min(1).max(120),
    method: z.string().trim().min(1).max(60),
  }),
  items: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        qty: z.coerce.number().int().min(1).max(99),
        size: z.string().trim().max(40).optional(),
        note: z.string().trim().max(60).optional(),
      }),
    )
    .min(1)
    .max(50),
  discountCode: z.string().trim().max(40).optional(),
});

export const productSchema = z.object({
  id: z.string().trim().min(1).max(60).optional(),
  name: z.string().trim().min(1).max(160),
  cat: z.string().trim().min(1).max(80),
  price: z.coerce.number().int().min(0).max(100_000_000),
  stock: z.coerce.number().int().min(0).max(100_000),
  img: z.string().trim().max(2000),
  description: z.string().trim().max(4000),
  sizes: z.array(z.string().trim().max(60)).max(20),
  tags: z.array(z.string().trim().max(30)).max(20).optional(),
  customizable: z.boolean().optional(),
});

export const discountSchema = z.object({
  code: z.string().trim().toUpperCase().min(2).max(30),
  pct: z.coerce.number().int().min(1).max(100),
  active: z.boolean().optional(),
});

const feeSchema = z.coerce.number().int().min(0).max(10_000_000);

const deliveryMethodSchema = z.object({
  label: z.string().trim().min(2).max(60),
  fee: feeSchema,
  enabled: z.boolean(),
});

export const storeSettingsSchema = z.object({
  deliveryEnabled: z.boolean(),
  deliveryMethods: z
    .array(deliveryMethodSchema)
    .min(1)
    .max(30)
    .refine(
      (methods) =>
        new Set(methods.map((method) => method.label.toLowerCase())).size === methods.length,
      { message: "Delivery method names must be unique." },
    )
    .refine((methods) => methods.some((method) => method.enabled), {
      message: "Turn on at least one delivery method.",
    }),
  freeDeliveryThreshold: feeSchema,
  whatsapp: z
    .string()
    .trim()
    .min(7)
    .max(40)
    .transform((value) => phoneDigits(value))
    .refine((value) => value.length >= 10 && value.length <= 15, {
      message: "Enter a valid WhatsApp number with country code.",
    }),
  phone: z.string().trim().min(5).max(40),
  address: z.string().trim().min(3).max(200),
  usdRate: z.coerce.number().positive().min(1).max(1_000_000),
});

export const statusSchema = z.object({
  id: z.string().trim().min(1).max(60),
  status: z.enum(ORDER_STATUSES as [string, ...string[]]),
});
