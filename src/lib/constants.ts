import type { OrderStatus } from "./types";

export const NEWSLETTER_TARGET = 50;

export const ORDER_STATUSES: OrderStatus[] = [
  "Awaiting Payment",
  "Verifying Your Payment",
  "Payment Received",
  "Being Handcrafted",
  "On Its Way",
  "Delivered",
  "Cancelled",
];

export const DELIVERY_METHODS = [
  "Home Delivery",
  "Pickup — Aba",
  "Pickup — Abuja",
  "Pickup — Asaba",
  "Pickup — Enugu",
  "Pickup — Lagos",
  "Pickup — Owerri",
  "Pickup — Port Harcourt",
];

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/custom", label: "Customize" },
  { href: "/contact", label: "Contact" },
];

export const TESTIMONIALS = [
  {
    name: "Amaka O.",
    quote:
      "The rose quartz bracelet is even more beautiful in person. It arrived so well packaged, it felt like a gift to myself.",
  },
  {
    name: "Temi A.",
    quote:
      "I ordered the custom name bracelet for my sister's birthday. The bead work was neat and the turnaround was quick.",
  },
  {
    name: "Ifeoma K.",
    quote:
      "Zorie pieces get compliments every single time I wear them. The pearl strand is now my everyday luxury.",
  },
];

export const FAQS: { q: string; a: string }[] = [
  {
    q: "How long does delivery take?",
    a: "Orders ship within 2–4 business days. Lagos delivery is usually 1–3 days after dispatch; other states 2–6 days depending on location.",
  },
  {
    q: "Do you deliver outside Nigeria?",
    a: "Not yet. We currently deliver nationwide in Nigeria, with free Lagos pickup available.",
  },
  {
    q: "Can I personalize a bracelet?",
    a: "Yes. Choose any piece marked as customizable and add your name or word at checkout (up to 14 characters).",
  },
  {
    q: "How do I pay?",
    a: "By bank transfer to our OPay account at checkout. We confirm once your payment proof arrives.",
  },
  {
    q: "How do I track my order?",
    a: "Open the Track Order page and enter your order number (e.g. ZC-12345678) and the email you used at checkout.",
  },
  {
    q: "What if I receive a damaged item?",
    a: "Contact us within 48 hours with a photo and we will remake or refund it free of charge.",
  },
  {
    q: "Do you offer gift wrapping?",
    a: "Yes — every order is packed with care and many pieces are ready to gift. Mention a gift note at checkout and we will add it.",
  },
  {
    q: "Can I cancel my order?",
    a: "If your order has not been shipped yet, email us and we will cancel and refund it. Personalized pieces enter production quickly, so act fast.",
  },
];

export type Policy = {
  slug: string;
  title: string;
  sections: { heading: string; body: string }[];
};

export const POLICIES: Record<string, Policy> = {
  shipping: {
    slug: "shipping",
    title: "Shipping & Returns",
    sections: [
      {
        heading: "Delivery",
        body: "We deliver nationwide across Nigeria. Orders ship within 2–4 business days of confirmation. Free home delivery in Lagos on orders above ₦50,000; otherwise home delivery costs ₦10,000 and pickup at any of our locations costs ₦4,000.",
      },
      {
        heading: "Order Tracking",
        body: "Use the Track Order page with your order number to see the latest status.",
      },
      {
        heading: "Returns",
        body: "Because every piece is handmade and many are personalized, we only accept returns on unused, non-personalized items within 7 days of delivery. Items must be returned in their original packaging. Personalized pieces and sale items are final sale.",
      },
      {
        heading: "Customs & Personalization",
        body: "Customized name bracelets take a little longer to craft. We confirm your spelling with you before we begin.",
      },
    ],
  },
  returns: {
    slug: "returns",
    title: "Returns & Exchanges",
    sections: [
      {
        heading: "How to start a return",
        body: "Email zoriecollectibles@gmail.com within 7 days of delivery with your order number. We will confirm and give you the return address in Lagos.",
      },
      {
        heading: "Refunds",
        body: "Once we receive and inspect the item, refunds are processed within 5–7 business days to your original payment method.",
      },
      {
        heading: "Damaged or wrong item",
        body: "If your order arrives damaged or incorrect, send us a photo within 48 hours and we will remake or refund it at no cost to you.",
      },
    ],
  },
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    sections: [
      {
        heading: "What we collect",
        body: "We collect only what is needed to fulfil your order: your name, phone number, email, delivery address, and payment reference. We never store your card details.",
      },
      {
        heading: "How we use it",
        body: "Your details are used to process orders, arrange delivery, and send order updates. If you subscribe to the newsletter, we use your email to send occasional updates.",
      },
      {
        heading: "Your rights",
        body: "You may ask us to view, correct or delete your personal data at any time by emailing zoriecollectibles@gmail.com.",
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "Terms of Service",
    sections: [
      {
        heading: "Products",
        body: "All items are handmade and may vary slightly from photos. We describe materials honestly, and colours may differ a little on your screen.",
      },
      {
        heading: "Pricing & Payment",
        body: "Prices are shown in Nigerian Naira (₦). Payment is made by bank transfer to our OPay account at checkout. Promo codes must be applied at checkout and cannot be combined in ways not stated.",
      },
      {
        heading: "Limitation of liability",
        body: "Zorie Collectibles is not liable for delays caused by courier partners beyond our reasonable control, or for misuse of jewellery.",
      },
    ],
  },
};
