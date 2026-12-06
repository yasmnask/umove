# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# U-MOVE — UMKM Movement & Opportunity for Various Experts

**Versi:** 1.0  
**Status:** Draft  
**Platform:** Web Application  
**Metode Pengembangan:** Prototype

---

## 1. Product Overview

### 1.1 Deskripsi Produk

U-MOVE (_UMKM Movement & Opportunity for Various Experts_) merupakan sistem informasi berbasis web yang dikembangkan untuk membantu pelaku Usaha Mikro, Kecil, dan Menengah (UMKM) mengidentifikasi kebutuhan pengembangan usaha, menentukan prioritas perbaikan, serta memperoleh rekomendasi tindakan dan layanan profesional yang sesuai.

Sistem juga menyediakan fasilitas bagi freelancer untuk memperkenalkan profil, keahlian, pengalaman, portofolio, dan layanan profesional yang ditawarkan. Dengan demikian, UMKM dapat menemukan freelancer yang berpotensi membantu memenuhi kebutuhan pengembangan usahanya.

U-MOVE mengintegrasikan proses _assessment_ kebutuhan usaha, analisis berbasis aturan (_rule-based_), rekomendasi tindakan, pencocokan layanan profesional, dan pengajuan permintaan kolaborasi dalam satu sistem.

### 1.2 Product Vision

Membantu UMKM memahami kondisi dan kebutuhan pengembangan usahanya sebelum menentukan tindakan serta mencari bantuan profesional yang relevan.

### 1.3 Product Goals

1. Membantu UMKM mengidentifikasi kondisi dan kebutuhan pengembangan usaha melalui _assessment_.
2. Menyajikan hasil analisis yang menunjukkan aspek usaha yang membutuhkan perhatian dan prioritas pengembangan.
3. Memberikan rekomendasi tindakan pengembangan berdasarkan hasil analisis.
4. Memberikan rekomendasi kategori layanan profesional yang relevan dengan kebutuhan UMKM.
5. Memfasilitasi UMKM dalam menemukan freelancer dan mengajukan permintaan kolaborasi.
6. Memfasilitasi freelancer dalam memperkenalkan profil dan layanan profesional.
7. Menyediakan pengelolaan data dan aturan pendukung oleh Admin agar proses analisis dan rekomendasi dapat berjalan.

### 1.4 Target Users

| Pengguna   | Deskripsi                                                                                                                                |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Admin      | Pengelola sistem yang mengatur data pendukung assessment, aturan rekomendasi, kategori layanan, dan informasi akun pengguna.             |
| UMKM       | Pengguna utama yang melakukan assessment, melihat hasil analisis, memperoleh rekomendasi, mencari freelancer, dan mengajukan kolaborasi. |
| Freelancer | Penyedia layanan profesional yang mengelola profil dan layanan serta menanggapi permintaan kolaborasi dari UMKM.                         |

Admin untuk sementara dijalankan oleh tim pengembang sebagai Pengelola Sistem U-MOVE.

---

## 2. Product Scope

### 2.1 In Scope

Fungsi yang termasuk dalam ruang lingkup pengembangan U-MOVE adalah:

- Autentikasi pengguna berdasarkan peran.
- Pengelolaan profil UMKM dan freelancer.
- Pengelolaan data pengguna oleh Admin.
- Pengisian _assessment_ kebutuhan usaha berdasarkan tujuh dimensi.
- Pemrosesan hasil _assessment_ menggunakan pendekatan _rule-based_.
- Penyajian hasil analisis dan prioritas kebutuhan usaha.
- Penyajian rekomendasi tindakan pengembangan usaha.
- Penyajian rekomendasi kategori layanan profesional.
- Pencarian informasi freelancer dan layanan profesional.
- Pengajuan permintaan kolaborasi oleh UMKM.
- Penerimaan dan pemberian tanggapan terhadap permintaan kolaborasi oleh freelancer.
- Pemantauan status permintaan kolaborasi oleh UMKM dan freelancer.
- Pengelolaan data assessment, aturan rekomendasi, dan kategori layanan oleh Admin.

