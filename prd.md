# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# U-MOVE - UMKM Movement & Opportunity for Various Experts

**Versi:** 1.2  
**Status:** Draft revisi  
**Tanggal:** 6 Desember 2026  
**Platform:** Web Application  
**Metode Pengembangan:** Prototype

> Dokumen ini merupakan spesifikasi kebutuhan produk, bukan laporan status implementasi. Status implementasi diverifikasi secara terpisah melalui pengujian dan laporan pengembangan. Acuan spesifikasi sistem adalah SRS U-MOVE v1.0 dan keputusan eksplisit pengguna.

---

## 1. Product Overview

### 1.1 Deskripsi Produk

U-MOVE (_UMKM Movement & Opportunity for Various Experts_) merupakan sistem informasi berbasis web yang dikembangkan untuk membantu pelaku Usaha Mikro, Kecil, dan Menengah (UMKM) mengidentifikasi kebutuhan pengembangan usaha, menentukan prioritas perbaikan, serta memperoleh rekomendasi tindakan dan layanan profesional yang sesuai.

Sistem juga menyediakan fasilitas bagi freelancer untuk memperkenalkan profil, keahlian, pengalaman, portofolio, dan layanan profesional yang ditawarkan. UMKM dapat menemukan freelancer, melihat informasi layanan, membuat postingan, mengajukan permintaan kolaborasi, dan menggunakan Workspace sederhana setelah kolaborasi disepakati.

U-MOVE mengintegrasikan proses _assessment_ kebutuhan usaha, analisis berbasis aturan (_rule-based_), rekomendasi tindakan, pencocokan layanan profesional, Temukan/feed, pengajuan permintaan kolaborasi, dan Workspace kolaborasi dalam satu sistem.

### 1.2 Product Vision

Membantu UMKM memahami kondisi dan kebutuhan pengembangan usahanya sebelum menentukan tindakan serta mencari bantuan profesional yang relevan.

### 1.3 Product Goals

1. Membantu UMKM mengidentifikasi kondisi dan kebutuhan pengembangan usaha melalui _assessment_.
2. Menyajikan hasil analisis yang menunjukkan aspek usaha yang membutuhkan perhatian dan prioritas pengembangan.
3. Memberikan rekomendasi tindakan pengembangan berdasarkan hasil analisis yang telah disetujui.
4. Memberikan rekomendasi kategori layanan profesional yang relevan dengan kebutuhan UMKM.
5. Memfasilitasi UMKM dan freelancer dalam berbagi informasi, promosi, kebutuhan, dan penawaran layanan melalui Temukan.
6. Memfasilitasi UMKM dalam menemukan freelancer dan mengajukan permintaan kolaborasi.
7. Memfasilitasi freelancer dalam memperkenalkan profil dan layanan profesional.
8. Menyediakan Workspace sederhana bagi UMKM dan freelancer yang telah menyepakati kolaborasi.
9. Menyediakan pengelolaan data dan aturan pendukung oleh Admin agar proses analisis dan rekomendasi dapat berjalan.

### 1.4 Target Users

| Pengguna   | Deskripsi                                                                                                                                |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Admin      | Pengelola sistem yang mengatur data pendukung assessment, aturan rekomendasi, kategori layanan, dan informasi akun pengguna.             |
| UMKM       | Pengguna utama yang melakukan assessment, melihat hasil analisis, memperoleh rekomendasi, mencari freelancer, membuat postingan, dan mengajukan kolaborasi. |
| Freelancer | Penyedia layanan profesional yang mengelola profil dan layanan, membuat postingan, serta menanggapi permintaan kolaborasi dari UMKM.     |

Admin untuk sementara dijalankan oleh tim pengembang sebagai Pengelola Sistem U-MOVE. Admin bukan pengguna UMKM dan tidak melakukan assessment sebagai pelaku usaha.

### 1.5 Prinsip Ruang Lingkup

1. Temukan merupakan satu halaman feed terpadu, bukan kumpulan halaman terpisah untuk setiap jenis postingan.
2. Workspace hanya tersedia setelah status kolaborasi tepat `Disepakati`.
3. Assessment tidak boleh menghasilkan skor, prioritas, atau rekomendasi dari aturan yang belum disetujui.
4. Data yang belum tersedia harus ditampilkan sebagai belum tersedia, bukan nilai nol atau kesimpulan negatif.
5. Fitur sosial seperti like, komentar, follow, bookmark, dan chat real-time tidak termasuk ruang lingkup kecuali ditambahkan melalui keputusan eksplisit.

---

## 2. Product Scope

### 2.1 In Scope

Fungsi yang termasuk dalam ruang lingkup pengembangan U-MOVE adalah:

- Autentikasi pengguna berdasarkan peran.
- Pengelolaan profil UMKM dan freelancer.
- Pengelolaan data pengguna oleh Admin.
- Pengisian _assessment_ kebutuhan usaha berdasarkan tujuh dimensi.
- Pemrosesan hasil _assessment_ menggunakan pendekatan _rule-based_ sesuai aturan yang disetujui.
- Penyimpanan snapshot hasil analisis saat assessment disubmit.
- Penyajian hasil analisis dan prioritas kebutuhan usaha.
- Penyajian rekomendasi tindakan pengembangan usaha.
- Penyajian rekomendasi kategori layanan profesional.
- Pencarian informasi freelancer dan layanan profesional.
- Temukan/feed terpadu untuk informasi/cerita usaha, promosi produk, kebutuhan bantuan/kolaborasi, dan penawaran layanan.
- Pembuatan, penampilan, perubahan, dan penghapusan postingan sesuai jenis postingan, role, dan kepemilikan.
- Pengajuan permintaan kolaborasi oleh UMKM.
- Penerimaan dan pemberian tanggapan terhadap permintaan kolaborasi oleh freelancer.
- Pemantauan status permintaan kolaborasi oleh UMKM dan freelancer.
- Workspace sederhana untuk kolaborasi yang telah disepakati.
- Pengelolaan data assessment, aturan rekomendasi, kategori layanan, dan pemetaan layanan oleh Admin.

