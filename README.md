# FABRIC LOOP

**Connecting Textile Waste to Creative Value**  
Platform digital ekonomi sirkular yang mempertemukan **Pemasok kain sisa produksi**, **Pengrajin rework**, dan **Konsumen** dalam satu ekosistem terintegrasi *(Wilayah pilot awal: Tasikmalaya – Yogyakarta – Jakarta)*.

---

## Fitur Utama per Peran

* **Pemasok Kain (`SUPPLIER`):**
  * Unggah, edit, hapus, dan kelola stok lot kain sisa lengkap dengan komposisi serat, grade kondisi (`Grade A - Export`, `Natural Dye`, `Grade B`, `Grade C`), serta catatan kondisi jujur (`/akun/pemasok`).
  * Terima, proses, dan kirim pesanan kain sisa masuk langsung di dalam aplikasi.
* **Pengrajin Rework (`ARTISAN`):**
  * Mencari dan memesan bahan baku kain sisa dari pemasok terverifikasi (`/katalog/kain`).
  * Unggah, edit, hapus, dan kelola karya rework dengan transparansi bahan baku asal serta estimasi *Eco-Impact* (`/akun/pengrajin`).
* **Konsumen (`CONSUMER`):**
  * Menjelajahi katalog produk rework (`/katalog/rework`), melihat profil pengrajin (`/profil/[id]`), dan melakukan pemesanan *in-app* (wajib login, mendukung alamat akun & opsi lokasi GPS / Google Maps).
  * Melacak status pesanan (`PENDING` → `PROCESSING` → `SHIPPED` → `COMPLETED`) dan memberikan ulasan (`/pesanan`).
* **Admin Ekosistem (`ADMIN`):**
  * Panel khusus (`/akun/admin`) dengan navigasi *back-office* terpisah (`AdminBottomNav`) untuk memantau 7 KPI Pilot, sebaran wilayah, verifikasi mitra (`✓`), moderasi kelayakan listing, dan pengawasan transaksi/sengketa.
* **Direktori Komunitas (`/cari`):**
  * Pencarian terpadu untuk menemukan **Pemasok**, **Pengrajin**, dan **Konsumen** beserta profil publik masing-masing (`/profil/[id]`).

---

## Tech Stack

* **Framework:** Next.js 15 (App Router) & React 19
* **Bahasa:** TypeScript
* **Styling:** Tailwind CSS v4 (`Clash Display` + `Space Grotesk`)
* **Database & ORM:** PostgreSQL (Neon) + Prisma ORM (`@prisma/client`)
* **Autentikasi:** `bcryptjs` + HTTP-only Signed Cookie (`HMAC-SHA256`)
* **Ikon:** `lucide-react`

---

## Menjalankan Secara Lokal

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Konfigurasi `.env`:**
   Salin `.env.example` menjadi `.env`, lalu isi kredensial PostgreSQL (Neon) dan `SESSION_SECRET`:
   ```env
   DATABASE_URL="postgresql://..."
   DIRECT_URL="postgresql://..."
   SESSION_SECRET="isi-string-rahasia-acak"
   ```

3. **Sinkronisasi Schema & Seed Data Awal:**
   ```bash
   npx prisma generate
   npm run db:push
   npm run db:seed
   ```

4. **Jalankan Development Server:**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## Akun Demo (Seed MVP)

Seluruh akun seed menggunakan kata sandi **`fabricloop123`**:

| Peran | Email |
| :--- | :--- |
| **Pemasok (Tasikmalaya)** | `supplier.tasik@fabricloop.id` |
| **Pemasok (Jakarta)** | `garmen.jakarta@fabricloop.id` |
| **Pengrajin (Yogyakarta)** | `stitchup@fabricloop.id` |
| **Konsumen (Jakarta)** | `konsumen@fabricloop.id` |
| **Admin** | `admin@fabricloop.id` |

---

## Deploy ke Vercel

1. Hubungkan repository GitHub ke [Vercel](https://vercel.com).
2. Tambahkan Environment Variables: `DATABASE_URL`, `DIRECT_URL`, dan `SESSION_SECRET`.
3. Klik **Deploy** (`postinstall` akan otomatis menjalankan `prisma generate`).
