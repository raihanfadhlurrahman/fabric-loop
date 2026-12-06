# FABRIC LOOP — Logic Flow & User Journey Lengkap (MVP)

Dokumen ini mendefinisikan alur logika bisnis, rute aplikasi, transisi status data, dan aturan validasi untuk keempat peran (*role*) di ekosistem **Fabric Loop** berdasarkan [mvp.md](file:///c:/Fabricloop/mvp.md) dan [ui-ux-guidelines.md](file:///c:/Fabricloop/ui-ux-guidelines.md).

---

## 0. Siklus Nilai Ekosistem & Arsitektur State

```mermaid
flowchart LR
    S["Pemasok (B2B Seller)"] -- "Unggah Kain Sisa" --> DB1["Katalog Kain B2B (/katalog/kain)"]
    DB1 -- "Cari, Filter & Beli" --> A["Pengrajin (B2B Buyer & B2C Seller)"]
    A -- "Olah Jadi Produk Baru & Unggah" --> DB2["Katalog Rework B2C (/katalog/rework)"]
    DB2 -- "Cari, Pesan & Ulas" --> C["Konsumen (B2C Buyer)"]
    AD["Admin"] -- "Verifikasi Akun, Moderasi Listing & Pantau KPI" --> DB1
    AD --> DB2
```

### Siklus Status Pesanan (`Order.status`)
Berlaku seragam untuk pesanan **B2B** (kain sisa) maupun **B2C** (produk rework):

```mermaid
stateDiagram-v2
    [*] --> PENDING: Pembeli klik "Pesan Sekarang" (In-App Checkout)
    PENDING --> PROCESSING: Penjual konfirmasi stok & pesanan diterima
    PENDING --> CANCELLED: Pembeli/Penjual membatalkan (stok tetap)
    PROCESSING --> SHIPPED: Pembeli bayar & Penjual kirim barang
    SHIPPED --> COMPLETED: Pembeli konfirmasi diterima (Komisi tercatat)
    COMPLETED --> [*]
```

**Aturan Stok & Proteksi Transaksi In-App:**
- Seluruh proses pemesanan, konfirmasi, dan komunikasi dilakukan **di dalam aplikasi** (tanpa pengalihan ke WhatsApp/pihak luar) agar tidak terjadi transaksi di luar platform (*platform leakage*) dan komisi transaksi tetap tercatat.
- Saat order berstatus `PENDING` (pesanan diajukan di app), stok divalidasi `stock >= quantity`.
- Saat penjual mengubah status menjadi `PROCESSING`, sistem mengurangi `stock` secara atomik (`stock = stock - quantity`).
- Jika `stock === 0`, status listing otomatis berubah menjadi `INACTIVE` (atau tampil badge `"Stok Habis"`).
- Jika order dibatalkan (`CANCELLED`) dari status `PROCESSING`, stok dikembalikan (`stock = stock + quantity`).

---

## 1. Role: Konsumen (B2C Buyer)

**Tujuan Utama:** Menemukan produk fashion/kriya hasil rework dari pengrajin lokal, memverifikasi keaslian bahan & pengrajin, memesan via WhatsApp, dan mengonfirmasi penerimaan barang.

### 1.1 Diagram Alur Konsumen

```mermaid
flowchart TD
    C0["Buka PWA (/)"] --> C1{"Status Sesi?"}
    C1 -- "Guest" --> C2["Jelajah Home & Hub (Toggle B2C)"]
    C1 -- "Login (Konsumen)" --> C2

    C2 --> C3["Masuk Reworked Catalog (/katalog/rework)"]
    C3 --> C4["Filter Kategori (Jaket, Tas & Tote, Aksesori) / Search"]
    C4 --> C5["Buka Detail Produk (/katalog/rework/[id])"]

    C5 --> C6{"Aksi Konsumen?"}
    C6 -- "Cek Pengrajin" --> C7["Profil Pengrajin (/pengrajin/[id])"]
    C7 --> C5

    C6 -- "Pesan Produk" --> C8["Atur Jumlah (QuantityStepper, 1..stok)"]
    C8 --> C9["Klik 'Pesan Sekarang' (In-App Checkout)"]
    C9 --> C10{"Data Pembeli Lengkap?"}
    C10 -- "Guest" --> C11["Modal Input Nama, Kota/Alamat & Catatan / Login"]
    C10 -- "Sudah Login" --> C12["POST /api/orders (status: PENDING)"]
    C11 --> C12

    C12 --> C13["Masuk Halaman Pesanan (/pesanan) + Chat In-App"]
    C13 --> C14["Pantau Status: PENDING -> PROCESSING -> SHIPPED"]
    C14 --> C15{"Status == SHIPPED?"}
    C15 -- "Ya" --> C16["Klik 'Pesanan Diterima' -> COMPLETED"]
    C16 --> C17["Isi Rating & Ulasan (Opsional)"]
```

### 1.2 Aturan Logika & Validasi Konsumen
- **Guest Browsing:** Konsumen dapat menjelajah Home, Katalog Rework, dan Detail Produk tanpa login.
- **In-App Checkout:** Wajib mengisi `buyerName` + alamat/kota tujuan (atau auto-fill dari `buyerId` sesi login) sebelum `POST /api/orders` menyimpan pesanan.
- **Komunikasi & Pelacakan In-App:** Setelah pesanan dibuat, seluruh negosiasi ongkir/catatan dan pembaruan status berlangsung langsung di halaman `/pesanan` di dalam aplikasi.

---

## 2. Role: Pengrajin (Artisan — Dual Role B2B Buyer & B2C Seller)

**Tujuan Utama:**
1. **Sisi Hulu (B2B Buyer):** Mencari dan membeli bahan baku kain sisa sesuai spesifikasi (jenis, warna, grade, lokasi) dari Pemasok.
2. **Sisi Hilir (B2C Seller):** Mengolah kain menjadi produk rework, mengelola profil/portofolio toko, mengunggah produk rework, dan memproses pesanan Konsumen.

### 2.1 Diagram Alur Pengrajin

```mermaid
flowchart TD
    A0["Login sebagai Pengrajin (/akun)"] --> A1{"Pilih Aktivitas?"}

    %% Alur Hulu: Beli Kain Sisa (B2B)
    A1 -- "1. Cari Bahan Baku (B2B)" --> A2["Buka Scrap Fabric Catalog (/katalog/kain)"]
    A2 --> A3["Filter Jenis, Warna, Grade (A/B/C), Kota"]
    A3 --> A4["Detail Kain (/katalog/kain/[id])"]
    A4 --> A5["Atur Qty (kg/m) & Klik 'Pesan Sekarang' (In-App)"]
    A5 --> A6["POST /api/orders (B2B, PENDING) -> Konfirmasi & Chat di /pesanan"]
    A6 --> A7["Terima Kain -> Konfirmasi Selesai di /pesanan"]

    %% Alur Hilir: Jual Produk Rework (B2C)
    A1 -- "2. Kelola Toko & Karya (B2C)" --> B1["Dashboard Pengrajin (/akun/pengrajin)"]
    B1 --> B2["Lengkapi Bio & Portofolio Toko"]
    B1 --> B3["Unggah Produk Rework (Form B2C)"]
    B3 --> B4["Validasi: Foto, Nama, Kategori, Bahan Asal, Ukuran, Harga, Stok"]
    B4 --> B5["Simpan Listing (status: ACTIVE / PENDING moderasi)"]

    B1 --> B6["Kelola Pesanan Masuk (/pesanan)"]
    B6 --> B7{"Aksi Pesanan B2C"}
    B7 -- "Terima Order" --> B8["Ubah Status -> PROCESSING (Kurangi Stok)"]
    B8 --> B9["Kirim Barang -> Ubah Status -> SHIPPED"]
    B7 -- "Tolak / Stok Habis" --> B10["Ubah Status -> CANCELLED"]
```

### 2.2 Aturan Logika & Validasi Pengrajin
- **Transparansi Bahan Baku:** Saat mengunggah produk rework (`ReworkProduct`), pengrajin wajib mengisi kolom `materials` (misal: *"Upcycled Export Denim & Katun Perca"*) dan estimasi `ecoImpactKg` untuk ditampilkan pada `EcoImpactBadge`.
- **Style Badge:** Pengrajin memilih salah satu kategori gaya (`Artisan`, `Pilihan`, `Playful`, `Visual Badge`) sesuai `ui-ux-guidelines.md`.
- **Stok Produk Rework:** Produk rework umumnya bersifat *limited/one-of-a-kind* (stok kecil `1–15 pcs`). Saat stok menyentuh `0`, tombol CTA otomatis terkunci menjadi `"Stok Habis"`.

---

## 3. Role: Pemasok (Supplier — B2B Seller)

**Tujuan Utama:** Menyalurkan kain sisa produksi yang masih layak pakai dari pabrik/CV/konveksi kepada pengrajin dengan informasi spesifikasi yang jujur dan terstruktur.

### 3.1 Diagram Alur Pemasok

```mermaid
flowchart TD
    S0["Daftar / Login sebagai Pemasok"] --> S1{"Status Verifikasi?"}
    S1 -- "Belum Terverifikasi" --> S2["Lengkapi Profil Usaha (Nama CV/Pabrik, Kota, Kontak Internal)"]
    S2 --> S3["Tunggu Verifikasi Admin (isVerified = true)"]
    S1 -- "Terverifikasi (✓)" --> S4["Dashboard Pemasok (/akun/pemasok)"]

    S4 --> S5["Klik 'Unggah Kain Sisa'"]
    S5 --> S6["Isi Spesifikasi Tekstil: Foto, Jenis, Komposisi, Warna, Lebar, Berat/Panjang"]
    S6 --> S7["Pilih Grade Kondisi (Grade A - Export / Natural Dye / Grade B / Grade C)"]
    S7 --> S8["Isi Catatan Cacat (Wajib Jujur) & Harga per kg/m + Stok"]
    S8 --> S9["Submit Listing -> Tersimpan di FabricListing"]

    S4 --> S10["Pantau Pesanan Masuk B2B (/pesanan)"]
    S10 --> S11{"Terima Pesanan & Sepakati Ongkir In-App?"}
    S11 -- "Ya, Proses" --> S12["Update Status -> PROCESSING (Stok Berkurang)"]
    S12 --> S13["Update Status -> SHIPPED (Antarkota/Ekspedisi)"]
    S11 -- "Batal" --> S14["Update Status -> CANCELLED"]
```

### 3.2 Aturan Logika & Validasi Pemasok
- **Kelayakan Material:** Kain yang kotor, terkontaminasi bahan kimia berbahaya, atau tidak layak olah tidak diizinkan tayang (dapat ditolak oleh Admin).
- **Wajib Catatan Kondisi (`defectNote`):** Untuk Grade B/C atau potongan sisa ujung roll, pemasok harus menuliskan kondisi nyata (misal: *"Potongan 1–2m, ada sedikit lipatan, bebas noda"*).
- **Badge Terverifikasi (`✓`):** Hanya muncul pada `ScrapFabricCard` dan `SupplierIdentityCard` jika `user.isVerified === true` (disetujui Admin).

---

## 4. Role: Admin (Moderator & Pilot KPI Monitor)

**Tujuan Utama:** Menjaga kualitas dan kepercayaan pasar dua sisi (moderasi listing, verifikasi pemasok/pengrajin) serta memantau KPI uji coba awal (Tasikmalaya – Yogyakarta – Jakarta).

### 4.1 Diagram Alur Admin

```mermaid
flowchart TD
    AD0["Login sebagai Admin (/akun/admin)"] --> AD1["Ringkasan KPI Pilot"]
    AD1 --> AD2["Pilih Modul Moderasi"]

    AD2 -- "1. Verifikasi Pengguna" --> V1["Daftar Pemasok & Pengrajin Baru"]
    V1 --> V2{"Data Usaha & Kontak Valid?"}
    V2 -- "Ya" --> V3["Set isVerified = true (Tampil Centang Hijau ✓)"]
    V2 -- "Tidak" --> V4["Minta Perbaikan / Nonaktifkan"]

    AD2 -- "2. Moderasi Listing Kain & Rework" --> M1["Daftar Listing (PENDING / Dilaporkan)"]
    M1 --> M2{"Foto Jelas & Deskripsi Jujur?"}
    M2 -- "Layak" --> M3["Set status = ACTIVE"]
    M2 -- "Tidak Layak / Cacat Berat" --> M4["Set status = INACTIVE + Catatan"]

    AD2 -- "3. Pantau Transaksi & KPI" --> K1["Tabel Order B2B & B2C"]
    K1 --> K2["Hitung KPI: Pemasok Aktif, Pengrajin Aktif, Volume kg, GMV, Conversion Rate"]
```

### 4.2 Metrik KPI yang Dihitung Sistem (dari `mvp.md`)
- **Jumlah Pemasok Aktif:** `COUNT(User WHERE role='SUPPLIER' AND has ACTIVE FabricListing)`
- **Jumlah Listing Kain:** `COUNT(FabricListing WHERE status='ACTIVE')`
- **Jumlah Pengrajin Aktif:** `COUNT(User WHERE role='ARTISAN' AND (has Order OR has ReworkProduct))`
- **Conversion Rate:** `(COUNT(Order WHERE status='COMPLETED') / COUNT(Order)) * 100%`
- **Volume Material Terjual (kg/m):** `SUM(Order.quantity WHERE marketplaceType='B2B' AND status IN ('PROCESSING','SHIPPED','COMPLETED'))`
- **GMV (Gross Merchandise Value):** `SUM(Order.total WHERE status IN ('PROCESSING','SHIPPED','COMPLETED'))`
- **Produk Rework Terjual:** `SUM(Order.quantity WHERE marketplaceType='B2C' AND status IN ('PROCESSING','SHIPPED','COMPLETED'))`

---

## 5. Ringkasan Route & API yang Perlu Dilengkapi untuk Flow Penuh

| Route / Endpoint | Peran | Fungsi |
| :--- | :--- | :--- |
| `/auth/login` & `/auth/register` | Semua | Login & registrasi dengan `RoleSelectorCard` (`SUPPLIER`, `ARTISAN`, `CONSUMER`) + cookie sesi. |
| `/pengrajin/[id]` | Konsumen | Halaman *Artisan Identity Hub* (bio studio, kota, daftar seluruh produk rework milik pengrajin). |
| `/akun/pemasok` | Pemasok | Form unggah/edit `FabricListing`, kelola stok, dan daftar pesanan B2B masuk. |
| `/akun/pengrajin` | Pengrajin | Form unggah/edit `ReworkProduct`, edit profil toko, dan daftar pesanan B2C masuk. |
| `/akun/admin` | Admin | Verifikasi pemasok (`isVerified`), moderasi listing (`ACTIVE`/`INACTIVE`), dan dashboard KPI pilot. |
| `PATCH /api/orders/[id]` | Penjual & Pembeli | Update status pesanan (`PROCESSING`, `SHIPPED`, `COMPLETED`, `CANCELLED`) beserta logika potong/kembalikan stok otomatis. |
| `POST /api/reviews` | Pembeli | Simpan rating (`1–5`) dan komentar setelah pesanan berstatus `COMPLETED`. |
