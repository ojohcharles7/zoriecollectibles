import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Banknote, Package, ShoppingBag, Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getAdminDiscounts, getAdminOrders, getAdminProducts, getAdminSubscribers } from "@/lib/admin-data";
import { naira } from "@/lib/format";
import { SalesChart, type MonthlyPoint } from "@/components/admin/SalesChart";

export const metadata: Metadata = { title: "Admin" };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];

export default async function AdminHomePage() {
  await requireAdmin();
  const [orders, products, subscribers, discounts] = await Promise.all([
    getAdminOrders(),
    getAdminProducts(),
    getAdminSubscribers(),
    getAdminDiscounts(),
  ]);

  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const itemsSold = orders.reduce(
    (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.qty, 0),
    0,
  );
  const customerCount = new Set(orders.map((order) => order.customer?.email).filter(Boolean)).size;
  const lowStock = products.filter((product) => product.stock <= 5);
  const recent = orders.slice(0, 6);
  const activeDiscounts = discounts.filter((discount) => discount.active).length;

  const now = new Date();
  const months = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (11 - index), 1);
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: MONTHS[date.getMonth()],
      full: date.toLocaleDateString("en-NG", { month: "long", year: "numeric" }),
      revenue: 0,
      orders: 0,
    };
  });
  const monthIndex = new Map(months.map((month, index) => [month.key, index]));
  for (const order of orders) {
    const date = new Date(order.created_at || order.date);
    if (Number.isNaN(date.getTime())) continue;
    const index = monthIndex.get(`${date.getFullYear()}-${date.getMonth()}`);
    if (index === undefined) continue;
    months[index].revenue += order.total;
    months[index].orders += 1;
  }
  const chartData: MonthlyPoint[] = months.map((month) => ({
    label: month.label,
    full: month.full,
    revenue: month.revenue,
    orders: month.orders,
  }));

  const productImages = new Map(products.map((product) => [product.name, product.img]));

  const stats = [
    {
      label: "Total Sales",
      value: naira(revenue),
      icon: Banknote,
      bg: "#fde8e8",
      color: "#e25555",
    },
    {
      label: "Total Orders",
      value: String(orders.length),
      icon: ShoppingBag,
      bg: "#ece9fb",
      color: "#7a6cf0",
    },
    {
      label: "Total Items",
      value: String(itemsSold),
      icon: Package,
      bg: "#fdf0e0",
      color: "#e09a4e",
    },
    {
      label: "Customers",
      value: String(customerCount),
      icon: Users,
      bg: "#e7f0fb",
      color: "#5a97d6",
    },
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5 sm:mb-6">
        <div>
          <h2 className="serif text-2xl sm:text-3xl leading-none">Overview</h2>
          <div className="text-xs text-muted mt-1.5">
            {now.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}
          </div>
        </div>
        <Link href="/admin/reports" className="btn btn-outline btn-sm">View Reports</Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-5 sm:mb-6">
        {stats.map(({ label, value, icon: Icon, bg, color }) => (
          <div key={label} className="stat-card flex items-center gap-3 p-3 sm:p-4">
            <span className="stat-icon" style={{ background: bg, color }}>
              <Icon size={20} strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <div className="text-[10px] sm:text-xs tracking-wideish uppercase text-muted-strong mb-1 truncate">
                {label}
              </div>
              <div className="serif text-lg sm:text-2xl leading-none truncate">{value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-5 sm:gap-6 mb-5 sm:mb-6">
        <div className="stat-card p-4 sm:p-6 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="text-base sm:text-lg font-medium text-forest-ink">Sales Analytics</div>
            <span className="rounded-full border border-edge bg-surface px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-muted">
              Last 12 months
            </span>
          </div>
          <SalesChart data={chartData} />
        </div>

        <div className="stat-card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="text-base font-medium text-forest-ink">Order Recently</div>
            <Link href="/admin/orders" className="text-[10px] uppercase tracking-[0.1em] text-gold hover:underline">
              View all
            </Link>
          </div>
          {recent.length ? (
            <div className="divide-y divide-edge-soft">
              {recent.map((order) => {
                const firstItem = order.items[0];
                const image = firstItem ? productImages.get(firstItem.name) : undefined;
                const count = order.items.reduce((sum, item) => sum + item.qty, 0);
                return (
                  <Link
                    key={order.id}
                    href={`/invoice/${order.id}`}
                    className="flex items-center gap-3 py-2.5 group"
                  >
                    <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-edge-soft bg-surface-soft">
                      {image ? (
                        <Image src={image} alt={firstItem.name} fill sizes="44px" className="object-cover" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-forest-ink/60">
                          <Package size={18} />
                        </span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium group-hover:text-gold">
                        {order.customer?.name || order.id}
                      </span>
                      <span className="block truncate text-[11px] text-muted">
                        {firstItem?.name || "Order"} · {count} item{count === 1 ? "" : "s"}
                      </span>
                    </span>
                    <span className="whitespace-nowrap text-sm font-semibold text-forest-ink">
                      {naira(order.total)}
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-sm text-muted-strong py-6 text-center">No orders yet.</div>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        <div className="stat-card p-5">
          <div className="text-sm text-muted mb-4">Quick Stats</div>
          <div className="space-y-3 text-sm">
            <Row label="Products" value={products.length} />
            <Row label="Low stock" value={lowStock.length} />
            <Row label="Subscribers" value={subscribers.length} />
            <Row label="Active discounts" value={activeDiscounts} />
          </div>
        </div>
        <div className="stat-card p-5">
          <div className="text-sm text-muted mb-4">Low Stock Alerts</div>
          {lowStock.length ? (
            lowStock.slice(0, 5).map((product) => (
              <div key={product.id} className="flex items-center justify-between py-1.5 text-sm">
                <span className="truncate pr-2">{product.name}</span>
                <span className={product.stock === 0 ? "text-red-500 font-medium" : "text-orange-700 font-medium"}>
                  {product.stock === 0 ? "Out of stock" : `${product.stock} left`}
                </span>
              </div>
            ))
          ) : (
            <div className="text-sm text-muted-strong">All stocked up. Good job.</div>
          )}
        </div>
        <div className="stat-card p-5">
          <div className="text-sm text-muted mb-4">Latest Subscribers</div>
          {subscribers.length ? (
            subscribers.slice(-5).reverse().map((email) => (
              <div key={email} className="text-sm py-1 truncate">{email}</div>
            ))
          ) : (
            <div className="text-sm text-muted-strong">No subscribers yet.</div>
          )}
        </div>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-strong">{label}</span>
      <b>{value}</b>
    </div>
  );
}
