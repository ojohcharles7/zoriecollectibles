"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Tag,
  Users,
  X,
} from "lucide-react";
import { getBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";

const TABS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/discounts", label: "Discounts", icon: Tag },
  { href: "/admin/newsletter", label: "Newsletter", icon: Mail },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.classList.add("admin-mode");
    return () => document.body.classList.remove("admin-mode");
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  async function signOut() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // ignore — the cookie will still be cleared on the next request
    }
    const supabase = getBrowserClient();
    if (supabase) await supabase.auth.signOut({ scope: "local" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="w-full max-w-[1920px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-10">
      <div className="flex items-center justify-between mb-4 md:mb-6 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
            aria-expanded={menuOpen}
            aria-controls="admin-mobile-nav"
            className="grid md:hidden h-9 w-9 shrink-0 place-items-center rounded-full border border-edge bg-surface text-forest-ink transition hover:border-gold hover:text-gold"
          >
            <Menu size={16} />
          </button>
          <div className="min-w-0">
            <h1 className="serif text-2xl sm:text-3xl leading-none truncate">Owner Dashboard</h1>
            <div className="text-xs text-muted-strong mt-1">Zorie Collectibles</div>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link href="/" target="_blank" className="btn btn-outline btn-xs hidden sm:inline-flex">
            View store <ExternalLink size={12} />
          </Link>
          <button type="button" onClick={signOut} className="btn btn-outline btn-xs">
            <LogOut size={12} /> <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>

      {/* Mobile left drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 md:hidden",
          menuOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!menuOpen}
      >
        <div
          onClick={() => setMenuOpen(false)}
          className={cn(
            "absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300",
            menuOpen ? "opacity-100" : "opacity-0",
          )}
        />
        <aside
          id="admin-mobile-nav"
          className={cn(
            "absolute inset-y-0 left-0 flex w-64 max-w-[80vw] flex-col bg-page shadow-2xl transition-transform duration-300",
            menuOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-edge px-4 py-4">
            <div>
              <div className="serif text-lg leading-none">Navigation</div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted">
                Zorie Admin
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation"
              className="grid h-8 w-8 place-items-center rounded-full border border-edge text-muted-strong transition hover:border-gold hover:text-gold"
            >
              <X size={15} />
            </button>
          </div>
          <nav className="flex flex-col gap-1.5 overflow-y-auto p-3 text-sm">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active =
                tab.href === "/admin" ? pathname === "/admin" : pathname.startsWith(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-4 py-2.5",
                    active
                      ? "bg-forest-ink text-page shadow-sm"
                      : "text-forest-ink hover:bg-gold-pale",
                  )}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto border-t border-edge p-3">
            <div className="mb-2 flex items-center justify-between gap-2 rounded-md px-2 py-2 text-sm text-forest-ink">
              <span className="text-xs uppercase tracking-[0.12em] text-muted-strong">
                Theme
              </span>
              <ThemeSwitcher />
            </div>
            <Link
              href="/"
              target="_blank"
              onClick={() => setMenuOpen(false)}
              className="btn btn-outline btn-sm w-full"
            >
              View store <ExternalLink size={12} />
            </Link>
          </div>
        </aside>
      </div>

      <div className="grid md:grid-cols-[210px_1fr] gap-5 md:gap-8 items-start">
        <aside className="hidden md:block min-w-0">
          <nav className="min-w-0 w-full flex flex-col gap-1.5 text-sm sticky top-8 z-30 bg-page/95 backdrop-blur py-2">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active =
                tab.href === "/admin" ? pathname === "/admin" : pathname.startsWith(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 whitespace-nowrap rounded-md",
                    active
                      ? "bg-forest-ink text-page shadow-sm"
                      : "text-forest-ink hover:bg-gold-pale",
                  )}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
            <div className="mt-2 flex items-center justify-between gap-2 rounded-md border-t border-edge px-4 py-2.5 text-forest-ink">
              <span className="text-[10px] uppercase tracking-[0.12em] text-muted-strong">
                Theme
              </span>
              <ThemeSwitcher />
            </div>
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