### 2.2 Out of Scope

Fungsi berikut tidak termasuk dalam ruang lingkup U-MOVE:

1. Sistem pembayaran, transaksi finansial, dan rekening bersama (_escrow_).
2. Sistem manajemen proyek lengkap.
3. Pengurusan atau penerbitan dokumen legalitas dan sertifikasi UMKM.
4. Jaminan kualitas freelancer maupun keberhasilan pengembangan usaha.
5. Pengambilan keputusan otomatis yang menggantikan keputusan UMKM dalam memilih tindakan atau layanan.

---

## 3. User Roles and Permissions

### 3.1 Admin

Admin memiliki hak akses untuk:

- Melihat dashboard Admin.
- Melihat dan mengelola informasi akun pengguna UMKM dan freelancer.
- Mengelola dimensi kebutuhan dan indikator _assessment_.
- Mengelola aturan rekomendasi tindakan pengembangan.
- Mengelola aturan pemetaan kebutuhan dengan kategori layanan profesional.
- Mengelola kategori layanan profesional.

Admin tidak melakukan _assessment_ atau mencari layanan sebagai pengguna UMKM.

### 3.2 UMKM

UMKM memiliki hak akses untuk:

- Melakukan registrasi dan login.
- Melihat, melengkapi, dan memperbarui profil usaha.
- Mengisi _assessment_ kebutuhan usaha.
- Melihat hasil analisis dan prioritas pengembangan.
- Melihat rekomendasi tindakan.
- Melihat rekomendasi layanan profesional.
- Mencari dan melihat informasi freelancer serta layanan profesional.
- Mengajukan permintaan kolaborasi.
- Melihat status dan tanggapan atas permintaan kolaborasi.

### 3.3 Freelancer

Freelancer memiliki hak akses untuk:

- Melakukan registrasi dan login.
- Melihat, melengkapi, dan memperbarui profil.
- Mengelola informasi layanan profesional yang ditawarkan.
- Menampilkan informasi keahlian, pengalaman, dan portofolio.
- Melihat permintaan kolaborasi dari UMKM.
- Memberikan tanggapan terhadap permintaan kolaborasi.
- Mengelola status permintaan kolaborasi sesuai fungsi yang disediakan sistem.

---

## 4. Functional Requirements

### 4.1 Authentication and Authorization

| ID    | Kebutuhan                  | Aktor                   | Deskripsi                                                             |
| ----- | -------------------------- | ----------------------- | --------------------------------------------------------------------- |
| FR-01 | Registrasi                 | UMKM, Freelancer        | Sistem menyediakan fitur pembuatan akun bagi UMKM dan freelancer.     |
| FR-02 | Login                      | Admin, UMKM, Freelancer | Sistem memungkinkan pengguna masuk menggunakan akun yang terdaftar.   |
| FR-03 | Hak akses berdasarkan role | Admin, UMKM, Freelancer | Sistem membatasi akses halaman dan fungsi berdasarkan peran pengguna. |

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

### 4.4 Business Needs Analysis and Recommendation

| ID    | Kebutuhan                       | Aktor  | Deskripsi                                                                                    |
| ----- | ------------------------------- | ------ | -------------------------------------------------------------------------------------------- |
| FR-11 | Pemrosesan assessment           | Sistem | Sistem memproses jawaban UMKM berdasarkan indikator dan aturan analisis yang tersedia.       |
| FR-12 | Penyajian hasil analisis        | UMKM   | Sistem menampilkan gambaran kondisi usaha dan aspek yang membutuhkan perhatian.              |
| FR-13 | Penentuan prioritas             | Sistem | Sistem menunjukkan prioritas kebutuhan pengembangan berdasarkan hasil pemrosesan assessment. |
| FR-14 | Pengelolaan aturan rekomendasi  | Admin  | Admin dapat mengelola aturan yang menghubungkan hasil penilaian dengan rekomendasi tindakan. |
| FR-15 | Rekomendasi tindakan            | UMKM   | Sistem menampilkan saran langkah pengembangan berdasarkan hasil analisis.                    |
| FR-16 | Rekomendasi layanan profesional | UMKM   | Sistem menampilkan kategori layanan profesional yang relevan dengan kebutuhan UMKM.          |
| FR-17 | Pengelolaan pemetaan layanan    | Admin  | Admin dapat mengelola aturan pemetaan kebutuhan UMKM dengan kategori layanan profesional.    |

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

