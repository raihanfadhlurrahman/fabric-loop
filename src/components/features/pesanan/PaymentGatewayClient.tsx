"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { PAYMENT_METHOD_LABELS } from "@/constants/marketplace";
import { formatRupiah } from "@/lib/format";
import type { PaymentOrderSummary } from "@/types";

interface PaymentGatewayClientProps {
  order: PaymentOrderSummary;
}

export function PaymentGatewayClient({ order }: PaymentGatewayClientProps) {
  const router = useRouter();
  const [paymentStatus, setPaymentStatus] = useState(order.paymentStatus);
  const [paidAt, setPaidAt] = useState(order.paidAt);
  const [secondsLeft, setSecondsLeft] = useState(23 * 3600 + 59 * 60 + 59);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (paymentStatus === "PAID") return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [paymentStatus]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const vaNumber =
    order.paymentMethod === "VA_MANDIRI"
      ? `8902 0812 ${order.paymentRef.slice(-4)} 9021`
      : `8801 0812 ${order.paymentRef.slice(-4)} 4512`;

  function copyValue(label: string, val: string) {
    navigator.clipboard?.writeText(val);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  }

  async function handleSimulatePay() {
    setPaying(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${order.id}/pay`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal memproses pembayaran.");

      setPaymentStatus("PAID");
      setPaidAt(data.order?.paidAt ?? new Date().toISOString());
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setPaying(false);
    }
  }

  // ==================== LAYAR LUNAS ====================
  if (paymentStatus === "PAID") {
    return (
      <div className="space-y-4 max-w-md mx-auto pt-2">
        <section className="rounded-[22px] bg-[var(--color-mint)] border-[1.5px] border-[var(--color-ink)] p-6 text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-white border-[2px] border-[var(--color-ink)] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9 text-[var(--color-verified)]" />
          </div>
          <div className="space-y-1">
            <span className="inline-block rounded-full bg-white px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider">
              Pembayaran Terkonfirmasi
            </span>
            <h2 className="font-display text-[22px] font-bold">
              Pembayaran Berhasil!
            </h2>
            <p className="text-[13px] text-[var(--color-ink)]/80">
              Dana telah tercatat di sistem Fabric Loop dan penjual akan segera memproses pesananmu.
            </p>
          </div>

          <div className="rounded-[16px] bg-white border border-[var(--color-ink)]/15 p-3.5 text-left text-[12px] space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">No. Invoice</span>
              <span className="font-bold tabular-nums">{order.paymentRef}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">Metode</span>
              <span className="font-bold">
                {PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">Total Dibayar</span>
              <span className="font-bold tabular-nums text-[var(--color-verified)]">
                {formatRupiah(order.total)}
              </span>
            </div>
            {paidAt && (
              <div className="flex justify-between">
                <span className="text-[var(--color-ink-muted)]">Waktu Bayar</span>
                <span className="font-semibold">
                  {new Date(paidAt).toLocaleString("id-ID")}
                </span>
              </div>
            )}
          </div>

          <Link
            href="/pesanan"
            className="w-full h-[46px] rounded-full bg-[var(--color-ink)] text-white font-bold text-[14px] inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition"
          >
            Lacak Status Pesanan
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </div>
    );
  }

  // ==================== LAYAR MENUNGGU PEMBAYARAN ====================
  return (
    <div className="space-y-4 max-w-md mx-auto">
      {/* Timer & Invoice */}
      <section className="rounded-[18px] bg-[#FEF9C3] border-[1.5px] border-[var(--color-ink)] p-4 flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">
            Selesaikan Pembayaran Dalam
          </p>
          <p className="font-display text-[22px] font-bold tabular-nums flex items-center gap-1.5">
            <Clock className="w-4.5 h-4.5 text-[var(--color-terracotta-hover)]" />
            {hrs}:{mins}:{secs}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase text-[var(--color-ink-muted)]">
            Invoice
          </p>
          <p className="text-[12px] font-bold tabular-nums">
            {order.paymentRef}
          </p>
        </div>
      </section>

      {/* Instruksi Pembayaran sesuai Metode */}
      <section className="rounded-[20px] bg-white border border-[var(--color-border)] p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center gap-2">
            {order.paymentMethod === "QRIS" ? (
              <QrCode className="w-5 h-5 text-[var(--color-indigo)]" />
            ) : order.paymentMethod.startsWith("VA_") ? (
              <CreditCard className="w-5 h-5 text-[var(--color-indigo)]" />
            ) : (
              <Smartphone className="w-5 h-5 text-[var(--color-indigo)]" />
            )}
            <span className="font-bold text-[14px]">
              {PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}
            </span>
          </div>
          <span className="rounded-full bg-[#FEF08A] px-2.5 py-0.5 text-[10px] font-bold">
            UNPAID
          </span>
        </div>

        {order.paymentMethod === "QRIS" ? (
          <div className="flex flex-col items-center text-center space-y-2.5 py-1">
            <div className="p-3 rounded-[16px] bg-white border-[2px] border-[var(--color-ink)]">
              {/* Visual QRIS Pattern */}
              <svg
                viewBox="0 0 120 120"
                className="w-40 h-40"
                role="img"
                aria-label="QR Code Pembayaran QRIS"
              >
                <rect width="120" height="120" fill="#FFFFFF" />
                <rect x="8" y="8" width="30" height="30" rx="4" fill="#111827" />
                <rect x="13" y="13" width="20" height="20" rx="2" fill="#FFFFFF" />
                <rect x="18" y="18" width="10" height="10" fill="#111827" />

                <rect x="82" y="8" width="30" height="30" rx="4" fill="#111827" />
                <rect x="87" y="13" width="20" height="20" rx="2" fill="#FFFFFF" />
                <rect x="92" y="18" width="10" height="10" fill="#111827" />

                <rect x="8" y="82" width="30" height="30" rx="4" fill="#111827" />
                <rect x="13" y="87" width="20" height="20" rx="2" fill="#FFFFFF" />
                <rect x="18" y="92" width="10" height="10" fill="#111827" />

                <rect x="46" y="12" width="8" height="8" fill="#111827" />
                <rect x="60" y="12" width="14" height="8" fill="#111827" />
                <rect x="46" y="26" width="16" height="8" fill="#111827" />
                <rect x="68" y="26" width="8" height="8" fill="#111827" />

                <rect x="12" y="46" width="14" height="8" fill="#111827" />
                <rect x="34" y="46" width="8" height="16" fill="#111827" />
                <rect x="48" y="46" width="24" height="24" rx="4" fill="#4338CA" />
                <rect x="54" y="52" width="12" height="12" rx="2" fill="#FFFFFF" />
                <rect x="80" y="46" width="12" height="8" fill="#111827" />
                <rect x="98" y="46" width="14" height="16" fill="#111827" />

                <rect x="12" y="62" width="16" height="12" fill="#111827" />
                <rect x="80" y="62" width="10" height="14" fill="#111827" />
                <rect x="46" y="78" width="12" height="10" fill="#111827" />
                <rect x="64" y="78" width="14" height="14" fill="#111827" />
                <rect x="86" y="82" width="24" height="8" fill="#111827" />
                <rect x="46" y="96" width="20" height="14" fill="#111827" />
                <rect x="74" y="98" width="12" height="12" fill="#111827" />
                <rect x="94" y="96" width="16" height="14" fill="#111827" />
              </svg>
            </div>
            <p className="text-[12px] text-[var(--color-ink-muted)] max-w-[260px]">
              Scan QRIS di atas menggunakan GoPay, OVO, DANA, ShopeePay, atau Mobile Banking.
            </p>
          </div>
        ) : order.paymentMethod.startsWith("VA_") ? (
          <div className="space-y-2.5">
            <p className="text-[12px] text-[var(--color-ink-muted)]">
              Nomor Virtual Account:
            </p>
            <div className="rounded-[14px] bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-3 flex items-center justify-between gap-2">
              <span className="font-display text-[17px] font-bold tracking-wider tabular-nums">
                {vaNumber}
              </span>
              <button
                type="button"
                onClick={() => copyValue("Nomor VA", vaNumber.replace(/\s/g, ""))}
                className="rounded-full bg-white border border-[var(--color-border)] px-3 py-1 text-[11px] font-bold inline-flex items-center gap-1 hover:border-[var(--color-indigo)]"
              >
                <Copy className="w-3 h-3" />
                Salin
              </button>
            </div>
            <ol className="text-[11px] text-[var(--color-ink-muted)] list-decimal pl-4 space-y-1">
              <li>Buka aplikasi Mobile Banking / ATM bank terkait.</li>
              <li>Pilih menu Transfer → Virtual Account.</li>
              <li>Masukkan nomor VA di atas dan pastikan nominal sesuai.</li>
            </ol>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-[12px] text-[var(--color-ink-muted)]">
              Pembayaran instan ke dompet digital <strong>Fabric Loop Escrow</strong>:
            </p>
            <div className="rounded-[14px] bg-[var(--color-cream)] border border-[var(--color-border)] px-3.5 py-2.5 flex items-center justify-between">
              <span className="font-bold text-[14px] tabular-nums">
                0811-2233-4455
              </span>
              <button
                type="button"
                onClick={() => copyValue("Nomor E-Wallet", "081122334455")}
                className="rounded-full bg-white border border-[var(--color-border)] px-3 py-1 text-[11px] font-bold inline-flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                Salin
              </button>
            </div>
          </div>
        )}

        {/* Total Tagihan */}
        <div className="rounded-[14px] bg-[var(--color-cream)]/80 border border-[var(--color-border)] p-3 space-y-1.5 text-[12px]">
          <div className="flex justify-between">
            <span className="text-[var(--color-ink-muted)]">
              {order.itemTitle} ({order.quantity} {order.unit})
            </span>
            <span className="font-semibold tabular-nums">
              {formatRupiah(order.subtotal)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--color-ink-muted)]">
              Biaya Layanan (5%)
            </span>
            <span className="font-semibold tabular-nums">
              {formatRupiah(order.platformFee)}
            </span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)] text-[14px] font-bold">
            <span>Total Tagihan</span>
            <div className="flex items-center gap-2">
              <span className="tabular-nums text-[var(--color-indigo)]">
                {formatRupiah(order.total)}
              </span>
              <button
                type="button"
                onClick={() => copyValue("Nominal", String(order.total))}
                className="text-[11px] underline text-[var(--color-ink-muted)]"
              >
                Salin
              </button>
            </div>
          </div>
        </div>

        {copiedText && (
          <p className="text-[11px] font-bold text-[var(--color-verified)] text-center">
            {copiedText} berhasil disalin!
          </p>
        )}
      </section>

      {error && (
        <div className="rounded-[12px] bg-[#FEE2E2] border border-[#EF4444]/40 px-3 py-2 text-[12px] font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {/* Sandbox Gateway Simulation Action */}
      <section className="rounded-[18px] bg-[#E0E7FF]/70 border border-[var(--color-indigo)]/25 p-4 space-y-2.5">
        <div className="flex items-start gap-2 text-[11px] text-[var(--color-ink)]">
          <ShieldCheck className="w-4 h-4 text-[var(--color-indigo)] shrink-0 mt-0.5" />
          <span>
            <strong>Simulasi Payment Gateway:</strong> Klik tombol di bawah untuk mensimulasikan konfirmasi pembayaran otomatis (webhook) sebelum disambungkan ke Midtrans/Xendit.
          </span>
        </div>

        <button
          type="button"
          disabled={paying}
          onClick={handleSimulatePay}
          className="w-full h-[48px] rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white font-bold text-[14px] transition disabled:opacity-50"
        >
          {paying
            ? "Memverifikasi Pembayaran..."
            : "Simulasikan Pembayaran Berhasil"}
        </button>

        <Link
          href="/pesanan"
          className="block text-center text-[12px] font-bold text-[var(--color-ink-muted)] hover:underline pt-1"
        >
          Bayar Nanti (Lihat Daftar Pesanan)
        </Link>
      </section>
    </div>
  );
}
