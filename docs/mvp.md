Berikut adalah transkrip lengkap seluruh isi dokumen **"Penjelasan FABRIC LOOP untuk Kolaborator Informatika"** yang dapat Anda salin langsung:

---

### **FABRIC LOOP**
**Connecting Textile Waste to Creative Value**  
**PLATFORM DIGITAL EKONOMI SIRKULAR**  
**Marketplace kain sisa produksi dan produk hasil rework dalam satu ekosistem.**

Dokumen ini dibuat untuk menjelaskan ide bisnis kepada rekan kolaborator dari bidang Informatika. Fokus pembahasan mencakup masalah yang ingin diselesaikan, alur pengguna, fitur aplikasi, kebutuhan sistem, pembagian peran Rekayasa Tekstil dan Informatika, serta rencana MVP.

| Wilayah awal | Material | Model platform |
| :--- | :--- | :--- |
| Tasikmalaya – Yogyakarta – Jakarta | Berbagai kain sisa yang masih layak digunakan | Marketplace yang mempertemukan pemasok dan pembeli |

*(Sumber ringkasan awal:)*

---

#### **Tujuan Diskusi**
Menyamakan pemahaman antara anggota tim Rekayasa Tekstil dan Informatika sebelum menentukan fitur, desain sistem, teknologi, dan ruang lingkup pengembangan aplikasi.

---

### **1. Gambaran Singkat Ide Bisnis**
FABRIC LOOP adalah platform digital yang mempertemukan pemilik kain sisa produksi dengan pengrajin atau pelaku usaha rework yang membutuhkan bahan baku. Platform juga menyediakan etalase untuk memasarkan produk jadi hasil rework kepada konsumen.

Sederhananya, Fabric Loop menghubungkan tiga pihak:
* **PEMASOK (Pabrik, CV, konveksi, rumah produksi):** Mengunggah kain sisa yang masih layak pakai beserta detail stok dan harga.
* **PENGRAJIN (Pelaku rework, UMKM, penjahit, brand kecil):** Mencari dan membeli kain, lalu mengolahnya menjadi produk baru.
* **PEMBELI PRODUK (Konsumen dan pelaku usaha):** Menemukan dan membeli produk hasil rework.

#### **Contoh kasus yang ingin difasilitasi:**
* Pemasok di Tasikmalaya memiliki kain sisa produksi dan ingin menjualnya.
* Pengrajin di Yogyakarta atau Jakarta membutuhkan kain dengan jenis, warna, ukuran, dan harga tertentu.
* Fabric Loop menampilkan katalog kain agar pengrajin dapat menemukan pemasok dan melakukan pemesanan.
* Setelah kain diolah, pengrajin dapat mengunggah tas, pakaian, aksesori, atau produk lain ke etalase produk rework.

**Inti nilai bisnis:** memperpendek jarak informasi antara pemilik kain sisa, pengguna bahan baku, dan pembeli produk hasil olahan.

---

### **2. Masalah yang Ingin Diselesaikan**
* **Dari sisi pemasok:** kain sisa yang masih bernilai guna belum selalu memiliki saluran penjualan yang tepat.
* **Dari sisi pengrajin:** mencari bahan baku sesuai spesifikasi bisa memerlukan waktu, jaringan, dan biaya pengadaan.
* **Dari sisi konsumen:** produk rework tersebar di banyak kanal sehingga sulit ditemukan dalam satu tempat.
* **Dari sisi ekosistem:** belum ada alur digital khusus yang menghubungkan penawaran bahan baku dengan permintaan pengrajin dan pasar produk akhirnya.

Fokus awal Fabric Loop adalah kain sisa yang masih dapat dipakai atau diolah kembali, sedangkan material yang kotor, terkontaminasi, atau tidak aman tidak otomatis diterima.

---

### **3. Cara Kerja Aplikasi**
Aplikasi memiliki dua marketplace yang saling terhubung: marketplace kain sisa dan marketplace produk rework.