---

## 5. Business Rules

### 5.1 Role-Based Access

1. Sistem memiliki tiga peran pengguna, yaitu Admin, UMKM, dan Freelancer.
2. Setiap pengguna memperoleh akses berdasarkan peran yang dimiliki.
3. UMKM dan freelancer dapat melakukan registrasi melalui sistem.
4. Admin menggunakan akun pengelola sistem.

### 5.2 Assessment Rules

1. Assessment menggunakan tujuh dimensi kebutuhan usaha yang telah ditentukan.
2. Setiap dimensi memiliki indikator penilaian.
3. Jawaban UMKM diproses berdasarkan aturan analisis yang telah disusun.
4. Hasil pemrosesan digunakan untuk mengidentifikasi kebutuhan dan prioritas pengembangan usaha.
5. Data dimensi dan indikator dapat dikelola oleh Admin.

### 5.3 Recommendation Rules

1. U-MOVE menggunakan pendekatan _Rule-Based_ dengan pola kondisi dan hasil (IF–THEN).
2. Hasil assessment menjadi masukan dalam proses rekomendasi.
3. Sistem menghasilkan dua jenis rekomendasi, yaitu rekomendasi tindakan dan rekomendasi layanan profesional.
4. Rekomendasi tindakan berisi langkah pengembangan yang dapat dipertimbangkan UMKM.
5. Rekomendasi layanan profesional menghubungkan kebutuhan UMKM dengan kategori layanan yang relevan.
6. Aturan rekomendasi dan pemetaan layanan dapat dikelola oleh Admin.
7. Rekomendasi bersifat informatif dan tidak menjadi keputusan mutlak bagi UMKM.

### 5.4 Professional Service Matching Rules

1. Pencocokan layanan dilakukan berdasarkan hubungan antara kategori kebutuhan UMKM dan kategori layanan freelancer.
2. Pemetaan kategori layanan ditentukan melalui aturan yang tersedia dalam sistem.
3. Informasi keahlian, pengalaman, deskripsi layanan, dan portofolio menjadi informasi pendukung bagi UMKM.
4. Keputusan untuk menggunakan layanan tetap berada pada UMKM.

### 5.5 Collaboration Rules

1. Permintaan kolaborasi diajukan oleh UMKM kepada freelancer yang dipilih.
2. Freelancer dapat melihat dan memberikan tanggapan terhadap permintaan tersebut.
3. UMKM dapat melihat status atau tanggapan atas permintaan yang diajukan.
4. Freelancer dapat mengelola tanggapan atas permintaan yang diterima.
5. Fitur kolaborasi tidak mencakup pembayaran atau pengelolaan proyek secara menyeluruh.

---

## 6. Main User Flows

### 6.1 UMKM Flow

1. UMKM membuka website U-MOVE.
2. UMKM melakukan registrasi atau login.
3. UMKM melengkapi profil usaha.
4. UMKM mengisi assessment berdasarkan tujuh dimensi kebutuhan usaha.
5. Sistem memproses jawaban menggunakan aturan _Rule-Based_.
6. Sistem menampilkan hasil analisis dan prioritas pengembangan.
7. Sistem menampilkan rekomendasi tindakan pengembangan.
8. Sistem menampilkan rekomendasi kategori layanan profesional.
9. UMKM menelusuri freelancer dan layanan profesional.
10. UMKM mengajukan permintaan kolaborasi apabila menemukan layanan yang sesuai.
11. UMKM memantau status atau tanggapan permintaan kolaborasi.

