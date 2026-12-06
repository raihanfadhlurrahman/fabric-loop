"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  FileText,
  LayoutDashboard,
  ShieldAlert,
  User,
  UserCheck,
} from "lucide-react";

export function AdminBottomNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "overview";

  const isAdminHome = pathname === "/akun/admin";

  const navItems = [
    {
      label: "Ringkasan",
      href: "/akun/admin",
      icon: LayoutDashboard,
      active: isAdminHome && activeTab === "overview",
    },
    {
      label: "Verifikasi",
      href: "/akun/admin?tab=verifikasi",
      icon: UserCheck,
      active: isAdminHome && activeTab === "verifikasi",
    },
    {
      label: "Moderasi",
      href: "/akun/admin?tab=moderasi",
      icon: ShieldAlert,
      active: isAdminHome && activeTab === "moderasi",
    },
    {
      label: "Transaksi",
      href: "/akun/admin?tab=transaksi",
      icon: FileText,
      active: isAdminHome && activeTab === "transaksi",
    },
    {
      label: "Akun",
      href: "/akun",
      icon: User,
      active: pathname === "/akun",
    },
  ];

  return (
    <nav
      aria-label="Navigasi Admin"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] md:max-w-3xl lg:max-w-5xl z-40 bg-white border-t border-[var(--color-border)] px-3 md:px-10 py-2 shadow-[0_-4px_12px_rgba(17,24,39,0.06)]"
    >
      <div className="flex items-center justify-between">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition ${
                item.active
                  ? "text-[var(--color-indigo)]"
                  : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={item.active ? 2.5 : 2} />
              <span className="text-[10px] font-bold">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
