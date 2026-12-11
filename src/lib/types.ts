export type Product = {
  id: string;
  name: string;
  cat: string;
  price: number;
  stock: number;
  img: string;
  description: string;
  sizes: string[];
  tags: string[];
  customizable: boolean;
  created_at?: string;
};

export type OrderCustomer = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  method: string;
};

export type OrderItem = {
  name: string;
  size?: string;
  note?: string;
  qty: number;
  price: number;
  lineTotal: number;
};

export type OrderStatus =
  | "Awaiting Payment"
  | "Verifying Your Payment"
  | "Payment Received"
  | "Being Handcrafted"
  | "On Its Way"
  | "Delivered"
  | "Cancelled";

export type Order = {
  id: string;
  date: string;
  customer: OrderCustomer;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  paymethod: string;
  payref: string;
  status: OrderStatus;
  user_id: string | null;
  created_at?: string;
};

export type Discount = {
  code: string;
  pct: number;
  active: boolean;
  created_at?: string;
};

export type DeliveryMethod = {
  label: string;
  fee: number;
  enabled: boolean;
};

export type StoreDeliverySettings = {
  deliveryEnabled: boolean;
  deliveryMethods: DeliveryMethod[];
  freeDeliveryThreshold: number;
};

export type StoreSettings = StoreDeliverySettings & {
  whatsapp: string;
  phone: string;
  address: string;
  usdRate: number;
};

export type Subscriber = { email: string; created_at?: string };

export type SignupUser = {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  created_at: string;
};

export type UserProfile = {
  id: string;
  address: string;
  city: string;
  delivery_method: string;
  cart: CartItem[];
  updated_at?: string;
};

export type CartItem = {
  key: string;
  id: string;
  qty: number;
  size: string;
  note: string;
  name: string;
  price: number;
  img: string;
};

export type CheckoutInput = {
  customer: OrderCustomer;
  items: { id: string; qty: number; size?: string; note?: string }[];
  discountCode?: string;
};