### 6.2 Freelancer Flow

1. Freelancer membuka website U-MOVE.
2. Freelancer melakukan registrasi atau login.
3. Freelancer melengkapi profil.
4. Freelancer mengelola informasi layanan profesional.
5. Freelancer menampilkan informasi keahlian, pengalaman, dan portofolio.
6. Freelancer melihat permintaan kolaborasi dari UMKM.
7. Freelancer memberikan tanggapan terhadap permintaan.
8. Freelancer mengelola status atau tanggapan permintaan kolaborasi.

### 6.3 Admin Flow

1. Admin masuk menggunakan akun pengelola sistem.
2. Admin melihat dashboard pengelolaan sistem.
3. Admin melihat dan mengelola informasi akun pengguna UMKM dan freelancer.
4. Admin mengelola dimensi dan indikator assessment.
5. Admin mengelola aturan rekomendasi tindakan.
6. Admin mengelola aturan pemetaan kebutuhan dengan kategori layanan profesional.
7. Admin mengelola kategori layanan profesional.
8. Data yang dikelola digunakan sebagai dasar proses assessment, analisis, dan rekomendasi.

---

## 7. Recommendation System

### 7.1 Input

Masukan utama sistem rekomendasi adalah jawaban assessment UMKM dari tujuh dimensi kebutuhan usaha.

### 7.2 Processing

Sistem mengevaluasi jawaban berdasarkan indikator dan aturan yang telah ditentukan. Aturan menggunakan pola IF–THEN untuk mengidentifikasi kebutuhan serta prioritas pengembangan usaha.

### 7.3 Output

Sistem menghasilkan dua keluaran:

**A. Rekomendasi Tindakan Pengembangan**

Berisi saran langkah yang dapat dilakukan UMKM untuk memperbaiki atau mengembangkan aspek usahanya.

Contoh:

- Memperjelas identitas merek.
- Memperbaiki tampilan visual.
- Mengembangkan desain kemasan.

**B. Rekomendasi Layanan Profesional**

Berisi kategori layanan atau penyedia jasa yang berpotensi membantu memenuhi kebutuhan pengembangan UMKM.

Contoh:

- Kebutuhan konten pemasaran dapat dicocokkan dengan layanan pengelolaan media sosial atau pembuatan konten.

### 7.4 Recommendation Flow

Jawaban Assessment → Evaluasi Indikator → Penerapan Aturan IF–THEN → Identifikasi Kebutuhan dan Prioritas → Rekomendasi Tindakan → Pemetaan Kategori Layanan Profesional → Informasi Freelancer dan Layanan.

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
| Database | MySQL     | Menyimpan data pengguna, profil, assessment, hasil analisis, rekomendasi, layanan, dan permintaan kolaborasi. |

### 8.3 Architecture Requirements

1. Sistem menggunakan pemisahan antara frontend, backend, dan database.
2. Frontend berkomunikasi dengan backend melalui REST API.
3. Frontend tidak berkomunikasi langsung dengan database.
4. Backend bertanggung jawab memproses permintaan dan mengelola interaksi dengan database.
5. Hak akses pengguna diterapkan berdasarkan role.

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
| AC-08 | Sistem dapat memproses jawaban assessment berdasarkan aturan yang tersedia.            |
| AC-09 | UMKM dapat melihat hasil analisis dan prioritas kebutuhan usaha.                       |
| AC-10 | UMKM dapat melihat rekomendasi tindakan pengembangan.                                  |
| AC-11 | UMKM dapat melihat rekomendasi kategori layanan profesional yang relevan.              |
| AC-12 | Admin dapat mengelola aturan rekomendasi dan pemetaan kategori layanan.                |
| AC-13 | Admin dapat mengelola kategori layanan profesional.                                    |
| AC-14 | UMKM dapat mencari dan melihat informasi freelancer serta layanan profesional.         |
| AC-15 | UMKM dapat mengajukan permintaan kolaborasi kepada freelancer.                         |
| AC-16 | Freelancer dapat melihat dan memberikan tanggapan terhadap permintaan kolaborasi.      |
| AC-17 | UMKM dan freelancer dapat mengetahui status atau tanggapan atas permintaan kolaborasi. |