### 2.2 Out of Scope

Fungsi berikut tidak termasuk dalam ruang lingkup U-MOVE:

1. Sistem pembayaran, transaksi finansial, dan rekening bersama (_escrow_).
2. Sistem manajemen proyek lengkap atau pengganti aplikasi _project management_.
3. Pengurusan atau penerbitan dokumen legalitas dan sertifikasi UMKM.
4. Jaminan kualitas freelancer maupun keberhasilan pengembangan usaha.
5. Pengambilan keputusan otomatis yang menggantikan keputusan UMKM dalam memilih tindakan atau layanan.
6. Fitur sosial seperti like, komentar, follow, bookmark, atau chat real-time kecuali ditambahkan melalui keputusan ruang lingkup yang eksplisit.

### 2.3 Catatan Ruang Lingkup

1. Workspace bukan sistem manajemen proyek lengkap dan tidak mencakup pembayaran.
2. Temukan menampilkan empat jenis postingan: `info`, `promo`, `need`, dan `service`.
3. Detail postingan menggunakan halaman detail yang sama berdasarkan ID postingan.
4. Postingan hanya dapat diubah atau dihapus oleh pemiliknya.
5. Assessment baseline saat ini memiliki 28 indikator; dimensi Keuangan belum memiliki indikator tervalidasi.

---

## 3. User Roles and Permissions

### 3.1 Admin

Admin memiliki hak akses untuk:

- Melihat dashboard Admin.
- Melihat dan mengelola informasi akun pengguna UMKM dan freelancer.
- Mengelola dimensi kebutuhan dan indikator _assessment_.
- Mengelola aturan analisis dan rekomendasi tindakan pengembangan.
- Mengelola aturan pemetaan kebutuhan dengan kategori layanan profesional.
- Mengelola kategori layanan profesional.

Admin tidak melakukan _assessment_ atau mencari layanan sebagai pengguna UMKM.

### 3.2 UMKM

UMKM memiliki hak akses untuk:

- Melakukan registrasi dan login.
- Melihat, melengkapi, dan memperbarui profil usaha.
- Mengisi _assessment_ kebutuhan usaha.
- Melihat hasil analisis dan prioritas pengembangan yang tersedia.
- Melihat rekomendasi tindakan yang tersedia.
- Melihat rekomendasi layanan profesional yang tersedia.
- Mencari dan melihat informasi freelancer serta layanan profesional.
- Membuat dan mengelola postingan milik sendiri sesuai jenis dan role.
- Mengajukan permintaan kolaborasi.
- Melihat status dan tanggapan atas permintaan kolaborasi.
- Mengakses Workspace jika menjadi pihak pada kolaborasi yang berstatus `Disepakati`.

### 3.3 Freelancer

Freelancer memiliki hak akses untuk:

- Melakukan registrasi dan login.
- Melihat, melengkapi, dan memperbarui profil.
- Mengelola informasi layanan profesional yang ditawarkan.
- Menampilkan informasi keahlian, pengalaman, dan portofolio.
- Membuat dan mengelola postingan milik sendiri sesuai jenis dan role.
- Melihat permintaan kolaborasi dari UMKM.
- Memberikan tanggapan terhadap permintaan kolaborasi.
- Mengelola status permintaan kolaborasi sesuai fungsi yang disediakan sistem.
- Mengakses Workspace jika menjadi pihak pada kolaborasi yang berstatus `Disepakati`.

---

## 4. Functional Requirements

### 4.1 Authentication and Authorization

| ID    | Kebutuhan                  | Aktor                   | Deskripsi                                                             |
| ----- | -------------------------- | ----------------------- | --------------------------------------------------------------------- |
| FR-01 | Registrasi                 | UMKM, Freelancer        | Sistem menyediakan fitur pembuatan akun bagi UMKM dan freelancer.     |
| FR-02 | Login dan logout           | Admin, UMKM, Freelancer | Sistem memungkinkan pengguna masuk dan keluar menggunakan akun terdaftar. |
| FR-03 | Hak akses berdasarkan role | Admin, UMKM, Freelancer | Sistem membatasi akses halaman dan endpoint berdasarkan peran pengguna; backend menjadi pengendali akses utama. |

Catatan: Admin menggunakan akun pengelola sistem dan tidak melalui registrasi pengguna umum.

### 4.2 User and Profile Management

| ID    | Kebutuhan                     | Aktor      | Deskripsi                                                                                                        |
| ----- | ----------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| FR-04 | Pengelolaan akun pengguna     | Admin      | Admin dapat melihat dan mengelola informasi akun UMKM dan freelancer.                                            |
| FR-05 | Pengelolaan profil UMKM       | UMKM       | UMKM dapat melengkapi dan memperbarui informasi profil usaha.                                                    |
| FR-06 | Pengelolaan profil freelancer | Freelancer | Freelancer dapat melengkapi dan memperbarui identitas, domisili, keahlian, serta pengalaman.                     |
| FR-07 | Informasi portofolio          | Freelancer | Freelancer dapat menampilkan portofolio dan informasi pendukung untuk memberikan gambaran mengenai kemampuannya. |

### 4.3 Assessment Management

| ID    | Kebutuhan                        | Aktor | Deskripsi                                                                       |
| ----- | -------------------------------- | ----- | ------------------------------------------------------------------------------- |
| FR-08 | Pengelolaan dimensi assessment   | Admin | Admin dapat mengelola dimensi kebutuhan usaha yang digunakan dalam assessment.  |
| FR-09 | Pengelolaan indikator assessment | Admin | Admin dapat mengelola indikator penilaian pada setiap dimensi kebutuhan.        |
| FR-10 | Pengisian assessment             | UMKM  | UMKM dapat mengisi penilaian kondisi usaha berdasarkan indikator yang tersedia. |

