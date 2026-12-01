import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminOrders, getAdminSignupUsers } from "@/lib/admin-data";
import { formatDate, naira } from "@/lib/format";
import { isSyntheticEmail, phonePrefill } from "@/lib/customer-auth";

export const metadata: Metadata = { title: "Admin — Customers" };

export default async function AdminCustomersPage() {
  await requireAdmin();
  const [signups, orders] = await Promise.all([getAdminSignupUsers(), getAdminOrders()]);

  const byEmail = new Map<
    string,
    { name: string; email: string; phone: string; orders: number; spent: number }
  >();
  for (const order of orders) {
    const email = order.customer?.email;
    if (!email) continue;
    const key = email.toLowerCase();
    const current = byEmail.get(key) || {
      name: order.customer?.name || "",
      email,
      phone: phonePrefill(order.customer?.phone),
      orders: 0,
      spent: 0,
    };
    current.orders += 1;
    current.spent += Number(order.total || 0);
    byEmail.set(key, current);
  }
  const customers = Array.from(byEmail.values());

  return (
    <>
      <h2 className="serif text-2xl mb-6">
        My Customers <span className="text-sm font-normal text-muted">({signups.length} registered)</span>
      </h2>
      <div className="overflow-x-auto mb-10">
        <table className="admin-table w-full min-w-[420px] responsive">
          <thead>
            <tr>
              <th>Full Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {signups.map((user) => (
              <tr key={user.id || user.email}>
                <td>{user.full_name || "—"}</td>
                <td data-label="Email">
                  {user.email && !isSyntheticEmail(user.email) ? user.email : "—"}
                </td>
                <td data-label="Phone">{phonePrefill(user.phone) || "—"}</td>
                <td data-label="Joined">{user.created_at ? formatDate(user.created_at) : "—"}</td>
              </tr>
            ))}
            {signups.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center text-muted-strong py-8">No registered customers yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <h3 className="serif text-xl mb-4">Customers by orders</h3>
      <div className="overflow-x-auto">
        <table className="admin-table w-full min-w-[560px] responsive">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Orders</th>
              <th>Total Spent</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.email}>
                <td>{customer.name || "—"}</td>
                <td data-label="Email">{customer.email}</td>
                <td data-label="Phone">{customer.phone || "—"}</td>
                <td data-label="Orders">{customer.orders}</td>
                <td data-label="Total Spent">{naira(customer.spent)}</td>
              </tr>
            ))}
            {customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center text-muted-strong py-8">No customers yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