---

## 10. Open Issues and Items to Be Finalized

Beberapa detail belum ditetapkan secara spesifik dalam deskripsi sistem dan perlu dipastikan sebelum implementasi final.

| No. | Hal yang Perlu Dipastikan     | Catatan                                                                                         |
| --- | ----------------------------- | ----------------------------------------------------------------------------------------------- |
| 1   | Detail indikator assessment   | Perlu ditentukan indikator dan pilihan jawaban untuk setiap dimensi kebutuhan usaha.            |
| 2   | Aturan analisis dan prioritas | Perlu ditentukan kondisi IF–THEN yang digunakan untuk mengidentifikasi kebutuhan dan prioritas. |
| 3   | Isi rekomendasi tindakan      | Perlu disusun daftar tindakan yang sesuai dengan hasil analisis.                                |
| 4   | Pemetaan layanan profesional  | Perlu ditentukan hubungan antara kebutuhan usaha dan kategori layanan freelancer.               |
| 5   | Detail dashboard Admin        | Perlu ditentukan ringkasan informasi yang akan ditampilkan.                                     |
| 6   | Detail pengelolaan akun       | Perlu ditentukan tindakan pengelolaan akun yang dapat dilakukan Admin.                          |
| 7   | Detail status kolaborasi      | Perlu ditentukan pilihan status dan kondisi perubahan status permintaan.                        |
| 8   | Detail postingan              | Fungsi postingan masih perlu ditetapkan sebelum dimasukkan sebagai kebutuhan fungsional utama.  |
| 9   | Atribut layanan profesional   | Perlu ditentukan atribut informasi layanan yang wajib diisi freelancer.                         |

---

## 11. Product Success Indicators

Keberhasilan pengembangan U-MOVE dinilai berdasarkan ketercapaian fungsi utama sistem, yaitu:

1. Sistem dapat menerima dan mengolah jawaban assessment UMKM berdasarkan tujuh dimensi kebutuhan usaha.
2. Sistem dapat menampilkan hasil analisis dan prioritas kebutuhan pengembangan.
3. Sistem dapat menghasilkan rekomendasi tindakan dan kategori layanan profesional berdasarkan aturan yang telah ditetapkan.
4. UMKM dapat menemukan informasi freelancer dan mengajukan permintaan kolaborasi.
5. Freelancer dapat mengelola informasi layanan dan menanggapi permintaan kolaborasi.
6. Admin dapat mengelola data pendukung yang digunakan dalam proses assessment dan rekomendasi.
7. Fungsi utama sistem berjalan sesuai kebutuhan berdasarkan hasil Black Box Testing dan evaluasi prototype.

---

## 12. Product Summary

U-MOVE merupakan sistem informasi berbasis web yang membantu UMKM memahami kondisi dan kebutuhan pengembangan usahanya melalui assessment tujuh dimensi. Hasil assessment diproses menggunakan pendekatan Rule-Based untuk menghasilkan rekomendasi tindakan dan layanan profesional yang relevan. Sistem juga menyediakan fasilitas pencarian freelancer dan pengajuan permintaan kolaborasi. Freelancer dapat mengelola profil serta layanan profesional, sedangkan Admin mengelola data pendukung sistem agar proses analisis dan rekomendasi dapat berjalan secara terstruktur.

**Core Product Flow:**

Assessment → Analisis Kebutuhan → Penentuan Prioritas → Rekomendasi Tindakan → Rekomendasi Layanan Profesional → Pencarian Freelancer → Permintaan Kolaborasi.