Assessment mencakup tujuh dimensi kebutuhan usaha:

1. **Produk:** kondisi dan pengembangan produk atau jasa yang ditawarkan.
2. **Branding:** identitas dan citra usaha.
3. **Pemasaran:** kegiatan promosi dan strategi pemasaran.
4. **Keuangan:** pengelolaan dan pencatatan keuangan.
5. **Operasional:** proses kegiatan dan pengelolaan operasional usaha.
6. **Digitalisasi:** pemanfaatan teknologi digital dalam kegiatan usaha.
7. **Legalitas dan Sertifikasi:** kelengkapan dokumen, perizinan, dan sertifikasi usaha.

Baseline indikator saat ini:

| Dimensi                  | Jumlah indikator | Catatan                                                              |
| ------------------------ | ---------------- | -------------------------------------------------------------------- |
| Produk                   | 6                | Seluruh indikator berstatus `needs-validation`.                      |
| Branding                 | 4                | Seluruh indikator berstatus `needs-validation`.                      |
| Pemasaran                | 6                | Seluruh indikator berstatus `needs-validation`.                      |
| Keuangan                 | 0                | Belum memiliki indikator tervalidasi; tampilkan belum dinilai.       |
| Operasional              | 4                | Seluruh indikator berstatus `needs-validation`.                      |
| Digitalisasi             | 4                | Terdapat aturan eksklusivitas pada pilihan platform digital.         |
| Legalitas dan Sertifikasi| 4                | Terdapat jawaban `Tidak relevan` dengan alasan pada indikator izin.  |

Total baseline adalah 28 indikator. Seluruh indikator baseline berstatus `needs-validation` dan tidak boleh diubah menjadi tervalidasi tanpa persetujuan pengguna. Jumlah, slug, teks pertanyaan, dan pilihan jawaban tidak boleh diubah tanpa persetujuan.

### 4.4 Business Needs Analysis and Recommendation

| ID    | Kebutuhan                       | Aktor  | Deskripsi                                                                                    |
| ----- | ------------------------------- | ------ | -------------------------------------------------------------------------------------------- |
| FR-11 | Pemrosesan assessment           | Sistem | Sistem memproses jawaban UMKM berdasarkan indikator dan aturan analisis yang aktif serta telah disetujui. |
| FR-12 | Penyajian hasil analisis        | UMKM   | Sistem menampilkan gambaran kondisi usaha dan aspek yang membutuhkan perhatian berdasarkan snapshot yang tersedia. |
| FR-13 | Penentuan prioritas             | Sistem | Sistem menunjukkan prioritas kebutuhan pengembangan berdasarkan aturan prioritas yang telah disetujui. |
| FR-14 | Pengelolaan aturan rekomendasi tindakan | Admin | Admin dapat mengelola aturan yang menghubungkan hasil analisis dengan rekomendasi tindakan pengembangan usaha. |
| FR-15 | Rekomendasi tindakan            | UMKM   | Sistem menampilkan saran langkah pengembangan berdasarkan aturan dan konten rekomendasi yang telah disetujui. |
| FR-16 | Rekomendasi layanan profesional | UMKM   | Sistem menampilkan kategori layanan profesional yang relevan dengan kebutuhan UMKM berdasarkan pemetaan yang tersedia. |
| FR-17 | Pengelolaan pemetaan layanan    | Admin  | Admin dapat mengelola aturan pemetaan kebutuhan UMKM dengan kategori layanan profesional.    |
| FR-26 | Snapshot hasil assessment       | Sistem | Saat assessment disubmit, sistem menyimpan snapshot temuan agar hasil historis tidak berubah ketika aturan diperbarui. |
| FR-30 | Pengelolaan aturan analisis assessment | Admin | Admin dapat mengelola aturan IF-THEN untuk identifikasi kebutuhan dan prioritas assessment. |

Ketentuan analisis:

1. Assessment yang belum berstatus `submitted` tidak dapat membuka hasil analisis.
2. Endpoint analisis yang direncanakan adalah `GET /api/assessments/{assessment}/analysis`.
3. Endpoint wajib memeriksa autentikasi, role UMKM, kepemilikan assessment, status `submitted`, dan keberadaan snapshot.
4. Endpoint hanya membaca snapshot; tidak mengevaluasi ulang aturan saat dipanggil.
5. Jika aturan atau snapshot belum tersedia, sistem menampilkan status belum tersedia atau belum dapat dianalisis, bukan nilai nol.
6. Dimensi Keuangan belum memiliki indikator tervalidasi dan harus ditampilkan sebagai belum dinilai atau belum tersedia.
7. Tidak ada skor numerik, bobot, rasio, atau agregasi persentase dalam analisis ini.
8. Aturan analisis assessment (F4b) dan aturan rekomendasi tindakan (F5) dikelola sebagai dua kelompok aturan yang terpisah.

### 4.5 Professional Service Management

| ID    | Kebutuhan                                  | Aktor      | Deskripsi                                                                                                                                                    |
| ----- | ------------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-18 | Pengelolaan kategori layanan               | Admin      | Admin dapat mengelola kategori layanan profesional yang tersedia dalam sistem.                                                                               |
| FR-19 | Pengelolaan informasi layanan              | Freelancer | Freelancer dapat menampilkan dan mengelola informasi layanan profesional yang ditawarkan.                                                                    |
| FR-20 | Pencarian informasi freelancer dan layanan | UMKM       | UMKM dapat menelusuri informasi freelancer dan layanan profesional yang tersedia.                                                                            |
| FR-21 | Penampilan informasi pendukung             | UMKM       | Sistem menampilkan informasi seperti deskripsi layanan, bidang keahlian, pengalaman, dan portofolio untuk membantu UMKM mempertimbangkan kesesuaian layanan. |

