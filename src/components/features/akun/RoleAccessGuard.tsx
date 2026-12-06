import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";

interface RoleAccessGuardProps {
  requiredRoleLabel: string;
  currentRoleLabel: string | null;
}

export function RoleAccessGuard({
  requiredRoleLabel,
  currentRoleLabel,
}: RoleAccessGuardProps) {
  return (
    <section className="rounded-[20px] bg-white border-[1.5px] border-[var(--color-ink)] p-5 text-center space-y-3 mt-4">
      <div className="w-12 h-12 rounded-full bg-[var(--color-sunflower)] border border-[var(--color-ink)] flex items-center justify-center mx-auto">
        <Lock className="w-5 h-5 text-[var(--color-ink)]" />
      </div>
      <div className="space-y-1">
        <h2 className="font-display text-[18px] font-bold">
          Khusus Peran {requiredRoleLabel}
        </h2>
        <p className="text-[13px] text-[var(--color-ink-muted)]">
          {currentRoleLabel
            ? `Anda saat ini masuk sebagai ${currentRoleLabel}.`
            : "Anda belum masuk ke akun mana pun."}{" "}
          Silakan masuk atau ganti peran di halaman Akun untuk mengakses dashboard ini.
        </p>
      </div>
      <div className="pt-1 flex flex-col gap-2">
        <Link
          href="/akun"
          className="w-full rounded-full bg-[var(--color-indigo)] text-white px-4 py-2.5 text-[13px] font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-95 transition"
        >
          Masuk / Ganti Peran di Akun
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/"
          className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-cream)] px-4 py-2 text-[12px] font-bold text-[var(--color-ink)]"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </section>
  );
}
