---
description: Aturan struktur folder, penempatan file, modularitas kode, dan konvensi penamaan untuk project Fabricloop (Next.js App Router + Prisma + TypeScript).
---

# Aturan Struktur File & Kode (Fabricloop)

Aturan ini wajib diikuti setiap kali membuat file baru, menambah fitur, atau melakukan refactor.

## 1. Struktur Direktori (`src/` & Root)

- **`src/app/`** — *Routing, Layout, & API Entrypoint saja*
  - `page.tsx` harus tipis (*thin server component*): ambil session/params, panggil fungsi dari `src/services/`, lalu teruskan data ke komponen.
  - Dilarang menulis query Prisma langsung atau logika bisnis kompleks di dalam `page.tsx`.
  - `src/app/api/**/route.ts` hanya bertugas: parse & validasi request, panggil `src/services/`, dan kembalikan `NextResponse.json`.
- **`src/services/`** — *Data Access & Business Logic*
  - Semua query Prisma (`findMany`, `count`, `aggregate`, mutasi) dan aturan bisnis ditempatkan di sini (misal: `account.service.ts`, `catalog.service.ts`, `order.service.ts`).
  - Fungsi service harus mengembalikan tipe data yang jelas dan dapat dipakai ulang oleh Server Component maupun API Route.
- **`src/components/`** — *UI Components berdasarkan peran*
  - `src/components/ui/`: Komponen atomik/reusable murni tanpa logika bisnis (Button, Badge, Card, Input, Modal).
  - `src/components/layout/`: Kerangka aplikasi global (`TopAppBar`, `BottomNavBar`, `SplashScreen`, `PwaRegistrar`).
  - `src/components/features/<domain>/`: Komponen spesifik fitur bisnis (misal: `features/akun/`, `features/marketplace/`, `features/pesanan/`).
- **`src/types/`** — *Single Source of Truth untuk TypeScript*
  - Semua DTO, interface props bersama, dan tipe domain diletakkan di sini.
  - Dilarang menduplikasi definisi `interface` yang sama di `page.tsx` dan file komponen.
- **`src/constants/`** — *Data & Konfigurasi Statis*
  - Simpan mapping statis (seperti `ROLE_META`, `REGISTER_ROLES`, label status order, opsi filter) di sini, bukan di dalam file komponen UI.
- **`src/lib/`** — *Utilitas & Konfigurasi Infrastruktur*
  - Khusus helper murni dan inisialisasi client (`prisma.ts`, `session.ts`, `format.ts`).
- **`docs/`** — *Dokumentasi Proyek*
  - File dokumentasi (seperti `mvp.md`, `user-flows.md`, guidelines, PDF) diletakkan di `docs/` agar root folder bersih khusus file konfigurasi.

## 2. Ukuran File & Modularitas

- Targetkan setiap file komponen maksimal **150–200 baris**.
- Jika sebuah komponen menangani lebih dari satu peran, tab, atau view (contoh: guest, supplier, artisan, admin), wajib dipecah menjadi sub-komponen terpisah di folder `features/<domain>/` yang sama.
- Pisahkan logika form atau state yang kompleks ke custom hook (`use*.ts`) atau helper terpisah agar JSX tetap bersih dan mudah dibaca.

## 3. Konvensi Penamaan

- **Komponen React:** `PascalCase.tsx` (contoh: `ScrapFabricCard.tsx`, `SupplierDashboard.tsx`).
- **Service, Utility, Constants, Types:** `camelCase.ts` atau `kebab-case.ts` secara konsisten; gunakan suffix yang jelas untuk service (`*.service.ts`).
- **Route URL (`src/app/`):** Gunakan Bahasa Indonesia sesuai URL aplikasi (`/akun`, `/pesanan`, `/katalog/kain`, `/katalog/rework`).
- **Kode Internal:** Gunakan Bahasa Inggris yang konsisten dan deskriptif untuk nama komponen, fungsi, variabel, dan tipe.

## 4. Import & Type Safety

- Selalu gunakan path alias `@/*` untuk import lintas folder.
- Hindari penggunaan `any`; pastikan tipe data antar layer (`service` -> `page.tsx` -> `Client Component`) terhubung melalui tipe dari `src/types/` atau inferred return type dari service.