### 4.6 Collaboration Management

| ID    | Kebutuhan                       | Aktor            | Deskripsi                                                                               |
| ----- | ------------------------------- | ---------------- | --------------------------------------------------------------------------------------- |
| FR-22 | Pengajuan permintaan kolaborasi | UMKM             | UMKM dapat mengirimkan minat atau permintaan kolaborasi kepada freelancer yang dipilih. |
| FR-23 | Melihat permintaan kolaborasi   | Freelancer       | Freelancer dapat melihat permintaan kolaborasi yang diajukan oleh UMKM.                 |
| FR-24 | Tanggapan permintaan kolaborasi | Freelancer       | Freelancer dapat memberikan tanggapan terhadap permintaan kolaborasi melalui sistem.    |
| FR-25 | Pemantauan status kolaborasi    | UMKM, Freelancer | Kedua pihak dapat mengetahui status atau tanggapan atas permintaan kolaborasi.          |

Status kolaborasi yang digunakan:

| Status                 | Makna                                                                 |
| ---------------------- | --------------------------------------------------------------------- |
| `Menunggu tanggapan`   | Permintaan telah dikirim UMKM dan menunggu respons freelancer.        |
| `Bersedia berdiskusi`  | Freelancer bersedia melanjutkan diskusi; belum berarti kesepakatan.   |
| `Disepakati`           | Kedua pihak menyetujui kolaborasi; Workspace dapat diakses.           |
| `Tidak dapat menerima` | Freelancer menolak atau tidak dapat menerima permintaan.              |
| `Dibatalkan`           | Permintaan atau kolaborasi dibatalkan sesuai kewenangan yang berlaku. |

### 4.7 Temukan dan Postingan

| ID    | Kebutuhan        | Aktor             | Deskripsi                                                                                       |
| ----- | ---------------- | ----------------- | ----------------------------------------------------------------------------------------------- |
| FR-27 | Temukan/feed     | UMKM, Freelancer  | Sistem menampilkan satu feed terpadu dengan pencarian dan filter jenis postingan yang relevan.  |
| FR-28 | Postingan        | UMKM, Freelancer  | Pemilik dapat membuat, melihat, mengubah, dan menghapus postingannya sendiri sesuai role dan jenis postingan. |

Jenis postingan:

| Jenis   | Nama tampilan             | Role pembuat          | Makna                                                          |
| ------- | ------------------------- | --------------------- | -------------------------------------------------------------- |
| `info`  | Informasi / Cerita Usaha  | UMKM, Freelancer      | Berbagi informasi, pengalaman, atau cerita yang relevan.       |
| `promo` | Promosi Produk            | UMKM                  | Memperkenalkan atau mempromosikan produk usaha.                |
| `need`  | Mencari Bantuan / Kolaborasi | UMKM               | Menyampaikan kebutuhan bantuan atau peluang kolaborasi.        |
| `service` | Menawarkan Layanan      | Freelancer            | Memperkenalkan layanan profesional yang ditawarkan.            |

Ketentuan Temukan:

1. Temukan merupakan satu halaman feed terpadu.
2. Pencarian dan filter dapat digunakan untuk menelusuri postingan.
3. Tab atau filter dapat digunakan untuk membedakan Feed dan Freelancer sesuai rancangan antarmuka.
4. Detail postingan menggunakan halaman detail yang sama berdasarkan ID postingan.
5. Pengguna hanya dapat mengubah atau menghapus postingan miliknya sendiri.
6. Validasi jenis postingan harus mempertimbangkan role pembuat.
7. Like, komentar, follow, bookmark, dan fitur sosial lain tidak termasuk ruang lingkup kecuali disetujui secara eksplisit.

### 4.8 Workspace

| ID    | Kebutuhan | Aktor            | Deskripsi                                                                                         |
| ----- | --------- | ---------------- | ------------------------------------------------------------------------------------------------- |
| FR-29 | Workspace | UMKM, Freelancer | Workspace sederhana tersedia setelah status kolaborasi `Disepakati` dan hanya untuk pihak terkait. |

Workspace menyediakan dukungan sederhana untuk:

1. Tahapan pekerjaan atau milestone.
2. Pembaruan aktivitas.
3. Berkas terkait kolaborasi.
4. Progres pekerjaan.

Workspace bukan sistem manajemen proyek lengkap dan tidak mencakup pembayaran.

---

## 5. Business Rules

### 5.1 Role-Based Access

1. Sistem memiliki tiga peran pengguna, yaitu Admin, UMKM, dan Freelancer.
2. Setiap pengguna memperoleh akses berdasarkan peran yang dimiliki.
3. UMKM dan freelancer dapat melakukan registrasi melalui sistem.
4. Admin menggunakan akun pengelola sistem.
5. Backend wajib memeriksa role dan kepemilikan resource pada setiap endpoint yang relevan.

### 5.2 Assessment Rules

