"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Search,
  ShoppingBag,
  FileText,
  User,
  Layers,
  Sparkles,
} from "lucide-react";

interface BottomNavBarProps {
  variant?: "default" | "b2c";
  fabColor?: "mint" | "terracotta";
  cartCount?: number;
}

export function BottomNavBar({
  variant = "default",
  fabColor = "terracotta",
  cartCount = 0,
}: BottomNavBarProps) {
  const pathname = usePathname();
  const [pickerOpen, setPickerOpen] = useState(false);

  const barBg =
    variant === "b2c"
      ? "bg-[var(--color-mint)] border-t border-[var(--color-ink)]/10"
      : "bg-[var(--color-cream)] border-t border-[var(--color-border)]";

  const fabBg =
    fabColor === "mint"
      ? "bg-[var(--color-mint)]"
      : "bg-[var(--color-terracotta)]";

  return (
    <>
      {pickerOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/15"
          onClick={() => setPickerOpen(false)}
          aria-hidden="true"
        />
      )}

      <nav
        aria-label="Navigasi utama"
        className={`fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] md:max-w-3xl lg:max-w-5xl z-40 ${barBg} px-5 md:px-10 py-2.5 shadow-[0_-4px_12px_rgba(17,24,39,0.06)]`}
      >
        {/* Quick Picker B2B / B2C di atas Shopping FAB */}
        {pickerOpen && (
          <div className="absolute left-1/2 -translate-x-1/2 bottom-[76px] z-50 w-[260px] rounded-[20px] bg-[var(--color-cream)] border-[1.5px] border-[var(--color-ink)] p-2.5 shadow-[0_8px_24px_rgba(17,24,39,0.14)] space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-center text-[var(--color-ink-muted)]">
              Lihat Penjualan &amp; Katalog
            </p>
            <Link
              href="/katalog/kain"
              onClick={() => setPickerOpen(false)}
              className="flex items-center justify-between rounded-full bg-[var(--color-indigo)] text-white px-4 py-2.5 text-[12px] font-bold hover:opacity-95 transition"
            >
              <span className="flex items-center gap-2">
                <Layers className="w-4 h-4" />
                Kain Sisa
              </span>
              <span className="text-[10px] opacity-80">Bahan</span>
            </Link>
            <Link
              href="/katalog/rework"
              onClick={() => setPickerOpen(false)}
              className="flex items-center justify-between rounded-full bg-[var(--color-terracotta)] text-[var(--color-ink)] px-4 py-2.5 text-[12px] font-bold hover:opacity-95 transition"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Karya Rework
              </span>
              <span className="text-[10px] opacity-80">Produk Jadi</span>
            </Link>
          </div>
        )}

        <div className="flex items-center justify-between relative">
          <Link
            href="/"
            className={`flex flex-col items-center p-1.5 rounded-xl transition ${
              pathname === "/"
                ? "text-[var(--color-ink)]"
                : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
            }`}
            aria-label="Beranda"
          >
            <Home className="w-5 h-5" strokeWidth={pathname === "/" ? 2.5 : 2} />
          </Link>

          <Link
            href="/cari"
            className={`flex flex-col items-center p-1.5 rounded-xl transition ${
              pathname.startsWith("/cari") || pathname.startsWith("/profil")
                ? "text-[var(--color-ink)]"
                : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
            }`}
            aria-label="Cari Pemasok, Pengrajin, dan Konsumen"
          >
            <Search
              className="w-5 h-5"
              strokeWidth={
                pathname.startsWith("/cari") || pathname.startsWith("/profil")
                  ? 2.5
                  : 2
              }
            />
          </Link>

          {/* Central Floating Marketplace Picker FAB (B2B / B2C) */}
          <button
            type="button"
            onClick={() => setPickerOpen((prev) => !prev)}
            aria-label="Pilih Penjualan B2B atau B2C"
            aria-expanded={pickerOpen}
            className={`-mt-7 w-13 h-13 rounded-full ${fabBg} border-[3px] border-[var(--color-cream)] flex items-center justify-center shadow-[0_4px_12px_rgba(17,24,39,0.14)] active:scale-95 transition relative`}
          >
            <ShoppingBag className="w-5 h-5 text-[var(--color-ink)]" strokeWidth={2.2} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[var(--color-ink)] text-white text-[10px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <Link
            href="/pesanan"
            className={`flex flex-col items-center p-1.5 rounded-xl transition ${
              pathname.startsWith("/pesanan")
                ? "text-[var(--color-ink)]"
                : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
            }`}
            aria-label="Daftar Pesanan"
          >
            <FileText
              className="w-5 h-5"
              strokeWidth={pathname.startsWith("/pesanan") ? 2.5 : 2}
            />
          </Link>

          <Link
            href="/akun"
            className={`flex flex-col items-center p-1.5 rounded-xl transition ${
              pathname.startsWith("/akun")
                ? "text-[var(--color-ink)]"
                : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
            }`}
            aria-label="Akun dan Dashboard"
          >
            <User
              className="w-5 h-5"
              strokeWidth={pathname.startsWith("/akun") ? 2.5 : 2}
            />
          </Link>
        </div>
      </nav>
    </>
  );
}