#### **A. Alur jual beli kain sisa (B2B)**
1. **Pemasok daftar:** Membuat akun sebagai pabrik/CV/rumah produksi.
2. **Unggah kain:** Mengisi foto, jenis kain, ukuran, jumlah, kondisi, lokasi, dan harga.
3. **Pengrajin mencari:** Memakai filter untuk menemukan kain sesuai kebutuhan.
4. **Transaksi:** Pengrajin menghubungi atau memesan pemasok melalui aplikasi.
5. **Pengiriman:** Pemasok dan pembeli menyepakati pengiriman; status pesanan diperbarui.
6. **Selesai & ulasan:** Pembeli mengonfirmasi penerimaan dan memberi rating.

#### **B. Alur jual beli produk hasil rework (B2C)**
* Pengrajin membuat profil toko atau portofolio.
* Pengrajin mengunggah foto produk, nama, deskripsi, bahan, ukuran, harga, dan stok.
* Konsumen menelusuri katalog, melihat detail produk, lalu melakukan pemesanan.
* Pengrajin memproses pesanan dan memperbarui status pengiriman.
* Konsumen menerima produk dan dapat memberikan ulasan.

#### **C. Alur nilai material**
Kain sisa dari pemasok → dibeli pengrajin → diolah menjadi produk rework → dipasarkan kembali kepada konsumen. Ini merupakan siklus nilai yang ingin difasilitasi, bukan berarti semua kain yang terjual pasti berubah menjadi produk baru atau seluruh limbah tekstil otomatis teratasi.

---

### **4. Fitur Aplikasi yang Disarankan**

| Fitur | Fungsi utama | Prioritas |
| :--- | :--- | :--- |
| **Registrasi & role pengguna** | Akun pemasok, pengrajin, konsumen, dan admin | MVP |
| **Katalog kain sisa** | Daftar kain dengan foto dan detail material | MVP |
| **Filter pencarian kain** | Filter jenis kain, warna, ukuran, jumlah, harga, dan lokasi | MVP |
| **Detail produk kain** | Kondisi, stok, asal pemasok, harga, dan keterangan material | MVP |
| **Kontak/pemesanan** | Pembeli mengirim permintaan atau memesan kain | MVP |
| **Katalog produk rework** | Etalase produk jadi yang dibuat pengrajin | MVP |
| **Profil pengrajin** | Menampilkan identitas usaha dan hasil karya | MVP/Lanjutan |
| **Rating & ulasan** | Membangun kepercayaan terhadap pemasok dan penjual | Lanjutan |
| **Pembayaran terintegrasi** | Pembayaran di dalam aplikasi melalui payment gateway | Lanjutan |
| **Pelacakan pengiriman** | Status pengiriman dari mitra logistik | Lanjutan |
| **Smart matching** | Rekomendasi stok kain berdasarkan kebutuhan pengrajin | Lanjutan |

*(Tabel fitur disarikan dari:)*

---

### **5. Bagian yang Menjadi Tanggung Jawab Informatika**
Peran Informatika adalah menerjemahkan kebutuhan bisnis menjadi sistem aplikasi yang dapat digunakan, aman, dan dapat dikembangkan, dengan fokus membangun alur data dan transaksi.

#### **Modul sistem yang perlu dirancang:**
* **User & access:** Registrasi/login, profil, role-based access (pemasok, pengrajin, konsumen, admin).
* **Product/catalog:** CRUD katalog kain dan produk rework, foto, kategori, stok, harga, status aktif/nonaktif.
* **Search & filter:** Pencarian kata kunci dan filter berdasarkan atribut kain/produk.
* **Order management:** Permintaan/pemesanan, status pesanan, riwayat transaksi, pembatalan, konfirmasi.
* **Communication:** Kontak penjual atau fitur pesan sederhana; bisa dimulai dengan tautan kontak yang disetujui pengguna.
* **Admin dashboard:** Moderasi akun dan listing, laporan produk, kategori, serta pemantauan transaksi.
* **Analytics:** Data listing, transaksi, material terjual, pengguna aktif, dan produk rework terjual.