1. Assessment menggunakan tujuh dimensi kebutuhan usaha yang telah ditentukan.
2. Setiap dimensi memiliki indikator penilaian sesuai baseline yang tersedia.
3. Baseline saat ini memiliki 28 indikator dengan status `needs-validation`.
4. Dimensi Keuangan memiliki 0 indikator tervalidasi dan tidak boleh diberi skor nol atau disimpulkan bebas masalah.
5. Jawaban UMKM diproses hanya menggunakan aturan analisis yang aktif dan telah disetujui.
6. Tidak boleh menggunakan ambang universal seperti rating 1-2 atau frekuensi Tidak pernah/Jarang tanpa dasar yang disetujui.
7. Prioritas `Tinggi`, `Sedang`, dan `Rendah` hanya boleh digunakan setelah nilainya disepakati.
8. Jika tidak ada aturan aktif yang cocok, sistem tidak boleh menyimpulkan bahwa UMKM tidak memiliki kebutuhan.
9. Jika aturan atau snapshot belum tersedia, sistem menampilkan status belum tersedia atau belum dapat dianalisis.
10. Data dimensi dan indikator dapat dikelola oleh Admin sesuai kewenangan.
11. Assessment yang telah disubmit menyimpan snapshot temuan agar hasil historis tidak berubah ketika aturan diperbarui.

### 5.3 Aturan Jawaban Khusus

1. Pada indikator `legalitas-izin`, jawaban `Tidak relevan` wajib disertai alasan pengguna.
2. Alasan disimpan bersama jawaban asli.
3. Jawaban `Tidak relevan` tidak menghasilkan temuan kebutuhan; jawaban disimpan sebagai exemption agar alasan dan jejak audit tetap tersedia.
4. Untuk jawaban selain `Tidak relevan`, kolom alasan harus kosong atau null.
5. Batas panjang alasan masih berupa usulan dan perlu dikonfirmasi sebelum dijadikan validasi final.
6. Pada indikator `digital-platform`, opsi `Belum menggunakan` bersifat eksklusif.
7. Jika `Belum menggunakan` dipilih, pilihan platform lain harus dibersihkan.
8. Jika platform lain dipilih, `Belum menggunakan` harus dihapus.
9. Backend wajib menolak kombinasi `Belum menggunakan` dengan pilihan platform lain menggunakan respons validasi HTTP 422.

### 5.4 Snapshot dan Urutan Prioritas

1. Snapshot dibuat saat assessment berhasil disubmit dalam satu transaksi database.
2. Jika penyimpanan snapshot gagal, status assessment tidak boleh tertinggal sebagai `submitted`.
3. Snapshot menyimpan temuan atau exemption beserta referensi jawaban, dimensi, indikator, aturan, kondisi, need type, prioritas, alasan, dan urutan.
4. Prioritas per dimensi ditentukan dari prioritas tertinggi pada temuan need: `Tinggi` > `Sedang` > `Rendah`.
5. `highest_count` adalah jumlah temuan pada tingkat prioritas tertinggi di dimensi tersebut.
6. `problem_count` adalah jumlah seluruh temuan need pada dimensi.
7. Urutan dimensi menggunakan prioritas tertinggi, kemudian `highest_count` terbesar, kemudian `sort_order` dimensi.
8. Exemption tidak dihitung sebagai temuan kebutuhan.
9. Dimensi tanpa temuan hanya dapat dinyatakan tidak ada temuan jika aturan untuk seluruh indikator yang relevan telah tersedia dan dievaluasi.
10. Tidak ada skor numerik, bobot, rasio, atau agregasi persentase pada rancangan ini.

### 5.5 Recommendation Rules

1. U-MOVE menggunakan pendekatan _Rule-Based_ dengan pola kondisi dan hasil (IF-THEN).
2. Hasil assessment menjadi masukan dalam proses rekomendasi.
3. Sistem menghasilkan dua jenis rekomendasi, yaitu rekomendasi tindakan dan rekomendasi layanan profesional.
4. Rekomendasi tindakan berisi langkah pengembangan yang dapat dipertimbangkan UMKM.
5. Rekomendasi layanan profesional menghubungkan kebutuhan UMKM dengan kategori layanan yang relevan.
6. Aturan rekomendasi dan pemetaan layanan dapat dikelola oleh Admin.
7. Rekomendasi bersifat informatif dan tidak menjadi keputusan mutlak bagi UMKM.
8. Rekomendasi hanya ditampilkan jika aturan dan kontennya telah disetujui dan tersedia.
9. Jika aturan atau konten belum tersedia, sistem menampilkan status belum tersedia dan tidak menampilkan rekomendasi palsu.
10. Recommendation engine ditahan sampai aturan tindakan dan pemetaan layanan disetujui.

### 5.6 Professional Service Matching Rules

1. Pencocokan layanan dilakukan berdasarkan hubungan antara kategori kebutuhan UMKM dan kategori layanan freelancer.
2. Pemetaan kategori layanan ditentukan melalui aturan yang tersedia dalam sistem.
3. Informasi keahlian, pengalaman, deskripsi layanan, dan portofolio menjadi informasi pendukung bagi UMKM.
4. Keputusan untuk menggunakan layanan tetap berada pada UMKM.

### 5.7 Collaboration Rules

1. Permintaan kolaborasi diajukan oleh UMKM kepada freelancer yang dipilih.
2. Freelancer dapat melihat dan memberikan tanggapan terhadap permintaan tersebut.
3. UMKM dapat melihat status atau tanggapan atas permintaan yang diajukan.
4. Freelancer dapat mengelola tanggapan atas permintaan yang diterima.
5. Status kolaborasi menggunakan `Menunggu tanggapan`, `Bersedia berdiskusi`, `Disepakati`, `Tidak dapat menerima`, dan `Dibatalkan`.
6. Status `Bersedia berdiskusi` belum berarti kesepakatan final.
7. Workspace hanya dapat diakses jika status kolaborasi tepat `Disepakati`.
8. Fitur kolaborasi tidak mencakup pembayaran atau pengelolaan proyek secara menyeluruh.

### 5.8 Temukan dan Postingan Rules

