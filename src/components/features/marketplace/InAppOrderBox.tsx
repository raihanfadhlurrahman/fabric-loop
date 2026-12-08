"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShieldCheck, ShoppingBag } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { OrderAuthModal } from "./OrderAuthModal";
import { OrderCheckoutModal } from "./OrderCheckoutModal";
import type { LoggedInBuyerInfo } from "@/types";

interface InAppOrderBoxProps {
  marketplaceType: "B2B" | "B2C";
  itemId: string;
  itemTitle: string;
  unitPrice: number;
  unitLabel?: string;
  stock: number;
  sellerId: string;
  sellerName: string;
  loggedInBuyer?: LoggedInBuyerInfo | null;
}

export function InAppOrderBox({
  marketplaceType,
  itemId,
  itemTitle,
  unitPrice,
  unitLabel = "pcs",
  stock,
  sellerId,
  sellerName,
  loggedInBuyer = null,
}: InAppOrderBoxProps) {
  const router = useRouter();
  const [buyer, setBuyer] = useState<LoggedInBuyerInfo | null>(loggedInBuyer);
  const [qty, setQty] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const initialAddress = buyer
    ? buyer.address
      ? `${buyer.address}, ${buyer.city}`
      : buyer.city
    : "";

  const maxQty = Math.max(1, stock);
  const subtotal = qty * unitPrice;
  const platformFee = Math.round(subtotal * 0.05);
  const total = subtotal + platformFee;

  async function handleSubmitOrder(payload: {
    buyerName: string;
    city: string;
    notes: string;
    paymentMethod: string;
  }) {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        marketplaceType,
        itemId,
        sellerId,
        quantity: qty,
        unitPrice,
        buyerName: payload.buyerName,
        buyerCity: payload.city,
        shippingAddress: payload.city,
        notes: payload.notes || null,
        paymentMethod: payload.paymentMethod,
      }),
    });

    const created = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(created.error || "Gagal membuat pesanan.");
    }

    setIsModalOpen(false);
    router.push(
      created?.id ? `/pesanan/${created.id}/bayar` : "/pesanan?created=1"
    );
    router.refresh();
  }

  if (buyer?.role === "ADMIN") {
    return (
      <div className="rounded-[16px] bg-[#E0E7FF] border border-[var(--color-indigo)]/30 p-3.5 flex items-start gap-2.5 text-[12px] text-[var(--color-ink)]">
        <ShieldCheck className="w-4.5 h-4.5 text-[var(--color-indigo)] shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold">Mode Tinjau Admin</p>
          <p className="text-[var(--color-ink-muted)]">
            Akun Admin hanya meninjau dan memoderasi listing, tidak melakukan transaksi pembelian.
          </p>
        </div>
      </div>
    );
  }

  if (buyer?.id && buyer.id === sellerId) {
    return (
      <div className="rounded-[16px] bg-[var(--color-sage-soft)]/70 border border-[var(--color-ink)]/20 p-3.5 text-[12px] font-semibold text-center text-[var(--color-ink)]">
        Ini adalah listing milik akun Anda sendiri.
      </div>
    );
  }

  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center rounded-full border border-[var(--color-ink)]/25 bg-white px-2 py-1 gap-4">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 disabled:opacity-40 transition"
            aria-label="Kurangi jumlah"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-[14px] font-bold tabular-nums min-w-[20px] text-center">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            disabled={qty >= maxQty}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 disabled:opacity-40 transition"
            aria-label="Tambah jumlah"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="text-right">
          <p className="text-[11px] text-[var(--color-ink-muted)]">
            Subtotal ({qty} {unitLabel})
          </p>
          <p className="text-[16px] font-bold text-[var(--color-ink)] tabular-nums">
            {formatRupiah(subtotal)}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          if (!buyer) {
            setIsAuthModalOpen(true);
            return;
          }
          setIsModalOpen(true);
        }}
        disabled={stock <= 0}
        className="w-full h-[50px] rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition disabled:opacity-50"
      >
        <ShoppingBag className="w-5 h-5" />
        {stock <= 0 ? "Stok Habis" : "Pesan Sekarang"}
      </button>

      <OrderAuthModal
        open={isAuthModalOpen}
        marketplaceType={marketplaceType}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(nextBuyer) => {
          setBuyer(nextBuyer);
          setIsAuthModalOpen(false);
          setIsModalOpen(true);
          router.refresh();
        }}
      />

      {buyer && (
        <OrderCheckoutModal
          open={isModalOpen}
          itemTitle={itemTitle}
          sellerName={sellerName}
          qty={qty}
          unitLabel={unitLabel}
          subtotal={subtotal}
          platformFee={platformFee}
          total={total}
          buyer={buyer}
          initialAddress={initialAddress}
          onClose={() => setIsModalOpen(false)}
          onSubmitOrder={handleSubmitOrder}
        />
      )}
    </div>
  );
}
