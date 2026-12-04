"use client";

import { Download, MessageCircle } from "lucide-react";
import type { SignupUser } from "@/lib/types";
import { formatDate, naira, phoneDigits } from "@/lib/format";
import { isSyntheticEmail, phonePrefill } from "@/lib/customer-auth";
import { downloadCSV } from "@/lib/csv";

export type OrderCustomer = {
  name: string;
  email: string;
  phone: string;
  orders: number;
  spent: number;
};

type Props = {
  signups: SignupUser[];
  customers: OrderCustomer[];
};

function whatsappHref(phone: string, name: string) {
  const digits = phoneDigits(phone);
  if (!digits) return null;
  const text = `Hello ${name || "there"}! This is Zorie Collectibles.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function WhatsAppLink({ phone, name }: { phone: string; name: string }) {
  const href = whatsappHref(phone, name);
  if (!href) return <span className="text-xs text-muted-strong">—</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={`Message ${name || "customer"} on WhatsApp`}
      className="inline-flex items-center gap-1.5 rounded-full border border-edge px-2.5 py-1 text-[11px] font-medium text-forest-ink transition hover:border-gold hover:text-gold"
    >
      <MessageCircle size={12} />
      WhatsApp
    </a>
  );
}

function ExportButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="btn btn-forest btn-xs">
      <Download size={13} />
      Download CSV
    </button>
  );
}

export function CustomersAdmin({ signups, customers }: Props) {
  function exportSignups() {
    const rows: (string | number)[][] = [["Full Name", "Email", "Phone", "Joined"]];
    signups.forEach((user) => {
      rows.push([
        user.full_name || "",
        user.email && !isSyntheticEmail(user.email) ? user.email : "",
        phonePrefill(user.phone),
        user.created_at ? formatDate(user.created_at) : "",
      ]);
    });
    downloadCSV("zorie-registered-customers.csv", rows);
  }

  function exportOrderCustomers() {
    const rows: (string | number)[][] = [["Name", "Email", "Phone", "Orders", "Total Spent"]];
    customers.forEach((customer) => {
      rows.push([
        customer.name,
        customer.email,
        customer.phone,
        customer.orders,
        customer.spent,
      ]);
    });
    downloadCSV("zorie-order-customers.csv", rows);
  }

  return (
    <>
      <h2 className="serif text-2xl mb-6">
        My Customers{" "}
        <span className="text-sm font-normal text-muted">({signups.length} registered)</span>
      </h2>

      <div className="mb-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="serif text-xl">Registered customers</h3>
          <ExportButton onClick={exportSignups} />
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table w-full min-w-[560px] responsive">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Message</th>
              </tr>
            </thead>
            <tbody>
              {signups.map((user) => {
                const phone = phonePrefill(user.phone);
                return (
                  <tr key={user.id || user.email}>
                    <td>{user.full_name || "—"}</td>
                    <td data-label="Email">
                      {user.email && !isSyntheticEmail(user.email) ? user.email : "—"}
                    </td>
                    <td data-label="Phone">{phone || "—"}</td>
                    <td data-label="Joined">{user.created_at ? formatDate(user.created_at) : "—"}</td>
                    <td data-label="Message">
                      <WhatsAppLink phone={phone} name={user.full_name} />
                    </td>
                  </tr>
                );
              })}
              {signups.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted-strong py-8">
                    No registered customers yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="serif text-xl">Customers by orders</h3>
          <ExportButton onClick={exportOrderCustomers} />
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table w-full min-w-[640px] responsive">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Message</th>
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
                  <td data-label="Message">
                    <WhatsAppLink phone={customer.phone} name={customer.name} />
                  </td>
                </tr>
              ))}
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-muted-strong py-8">
                    No customers yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