1. Temukan menampilkan satu feed terpadu, bukan halaman terpisah untuk setiap jenis postingan.
2. Jenis postingan yang berlaku adalah `info`, `promo`, `need`, dan `service`.
3. `promo` dan `need` hanya dapat dibuat oleh UMKM.
4. `service` hanya dapat dibuat oleh freelancer.
5. `info` dapat dibuat oleh UMKM dan freelancer.
6. Pengguna hanya dapat mengubah atau menghapus postingan miliknya sendiri.
7. Validasi jenis postingan harus mempertimbangkan role pembuat di frontend dan backend.
8. Like, komentar, follow, bookmark, dan fitur sosial lain tidak boleh ditambahkan tanpa keputusan eksplisit.

### 5.9 Workspace Rules

1. Workspace hanya dapat dibuka jika status permintaan kolaborasi tepat `Disepakati`.
2. Workspace hanya dapat diakses UMKM dan freelancer yang menjadi pihak pada kolaborasi tersebut.
3. Workspace menyediakan dukungan sederhana untuk tahapan pekerjaan, pembaruan aktivitas, berkas, dan progres.
4. Workspace bukan sistem manajemen proyek lengkap dan tidak mencakup pembayaran.
5. Backend wajib memeriksa status dan kepemilikan atau keikutsertaan pada setiap endpoint Workspace.

---

## 6. Main User Flows

### 6.1 UMKM Flow

1. UMKM membuka website U-MOVE.
2. UMKM melakukan registrasi atau login.
3. UMKM melengkapi profil usaha.
4. UMKM mengisi assessment berdasarkan tujuh dimensi kebutuhan usaha.
5. Sistem memproses jawaban menggunakan aturan _Rule-Based_ yang telah disetujui.
6. Sistem menyimpan snapshot hasil analisis saat assessment disubmit.
7. Sistem menampilkan hasil analisis dan prioritas pengembangan yang tersedia.
8. Sistem menampilkan rekomendasi tindakan pengembangan yang tersedia.
9. Sistem menampilkan rekomendasi kategori layanan profesional yang tersedia.
10. UMKM menelusuri freelancer dan layanan profesional.
11. UMKM menggunakan Temukan untuk membaca informasi, promosi, kebutuhan, atau penawaran layanan.
12. UMKM membuat postingan miliknya sesuai jenis dan role.
13. UMKM mengajukan permintaan kolaborasi apabila menemukan layanan yang sesuai.
14. UMKM memantau status atau tanggapan permintaan kolaborasi.
15. UMKM mengakses Workspace jika kolaborasi berstatus `Disepakati`.

### 6.2 Freelancer Flow

1. Freelancer membuka website U-MOVE.
2. Freelancer melakukan registrasi atau login.
3. Freelancer melengkapi profil.
4. Freelancer mengelola informasi layanan profesional.
5. Freelancer menampilkan informasi keahlian, pengalaman, dan portofolio.
6. Freelancer menggunakan Temukan untuk membaca informasi, kebutuhan, atau penawaran layanan.
7. Freelancer membuat postingan miliknya sesuai jenis dan role.
8. Freelancer melihat permintaan kolaborasi dari UMKM.
9. Freelancer memberikan tanggapan terhadap permintaan.
10. Freelancer mengelola status atau tanggapan permintaan kolaborasi.
11. Freelancer mengakses Workspace jika kolaborasi berstatus `Disepakati`.

### 6.3 Admin Flow

1. Admin masuk menggunakan akun pengelola sistem.
2. Admin melihat dashboard pengelolaan sistem.
3. Admin melihat dan mengelola informasi akun pengguna UMKM dan freelancer.
4. Admin mengelola dimensi dan indikator assessment.
5. Admin mengelola aturan analisis dan rekomendasi tindakan.
6. Admin mengelola aturan pemetaan kebutuhan dengan kategori layanan profesional.
7. Admin mengelola kategori layanan profesional.
8. Data yang dikelola digunakan sebagai dasar proses assessment, analisis, dan rekomendasi.

### 6.4 Temukan dan Kolaborasi Flow

1. Pengguna membuka Temukan.
2. Sistem menampilkan feed terpadu dan filter jenis postingan.
3. Pengguna membuka detail postingan.
4. UMKM dapat mengajukan kolaborasi dari informasi layanan atau postingan freelancer.
5. Freelancer menanggapi permintaan kolaborasi.
6. Status kolaborasi diperbarui sesuai tanggapan.
7. Jika status menjadi `Disepakati`, kedua pihak dapat mengakses Workspace.
8. Jika status belum atau bukan `Disepakati`, Workspace tidak dapat diakses.

---

## 7. Recommendation System

### 7.1 Input

Masukan utama sistem rekomendasi adalah jawaban assessment UMKM dari tujuh dimensi kebutuhan usaha, dengan mempertimbangkan ketersediaan indikator dan aturan yang telah disetujui.

### 7.2 Processing

Sistem mengevaluasi jawaban berdasarkan indikator dan aturan yang telah ditentukan. Aturan menggunakan pola IF-THEN untuk mengidentifikasi kebutuhan serta prioritas pengembangan usaha. Aturan yang belum tervalidasi tidak boleh diaktifkan untuk menghasilkan temuan.

### 7.3 Output

Sistem menghasilkan dua keluaran:

**A. Rekomendasi Tindakan Pengembangan**

Berisi saran langkah yang dapat dilakukan UMKM untuk memperbaiki atau mengembangkan aspek usahanya. Konten dan aturan harus disetujui sebelum ditampilkan sebagai hasil final.

Contoh:

- Memperjelas identitas merek.
- Memperbaiki tampilan visual.
- Mengembangkan desain kemasan.

**B. Rekomendasi Layanan Profesional**

Berisi kategori layanan atau penyedia jasa yang berpotensi membantu memenuhi kebutuhan pengembangan UMKM. Pemetaan harus menggunakan aturan yang telah disetujui.

Contoh:

- Kebutuhan konten pemasaran dapat dicocokkan dengan layanan pengelolaan media sosial atau pembuatan konten.