#### **Contoh struktur data utama (rancangan awal entitas):**
* **User:** `user_id`, `nama`, `email`, `password_hash`, `role`, `nomor_telepon`, `kota`, `status_verifikasi`.
* **FabricListing:** `fabric_id`, `seller_id`, `jenis kain`, `komposisi`, `warna`, `lebar`, `panjang/berat`, `kondisi`, `harga`, `stok`, `foto`, `lokasi`, `status`.
* **ReworkProduct:** `product_id`, `artisan_id`, `nama produk`, `kategori`, `deskripsi`, `bahan`, `ukuran`, `harga`, `stok`, `foto`, `status`.
* **Order:** `order_id`, `buyer_id`, `seller_id`, `item_id`, `kuantitas`, `subtotal`, `ongkir`, `total`, `status`, `created_at`.
* **Review:** `review_id`, `order_id`, `reviewer_id`, `rating`, `komentar`, `created_at`.

*Catatan: Struktur ini merupakan rancangan awal dan perlu disesuaikan setelah alur transaksi dan kebutuhan aplikasi disepakati.*

---

### **6. Gambaran Arsitektur Aplikasi**
* **FRONTEND:** Web responsif atau aplikasi mobile (antarmuka pengguna dan katalog).  
  *(terhubung via API / HTTPS)*
* **BACKEND / APPLICATION SERVER:** Autentikasi, logika bisnis, katalog, pesanan, dan hak akses.
* **PENYIMPANAN DATA:**
  * **DATABASE:** Menyimpan data user, kain, produk, pesanan, dan ulasan.
  * **FILE / OBJECT STORAGE:** Menyimpan foto kain dan foto produk.

Teknologi tidak harus ditentukan sekarang; tim dapat memilih stack yang paling dikuasai dengan prioritas awal kestabilan sistem dan pengujian alur utama.

---

### **7. Bagian Rekayasa Tekstil**
* Menyusun kategori kain: katun, polyester, rayon, denim, rajut, tenun, dan campuran.
* Menentukan atribut material: komposisi serat jika diketahui, lebar, panjang/berat, warna, kondisi, cacat, dan kegunaan yang disarankan.
* Membuat panduan foto dan deskripsi agar pemasok memberikan informasi yang konsisten.
* Menyusun klasifikasi kondisi material, misalnya Grade A, B, dan C setelah standar divalidasi.
* Mengidentifikasi kemungkinan pemanfaatan kain berdasarkan karakteristik material dan kebutuhan pengrajin.
* Melakukan survei ke pemasok dan pengrajin serta memvalidasi kebutuhan pasar.

---

### **8. Ruang Lingkup MVP (Versi Pertama)**
Prinsipnya tidak membangun seluruh fitur sekaligus, melainkan menguji apakah pemasok mau mengunggah kain dan pengrajin mau mencari serta membeli melalui platform.

| Termasuk MVP | Belum perlu di versi pertama |
| :--- | :--- |
| Registrasi/login dan tiga role pengguna | Rekomendasi AI atau machine learning |
| Unggah dan edit listing kain | Blockchain atau tokenisasi material |
| Foto, spesifikasi, stok, harga, dan lokasi | Aplikasi native Android dan iOS sekaligus jika sumber daya terbatas |
| Pencarian dan filter kain | Payment gateway kompleks dan escrow mandiri |
| Katalog produk rework | Integrasi otomatis banyak perusahaan logistik |
| Kontak/pemesanan sederhana dan status pesanan | Pelacakan rantai pasok penuh secara otomatis |
| Dashboard admin sederhana | Fitur sosial yang tidak mendukung transaksi inti |

*(Sumber tabel MVP:)*

#### **Target hasil MVP:**
* Pemasok berhasil membuat akun dan mengunggah listing kain.
* Pengrajin berhasil menemukan kain dengan filter dan menghubungi pemasok.
* Pengrajin dapat mengunggah produk rework dan konsumen dapat melihat katalog.
* Admin dapat memoderasi listing dan melihat data transaksi dasar.