### 7.4 Recommendation Flow

Jawaban Assessment -> Evaluasi Indikator -> Penerapan Aturan IF-THEN -> Identifikasi Kebutuhan dan Prioritas -> Rekomendasi Tindakan -> Pemetaan Kategori Layanan Profesional -> Informasi Freelancer dan Layanan.

### 7.5 Status Ketersediaan

1. Jika aturan atau konten rekomendasi belum tersedia, sistem menampilkan status belum tersedia beserta alasan yang sesuai.
2. Sistem tidak boleh menampilkan rekomendasi palsu, skor nol, atau kesimpulan yang tidak didukung aturan.
3. Recommendation engine ditahan sampai aturan tindakan dan pemetaan layanan disetujui.

---

## 8. Non-Functional and Technical Requirements

### 8.1 Platform

U-MOVE dikembangkan sebagai aplikasi berbasis web yang dapat diakses melalui peramban.

### 8.2 Technology Stack

| Komponen | Teknologi | Tanggung Jawab                                                                                                |
| -------- | --------- | ------------------------------------------------------------------------------------------------------------- |
| Frontend | Next.js   | Menyediakan antarmuka, halaman, formulir, navigasi, dan interaksi pengguna.                                   |
| Backend  | Laravel   | Menangani autentikasi, validasi, proses bisnis, logika analisis, dan pengelolaan data.                        |
| API      | REST API  | Menghubungkan frontend dengan backend untuk pertukaran data.                                                  |
| Database | MySQL     | Menyimpan data pengguna, profil, assessment, hasil analisis, rekomendasi, layanan, postingan, kolaborasi, dan Workspace. |

### 8.3 Architecture Requirements

1. Sistem menggunakan pemisahan antara frontend, backend, dan database.
2. Frontend berkomunikasi dengan backend melalui REST API.
3. Frontend tidak berkomunikasi langsung dengan database.
4. Backend bertanggung jawab memproses permintaan dan mengelola interaksi dengan database.
5. Hak akses pengguna diterapkan berdasarkan role.
6. Pemeriksaan kepemilikan resource dan pembatasan akses berkas privat diterapkan pada backend.
7. Proses submit assessment dan snapshot menggunakan transaksi database.

### 8.4 Development and Testing

1. Pengembangan sistem menggunakan metode Prototype.
2. Prototype dibangun berdasarkan kebutuhan pengguna dan dievaluasi melalui masukan pengguna.
3. Pengujian fungsi menggunakan metode Black Box Testing.
4. Evaluasi prototype melibatkan pengguna UMKM dan freelancer.
5. Anggota Komunitas UMKM Tuban Mbois menjadi mitra utama dalam evaluasi dari sisi UMKM.

---

## 9. Acceptance Criteria

Kriteria berikut digunakan sebagai acuan awal untuk memeriksa apakah fungsi utama U-MOVE telah berjalan sesuai kebutuhan.

| ID    | Kriteria Penerimaan                                                                    |
| ----- | -------------------------------------------------------------------------------------- |
| AC-01 | UMKM dan freelancer dapat melakukan registrasi dan login sesuai perannya.              |
| AC-02 | Admin dapat masuk menggunakan akun pengelola sistem.                                   |
| AC-03 | Sistem membatasi akses fitur sesuai role pengguna.                                     |
| AC-04 | UMKM dapat melengkapi dan memperbarui profil usaha.                                    |
| AC-05 | Freelancer dapat melengkapi profil dan informasi layanan profesional.                  |
| AC-06 | Admin dapat mengelola dimensi dan indikator assessment.                                |
| AC-07 | UMKM dapat mengisi assessment berdasarkan tujuh dimensi kebutuhan usaha.               |
| AC-08 | Sistem dapat memproses jawaban assessment berdasarkan aturan yang tersedia dan disetujui. |
| AC-09 | UMKM dapat melihat hasil analisis dan prioritas kebutuhan usaha.                       |
| AC-10 | UMKM dapat melihat rekomendasi tindakan pengembangan.                                  |
| AC-11 | UMKM dapat melihat rekomendasi kategori layanan profesional yang relevan.              |
| AC-12 | Admin dapat mengelola aturan rekomendasi tindakan dan pemetaan kategori layanan.       |
| AC-13 | Admin dapat mengelola kategori layanan profesional.                                    |
| AC-14 | UMKM dapat mencari dan melihat informasi freelancer serta layanan profesional.         |
| AC-15 | UMKM dapat mengajukan permintaan kolaborasi kepada freelancer.                         |
| AC-16 | Freelancer dapat melihat dan memberikan tanggapan terhadap permintaan kolaborasi.      |
| AC-17 | UMKM dan freelancer dapat mengetahui status atau tanggapan atas permintaan kolaborasi. |
| AC-18 | Temukan menampilkan empat jenis postingan yang sesuai role.                            |
| AC-19 | Pengguna hanya dapat mengubah atau menghapus postingan miliknya.                       |
| AC-20 | Workspace hanya tersedia untuk kolaborasi berstatus `Disepakati` dan kedua pihak terkait. |
| AC-21 | Assessment yang belum submitted tidak dapat membuka hasil analisis.                    |
| AC-22 | Hasil analisis berasal dari snapshot, bukan evaluasi ulang saat endpoint dipanggil.    |
| AC-23 | Kegagalan snapshot membatalkan perubahan status submitted.                             |
| AC-24 | Pilihan `Belum menggunakan` pada `digital-platform` eksklusif di frontend dan backend. |
| AC-25 | Jawaban `Tidak relevan` pada `legalitas-izin` memerlukan alasan.                       |
| AC-26 | Jika data atau aturan belum tersedia, UI menampilkan status belum tersedia, bukan nilai nol atau hasil asumsi. |
| AC-27 | Admin dapat mengelola aturan IF-THEN untuk identifikasi kebutuhan dan prioritas assessment. |

---

## 10. Open Issues and Items to Be Finalized

Beberapa detail belum ditetapkan secara spesifik dan perlu dipastikan sebelum implementasi final. Keputusan aturan harus didokumentasikan dan disetujui melalui matriks tertulis; tidak ada workbook terpisah.

| No. | Hal yang Perlu Dipastikan     | Catatan                                                                                         |
| --- | ----------------------------- | ----------------------------------------------------------------------------------------------- |
| 1   | Ambang/kondisi pemicu untuk indikator rating | Belum disetujui; jangan mengisi asumsi.                                          |
| 2   | Ambang/kondisi pemicu untuk indikator frequency | Belum disetujui; jangan mengisi asumsi.                                       |
| 3   | Prioritas `Tinggi`/`Sedang`/`Rendah` per kondisi aturan | Belum disetujui; jangan mengaktifkan aturan prioritas.                |
| 4   | Makna jawaban `Sedang` atau `Dalam proses` pada indikator legalitas | Perlu keputusan eksplisit.                     |
| 5   | Batas maksimum alasan `Tidak relevan` | Usulan 1.000 karakter; perlu persetujuan.                                        |
| 6   | Indikator dan instrumen untuk dimensi Keuangan | Belum ada indikator tervalidasi; tampilkan belum dinilai.                 |
| 7   | Konten final rekomendasi tindakan | Belum disetujui; jangan tampilkan sebagai hasil final.                              |
| 8   | Pemetaan kebutuhan ke kategori layanan profesional | Belum disetujui; jangan menghasilkan pencocokan final.          |
| 9   | Detail atribut layanan freelancer wajib | Periksa implementasi dan draft wireframe; jangan menambah field tanpa alasan. |
| 10  | Rincian dashboard Admin dan operasi manajemen akun | Perlu disesuaikan dengan halaman yang benar-benar dirancang.       |

Catatan keputusan yang sudah ditetapkan:

1. Jenis postingan adalah `info`, `promo`, `need`, dan `service`.
2. Status kolaborasi adalah `Menunggu tanggapan`, `Bersedia berdiskusi`, `Disepakati`, `Tidak dapat menerima`, dan `Dibatalkan`.
3. Workspace hanya tersedia setelah status `Disepakati`.
4. Baseline assessment memiliki 28 indikator dengan status `needs-validation`.
5. Dimensi Keuangan memiliki 0 indikator tervalidasi.

---

## 11. Product Success Indicators

Keberhasilan pengembangan U-MOVE dinilai berdasarkan ketercapaian fungsi utama sistem, yaitu:

1. Sistem dapat menerima jawaban assessment UMKM dan mengolahnya berdasarkan dimensi, indikator, serta aturan yang tersedia dan telah disetujui; dimensi yang belum memiliki indikator atau aturan tervalidasi ditampilkan sebagai belum dinilai.
2. Sistem dapat menampilkan hasil analisis dan prioritas kebutuhan pengembangan.
3. Sistem dapat menghasilkan rekomendasi tindakan dan kategori layanan profesional berdasarkan aturan yang telah ditetapkan.
4. UMKM dapat menemukan informasi freelancer dan mengajukan permintaan kolaborasi.
5. Freelancer dapat mengelola informasi layanan dan menanggapi permintaan kolaborasi.
6. UMKM dan freelancer dapat menggunakan Temukan untuk berbagi informasi, promosi, kebutuhan, dan penawaran layanan.
7. Workspace dapat digunakan oleh pihak yang telah menyepakati kolaborasi.
8. Admin dapat mengelola data pendukung yang digunakan dalam proses assessment dan rekomendasi.
9. Fungsi utama sistem berjalan sesuai kebutuhan berdasarkan hasil Black Box Testing dan evaluasi prototype.

---

## 12. Product Summary

U-MOVE merupakan sistem informasi berbasis web yang membantu UMKM memahami kondisi dan kebutuhan pengembangan usahanya melalui assessment tujuh dimensi. Hasil assessment diproses menggunakan pendekatan Rule-Based untuk menghasilkan rekomendasi tindakan dan layanan profesional yang relevan. Sistem juga menyediakan Temukan sebagai feed terpadu, fasilitas pencarian freelancer, pengajuan permintaan kolaborasi, dan Workspace sederhana setelah kolaborasi disepakati. Freelancer dapat mengelola profil serta layanan profesional, sedangkan Admin mengelola data pendukung sistem agar proses analisis dan rekomendasi dapat berjalan secara terstruktur.

**Core Product Flow:**

Assessment -> Analisis Kebutuhan -> Penentuan Prioritas -> Rekomendasi Tindakan -> Rekomendasi Layanan Profesional -> Temukan/Pencarian Freelancer -> Permintaan Kolaborasi -> Workspace setelah `Disepakati`.

---

## 13. Version History

| Versi | Tanggal            | Perubahan                                                                                                             |
| ----- | ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| 1.0   | 5 Desember 2026    | PRD awal.                                                                                                             |
| 1.1   | 6 Desember 2026    | Menambahkan Temukan/feed, postingan, status kolaborasi, Workspace, baseline 28 indikator, snapshot assessment, aturan jawaban khusus, dan acceptance criteria terkait. Menyelaraskan ruang lingkup dengan SRS U-MOVE v1.0 dan draft skripsi terbaru. |
| 1.2   | 6 Desember 2026    | Memisahkan pengelolaan aturan analisis assessment (F4b) dari pengelolaan aturan rekomendasi tindakan (F5), menambahkan FR-30 dan AC-27, serta menyesuaikan indikator keberhasilan assessment agar mempertimbangkan ketersediaan indikator dan aturan yang telah disetujui. |