---

### **9. Pembagian Peran Tim**

| Rekayasa Tekstil | Informatika | Dikerjakan Bersama |
| :--- | :--- | :--- |
| Validasi material dan kategori kain; standar kondisi; survei pemasok/pengrajin; model bisnis dan operasional. | Analisis kebutuhan sistem; UI/UX; database; frontend/backend; autentikasi; keamanan; pengujian aplikasi. | Menentukan MVP; memetakan user journey; menguji prototype; mengevaluasi pengalaman pengguna; menyusun roadmap. |

*(Sumber pembagian peran:)*

---

### **10. Model Bisnis dan Indikator Keberhasilan**
Platform dapat memperoleh pendapatan dari komisi transaksi kain dan produk rework, dengan biaya rendah pada tahap awal untuk menarik pengguna.

#### **Sumber Pendapatan:**
* **Komisi transaksi kain:** Persentase dari transaksi kain yang berhasil melalui platform.
* **Komisi produk rework:** Persentase dari transaksi produk jadi yang berhasil.
* **Promosi/featured listing:** Biaya opsional untuk menampilkan listing lebih menonjol.
* **Akun premium (tahap lanjut):** Fitur tambahan untuk penjual dengan kebutuhan katalog atau analitik lebih besar.

#### **KPI yang Perlu Dicatat Sejak Pilot:**
* **Jumlah pemasok aktif:** Pemasok yang memiliki listing kain aktif dan dapat dihubungi.
* **Jumlah listing kain:** Jumlah lot kain yang tersedia beserta kelengkapan informasinya.
* **Jumlah pengrajin aktif:** Pengrajin yang mencari, menghubungi pemasok, atau bertransaksi.
* **Conversion rate:** Persentase kontak/permintaan yang berubah menjadi transaksi.
* **Volume material terjual:** Kilogram atau meter kain sisa yang berhasil diperdagangkan.
* **GMV:** Total nilai transaksi melalui platform (bukan pendapatan bersih platform).
* **Produk rework terjual:** Jumlah produk akhir yang berhasil dibeli konsumen.

---

### **11. Risiko dan Hal yang Harus Diantisipasi**
* **Kualitas kain:** Foto dan deskripsi harus jujur; sediakan kategori kondisi dan kebijakan komplain.
* **Stok berubah:** Pemasok perlu memperbarui jumlah stok dan menonaktifkan listing yang sudah habis.
* **Pengiriman antarkota:** Ongkir dapat membuat transaksi tidak ekonomis; tampilkan lokasi dan estimasi ongkir sejak awal.
* **Transaksi di luar aplikasi:** Bangun manfaat transaksi di platform melalui riwayat, ulasan, dan perlindungan pengguna.
* **Kepercayaan:** Lakukan verifikasi pemasok dan moderasi listing untuk mengurangi penipuan atau informasi keliru.
* **Pasar dua sisi:** Aplikasi perlu mendapatkan pemasok dan pengrajin secara bersamaan agar katalog dan permintaan saling terbentuk.

---

### **12. Rencana Uji Coba Awal**
Wilayah uji coba awal: **Tasikmalaya** (titik pemasok) serta **Yogyakarta dan Jakarta** (titik pengrajin dan pembeli produk rework).

| Tahap | Aktivitas | Output |
| :--- | :--- | :--- |
| **1. Validasi** | Wawancara pemasok dan pengrajin; kumpulkan contoh jenis kain dan kebutuhan pembeli. | Daftar kebutuhan, atribut kain, calon mitra. |
| **2. Desain** | Buat user journey, wireframe, prototype UI, dan rancangan database. | Prototype yang dapat diuji. |
| **3. MVP** | Bangun registrasi, listing, pencarian, katalog rework, dan pemesanan dasar. | Aplikasi versi awal. |
| **4. Pilot** | Uji dengan pemasok dan pengrajin terbatas di tiga wilayah. | Data penggunaan dan transaksi nyata. |
| **5. Evaluasi** | Perbaiki fitur berdasarkan kendala dan metrik pilot. | Keputusan pengembangan berikutnya. |

*(Sumber tahapan uji coba:)*

---

### **13. Pertanyaan untuk Didiskusikan Bersama Rekan Informatika**
* Apakah versi pertama lebih realistis dibuat sebagai web responsif atau aplikasi mobile?
* Apakah transaksi awal dilakukan melalui pemesanan sederhana atau langsung menggunakan payment gateway?
* Data apa saja yang wajib diisi pemasok agar pengrajin dapat menilai kain dengan benar?
* Bagaimana membedakan role pemasok, pengrajin, konsumen, dan admin dalam sistem?
* Bagaimana sistem mengelola stok agar tidak terjadi pemesanan kain yang sudah habis?
* Apa fitur inti yang dapat diselesaikan tim dalam waktu dan sumber daya tersedia?

---

### **14. Keputusan Awal yang Disarankan & Penutup**
* **Fokus wilayah:** Tasikmalaya – Yogyakarta – Jakarta.
* **Material:** Semua kain sisa yang masih layak digunakan; kategori dan kondisi harus dijelaskan.
* **Model:** Marketplace yang mempertemukan pemasok dan pembeli secara langsung, dengan katalog produk rework.
* **Teknologi MVP:** Akun multi-role, katalog, filter, listing, pemesanan/kontak, dan dashboard admin.
* **Fitur lanjutan:** Smart matching, pembayaran terintegrasi, tracking, analitik, dan material passport.

#### **Penutup**
Fabric Loop akan berhasil bukan karena memiliki fitur paling banyak, tetapi karena mampu menyelesaikan proses yang benar-benar dibutuhkan: pemasok dapat menawarkan kain sisa dengan informasi yang jelas, pengrajin dapat menemukan material yang sesuai, dan produk hasil rework dapat menjangkau pembeli. Prioritas tim adalah memvalidasi alur tersebut dan membangun MVP yang sederhana tetapi dapat digunakan.

---

### **Lampiran. Catatan Data dan Referensi**
Dokumen ini merupakan bahan diskusi konsep dan rancangan awal aplikasi, bukan studi kelayakan final. Angka ukuran pasar yang belum divalidasi tidak digunakan sebagai klaim pasti.

#### **Data awal untuk penyusunan proposal:**
* BPS, Statistik Industri Mikro dan Kecil 2025 – untuk memetakan basis usaha tekstil dan pakaian jadi (Portal: https://www.bps.go.id/).
* BPS, Statistik Industri Besar dan Sedang 2023 – untuk memetakan perusahaan industri tekstil dan pakaian jadi (Portal: https://www.bps.go.id/).
* *Mapping Polyester Waste Stream and Recyclability: A Material Flow Analysis of Indonesia’s Textile and Clothing Industry* (2026), Recycling. DOI: 10.3390/recycling11030062.
* *Sustainable Entrepreneurship and Circularity: Stakeholder Collaboration in Textile SMEs in Indonesia* (2024) – relevan untuk hambatan bahan baku, kualitas, dan pemasaran UMKM tekstil.

#### **Catatan penggunaan data:**
* Jumlah perusahaan/UMKM bukan otomatis jumlah calon pengguna Fabric Loop.
* TAM, SAM, dan SOM harus dihitung berdasarkan definisi pasar, wilayah layanan, jumlah pemasok/pengrajin relevan, frekuensi transaksi, dan nilai transaksi yang didukung survei.
* Estimasi GMV berbeda dari pendapatan platform (pendapatan platform hanya komisi/layanan lain).
* Periksa kembali judul, tahun, penulis, DOI, dan angka statistik pada dokumen sumber aslinya sebelum proposal dikirim.

**Tagline:** *FABRIC LOOP — menghubungkan kain sisa, kreativitas pengrajin, dan nilai baru.*

---
