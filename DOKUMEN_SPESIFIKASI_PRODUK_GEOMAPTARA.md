# DOKUMEN SPESIFIKASI PRODUK & NASKAH MEDIA PEMBELAJARAN INTERAKTIF
## **GEOMAPTARA (Geografi Peta Nusantara)**
**Media Pembelajaran Interaktif Berbasis Web Geospasial & Gamifikasi Edukatif**  
*Untuk Keperluan Validasi Ahli Media, Ahli Materi, dan Ahli Bahasa*

---

## BAB I. IDENTITAS & PROFIL PRODUK

### 1.1 Identitas Umum Media
| Komponen | Keterangan |
| :--- | :--- |
| **Nama Produk / Media** | **GeoMapTara** (*Geografi Peta Nusantara*) |
| **Versi Produk** | GeoMapTara v2.0 (*Edisi Petualangan Nusantara*) |
| **Pengembang & Desainer** | **Muhammad Edi Ubaidillah** |
| **Mata Pelajaran** | Ilmu Pengetahuan Alam dan Sosial (IPAS) |
| **Sasaran Pengguna** | Peserta Didik Kelas V Sekolah Dasar (SD/MI) & Guru Pendamping |
| **Kurikulum Acuan** | Kurikulum Merdeka – Fase C |
| **Topik / Bab Utama** | **Bagaimana Bentuk Indonesiaku?** |
| **Sub-Topik Pembelajaran** | 1. Sub-Materi A: Membaca Peta (*Ada Apa Saja di Peta?*)<br>2. Sub-Materi B: Letak Geografis (*Bagaimana Bentuk Negaraku?*)<br>3. Sub-Materi C: Maritim & Agraris (*Negara Kepulauan, Maritim, & Agraris*) |
| **Bentuk / Format Media** | Aplikasi Web Interaktif (*Client-Side Standalone Web Application*) |
| **Aksesibilitas Perangkat** | Multi-platform & Responsif (Komputer/PC, Laptop, Chromebook, Tablet, dan Smartphone) |

### 1.2 Filosofi Nama & Karakter Maskot Pendamping (*Pedagogical Agent*)
1. **Filosofi Nama "GeoMapTara":**
   * **Geo** (*Geografi/Bumi*): Ilmu yang mempelajari permukaan Bumi, iklim, penduduk, flora, dan fauna.
   * **Map** (*Peta/Kartografi*): Gambaran permukaan Bumi pada bidang datar dengan skala tertentu.
   * **Tara** (*Nusantara & Maskot Tara*): Merujuk pada kepulauan Nusantara sekaligus nama karakter maskot pemandu belajar.
2. **Karakter Maskot "Tara":**
   * **Wujud Visual:** Burung Cenderawasih (*fauna endemik Indonesia Timur dari Pulau Papua*) yang divisualisasikan secara ramah anak, ekspresif, dan ceria.
   * **Variasi Pose Kontekstual:**
     * `bawa buku.png` (Pose literasi: saat mengajak membaca cerita, kosakata, atau petunjuk).
     * `mengarahkan.png` & `mengarahkan v2.png` (Pose eksplorasi: saat mengajak mengamati komponen peta, menonton video, atau mengklik tombol interaktif).
     * `terbang menghadap ke kiri.png` (Pose transisi/sapaan: saat menyambut di tutorial *onboarding* dan menyongsong tantangan Teka-Teki Silang).
     * `pose jempol bagus.png` & `yeay benar.png` (Pose apresiasi: saat memberikan penguatan positif, merayakan kenaikan pos/level, dan kelulusan kuis).

---

## BAB II. SPESIFIKASI KURIKULUM & MATERI PEMBELAJARAN
*(Rujukan Utama untuk Validasi Ahli Materi)*

### 2.1 Landasan Kurikulum Merdeka (Fase C – Kelas V SD)
* **Capaian Pembelajaran (CP) Elemen Pemahaman IPAS:**
  > *"Di akhir fase ini peserta didik menggunakan peta konvensional/digital untuk mengenal letak dan kondisi geografis negara Indonesia. Peserta didik mengenal keragaman budaya nasional yang dikaitkan dengan konteks kebhinekaan..."*

* **Tujuan Pembelajaran (TP) Berorientasi Taksonomi Bloom:**
  1. **TP 1 (Level Kognitif C2 – Memahami):** Melalui kegiatan mengamati peta Indonesia, murid dapat menjelaskan fungsi peta serta menyebutkan komponen peta seperti judul, simbol, legenda, skala, dan arah mata angin dengan tepat berdasarkan hasil pengamatan.
  2. **TP 2 (Level Kognitif C2 – Memahami):** Melalui kegiatan diskusi kelompok dan pengamatan peta, murid dapat menjelaskan letak geografis Indonesia yang meliputi letak di antara benua dan samudra dengan benar.
  3. **TP 3 (Level Kognitif C4 – Menganalisis):** Melalui kegiatan analisis dan presentasi, murid dapat menyimpulkan alasan Indonesia disebut negara kepulauan, maritim, dan agraris dengan mengaitkan kondisi geografis dengan kehidupan masyarakat secara logis.

---

### 2.2 Arsitektur Alur Pembelajaran Berjenjang (*7-Pos Gamified Learning Path*)
Setiap Sub-Materi (A, B, dan C) dirancang menggunakan sistem **7 Pos Belajar Berjenjang (*Progressive Level Locking*)** bergaya Duolingo. Siswa harus menuntaskan pos secara berurutan dari Pos 1 hingga Pos 7 agar pemahaman terbangun secara konstruktivistik (dari apersepsi/cerita kontekstual ➔ analisis konsep ➔ eksplorasi interaktif ➔ rangkuman ➔ permainan kata ➔ evaluasi formatif).

```
[Pos 1: Apersepsi/Video/Cerita] ➔ [Pos 2: Materi Inti & Analisis] ➔ [Pos 3: Eksplorasi Interaktif 1]
                                                                                 ⬇
[Pos 7: Kuis Formatif 10 Soal] ⬅ [Pos 6: Mini Game TTS] ⬅ [Pos 5: Ringkasan] ⬅ [Pos 4: Eksplorasi Interaktif 2]
```

Selain materi interaktif di layar, tersedia juga fitur **Bahan Ajar (Modul PDF)** berjudul *"Bahan Ajar: Bagaimana Bentuk Indonesiaku?"* yang dapat dibaca langsung di dalam aplikasi melalui *built-in PDF Modal Viewer* maupun diunduh ke perangkat siswa.

---

### 2.3 Rincian Lengkap Konten & Naskah Materi per Sub-Materi

#### **A. SUB-MATERI A: MEMBACA PETA ("Ada Apa Saja di Peta?")**

| Pos | Judul Pos | Bentuk Aktivitas & Isi Materi Pokok |
| :---: | :--- | :--- |
| **Pos 1** | **Ayo Berpikir & Video Pembelajaran** | • **Apersepsi Visual:** Ilustrasi mengamati bentuk wilayah kepulauan Indonesia melalui peta (`materi1.png`).<br>• **Pengertian Awal:** Peta digunakan untuk menggambarkan kondisi geografis suatu wilayah pada bidang datar dengan skala tertentu.<br>• **Kotak Kosakata Baru:** Definisi istilah *Geografis* (bersangkut paut dengan geografi, ilmu yang mempelajari permukaan Bumi, iklim, penduduk, flora, fauna, serta hasil yang diperoleh dari Bumi).<br>• **Integrasi Video Pembelajaran:** Tautan & pratinjau langsung video pembelajaran YouTube (*Membaca Peta*). |
| **Pos 2** | **Cerita & Materi Inti: Apa Itu Peta?** | • **Teks Cerita Kontekstual:** *"Petualangan Raka dan Siti Membuka Peta Jawa Tengah"* (Kisah Raka dan Siti yang mengamati peta Jawa Tengah sebelum karya wisata dari Semarang ke Magelang dan Surakarta, mempertanyakan mengapa Pulau Jawa yang luas bisa muat di selembar kertas datar).<br>• **Cek Kilat (Ayo Analisis Cerita):** Pertanyaan interaktif 2 opsi dengan umpan balik instan mengapa wilayah luas bisa digambar di kertas datar (karena diperkecil dengan perbandingan **skala**).<br>• **Kesimpulan Konsep & 3 Fungsi Utama Peta:**<br>  1. Menunjukkan lokasi atau letak suatu tempat di permukaan Bumi.<br>  2. Menggambarkan luas, bentuk wilayah, dan kenampakan alam (gunung, sungai, laut).<br>  3. Menentukan arah serta menghitung perkiraan jarak antar tempat. |
| **Pos 3** | **Informasi Umum & 7 Komponen Peta** | • **Peta Interaktif Berbasis Hotspot (*Beacon Overlay*):** Gambar Peta Jawa Tengah (`petamateria.png`) dengan 6 titik kuning berkedip (*pulsing beacons*) yang dapat diklik langsung di atas peta, dilengkapi 7 tombol komponen di bawahnya.<br>• **Pelacak Misi Pengamatan (*Tracker*):** Menghitung progres `0 / 7 Komponen Diamati` hingga muncul status `🎉 7 / 7 Komponen Diamati (Lengkap!)`.<br>• **Cakupan 7 Komponen Peta:**<br>  1. **🏷️ Judul Peta:** Menginformasikan jenis dan wilayah peta (contoh: *JAWA TENGAH – Kabupaten dan Kota*).<br>  2. **📋 Legenda / Keterangan:** Menjelaskan keterangan simbol-simbol, warna, atau garis pada peta.<br>  3. **📏 Skala Peta:** Perbandingan ukuran besarnya gambar di peta dengan keadaan sebenarnya di lapangan (contoh: `1 : 425.000` artinya `1 cm` di peta mewakili `425.000 cm` atau `4,25 km` sebenarnya).<br>  4. **🧭 Arah Mata Angin:** Alat bantu menentukan orientasi arah peta (**U** = Utara di atas, **S** = Selatan, **T** = Timur, **B** = Barat).<br>  5. **📍 Simbol & Garis Koordinat:** Tanda pada peta untuk mewakili kondisi sesungguhnya (gunung, sungai, ibu kota) serta garis lintang & bujur penentu koordinat.<br>  6. **🎨 Tata Warna:** Simbol warna keadaan tempat (**Biru** = wilayah perairan, **Hijau** = dataran rendah, **Kuning sampai Cokelat** = dataran tinggi/pegunungan).<br>  7. **🗾 Peta Sisipan (*Inset*):** Peta lebih detail atau penunjuk posisi wilayah pada peta utama yang lebih luas (contoh: peta Pulau Jawa di pojok Peta Jawa Tengah). |
| **Pos 4** | **Mari Mencari Tahu! & Cara Membaca Skala** | • **Rubrik Eksplorasi (*Mari Mencari Tahu!*):** 4 langkah kegiatan mengamati peta provinsi, mencari simbol, dan mengaitkannya dengan perbandingan skala Matematika.<br>• **Informasi dari Peta:** Batas wilayah, kenampakan alam (tata warna), simbol lokasi, dan perkiraan jarak sebenarnya.<br>• **Simulasi Kalkulator Penggaris Skala Interaktif (`1 : 425.000`):** Slider interaktif dari `1 cm` hingga `10 cm`. Saat digeser oleh siswa, sistem menghitung otomatis konversi jarak peta ke sentimeter dan kilometer nyata (Contoh: `Jarak di Peta: 2 cm ➔ Jarak Sebenarnya: 850.000 cm = 8,5 km di dunia nyata! 🚗`). |
| **Pos 5** | **Ringkasan Sub-Materi A** | • 4 poin rangkuman inti tentang definisi peta, arti geografis, 7 komponen peta, dan aturan tata warna peta. |
| **Pos 6** | **Mini Game A: Teka-Teki Silang (TTS) Komponen Peta** | • Papan TTS interaktif ukuran `8 × 9` berisi 6 kata kunci: **SIMBOL** (1 Menurun), **SISIPAN** (1 Mendatar), **KOMPAS** (2 Mendatar), **LEGENDA** (3 Mendatar), **JUDUL** (4 Menurun), **SKALA** (5 Mendatar).<br>• Dilengkapi fitur **💡 Bantuan Huruf**, **✔️ Periksa Jawaban**, dan **🔄 Ulangi**. |
| **Pos 7** | **Kuis Akhir Sub-Materi A** | • 10 butir soal Pilihan Ganda acak (*shuffled*) pada halaman CBT khusus (`#screen-kuis-sub`) dengan penyimpanan riwayat skor dan *review* pembahasan di `LocalStorage`. |

---

#### **B. SUB-MATERI B: LETAK GEOGRAFIS ("Bagaimana Bentuk Negaraku?")**

| Pos | Judul Pos | Bentuk Aktivitas & Isi Materi Pokok |
| :---: | :--- | :--- |
| **Pos 1** | **Cerita & Materi Inti: Letak Geografis** | • **Ilustrasi Globe:** Posisi silang Indonesia di bola dunia (`materi3_globe.png`).<br>• **Teks Cerita Kontekstual:** *"Kapal-Kapal Besar di Persimpangan Dunia"* (Kisah Dafa dan Ayahnya yang seorang kapten kapal kargo, membahas mengapa Selat Malaka dan Laut Jawa selalu ramai dilalui kapal dagang internasional).<br>• **Cek Kilat (Ayo Analisis Cerita):** Pertanyaan interaktif mengapa perairan Indonesia selalu ramai (karena berada di posisi silang 2 benua dan 2 samudra).<br>• **Konsep Inti:** Definisi **Letak Geografis** (lokasi suatu tempat berdasarkan keadaan sebenarnya di permukaan Bumi dilihat dari posisinya terhadap benua, samudra, dan wilayah sekitarnya). Indonesia berada di Asia Tenggara pada posisi silang yang strategis. |
| **Pos 2** | **Posisi Silang Indonesia di Dunia** | • **Peta Vektor SVG Posisi Silang:** Visualisasi posisi Indonesia di antara Benua Asia (utara), Benua Australia (selatan), Samudra Hindia (barat/selatan), Samudra Pasifik (timur/utara), dan Garis Khatulistiwa `0°`.<br>• **4 Lencana Eksplorasi Interaktif (*Clickable Badges*):**<br>  1. **🌏 Dua Benua (Asia & Australia):** Indonesia sebagai jembatan penghubung dua benua besar.<br>  2. **🌊 Dua Samudra (Hindia & Pasifik):** Posisi perairan strategis dunia.<br>  3. **📍 Garis Khatulistiwa (Lintang 0°):** Garis khayal pembagi Bumi Utara–Selatan yang membuat Indonesia beriklim tropis dan disinari matahari sepanjang tahun.<br>  4. **📐 Letak Astronomis (`6°LU–11°LS` dan `95°BT–141°BT`):** Posisi garis lintang dan bujur yang membagi Indonesia menjadi 3 zona waktu (WIB, WITA, WIT). |
| **Pos 3** | **Batas Wilayah & Negara Kepulauan** | • **Matriks Batas 4 Penjuru Mata Angin:**<br>  - **⬆️ Utara:** Malaysia, Singapura, Filipina, Brunei Darussalam, Laut China Selatan, Samudra Pasifik.<br>  - **⬇️ Selatan:** Benua Australia, Timor Leste, Samudra Hindia, Laut Timor, Laut Arafura.<br>  - **⬅️ Barat:** Samudra Hindia.<br>  - **➡️ Timur:** Papua Nugini (batas darat langsung dengan Pulau Papua) & Samudra Pasifik.<br>• **Konsep Negara Kepulauan (*Archipelago*):** Ilustrasi kepulauan (`materi4.png`), fakta **17.508 pulau**, bentang Sabang–Merauke sepanjang **±5.120 km**, luas lautan yang lebih besar dari daratan, dan 5 pulau besar utama (Sumatera, Jawa, Kalimantan, Sulawesi, Papua). |
| **Pos 4** | **Pengaruh Letak Geografis Indonesia** | • **4 Kartu Sebab ➔ Akibat Interaktif (*Interactive Cause-Effect Accordion Cards*):**<br>  1. *Sebab:* ☀️ Dilalui Garis Khatulistiwa (`0°`) ➔ *Akibat:* Memiliki **iklim tropis** yang hangat dan disinari matahari sepanjang tahun.<br>  2. *Sebab:* 🌧️ Diapit Benua Asia & Australia ➔ *Akibat:* Bertiup angin muson yang membuat Indonesia memiliki **dua musim** (musim hujan & musim kemarau).<br>  3. *Sebab:* ⚓ Posisi Silang 2 Samudra & 2 Benua ➔ *Akibat:* Menjadi **jalur perdagangan internasional** yang ramai dan kaya keberagaman budaya.<br>  4. *Sebab:* 🌋 Dilalui Jalur Gunung Api & Hutan Tropis ➔ *Akibat:* Tanah sangat **subur** karena abu vulkanik serta kaya **keanekaragaman hayati (flora & fauna)**. |
| **Pos 5** | **Ringkasan Sub-Materi B** | • 4 poin rangkuman tentang definisi letak geografis, posisi 2 benua & 2 samudra, 17.508 pulau (*archipelago*), serta pengaruh iklim tropis & jalur pelayaran. |
| **Pos 6** | **Mini Game B: Teka-Teki Silang (TTS) Letak Geografis** | • Papan TTS interaktif ukuran `9 × 8` berisi 6 kata kunci: **AUSTRALIA** (1 Menurun), **ASIA** (1 Mendatar), **TROPIS** (2 Mendatar), **SUKU** (3 Menurun), **PASIFIK** (4 Mendatar), **HINDIA** (5 Mendatar). |
| **Pos 7** | **Kuis Akhir Sub-Materi B** | • 10 butir soal Pilihan Ganda acak tentang letak geografis, batas wilayah, koordinat astronomis, dan pengaruh iklim Indonesia. |

---

#### **C. SUB-MATERI C: NEGARA MARITIM & AGRARIS ("Negara Kepulauan, Maritim, & Agraris")**

| Pos | Judul Pos | Bentuk Aktivitas & Isi Materi Pokok |
| :---: | :--- | :--- |
| **Pos 1** | **Cerita & Mengenal Negara Maritim** | • **Ilustrasi Pesisir & Kapal:** Kekayaan laut dan transportasi kapal (`materi5.png`).<br>• **Teks Cerita Kontekstual:** *"Surat dari Bayu di Pesisir Pantai"* (Kisah Bayu di desa nelayan yang menceritakan bahwa 2 dari 3 bagian wilayah Indonesia adalah lautan, tempat nelayan menangkap ikan dan kapal feri menyeberangkan penumpang antarpulau).<br>• **Cek Kilat (Ayo Analisis Cerita):** Analisis mengapa Indonesia dijuluki Negara Maritim.<br>• **Definisi & 5 Ciri Negara Maritim:**<br>  1. Memiliki wilayah laut yang sangat luas.<br>  2. Memanfaatkan laut untuk kesejahteraan rakyat.<br>  3. Memiliki jalur transportasi laut (kapal, perahu antarpulau).<br>  4. Memiliki perdagangan melalui laut.<br>  5. Memiliki armada militer laut untuk menjaga kedaulatan wilayah perairan. |
| **Pos 2** | **7 Manfaat Laut Indonesia** | • **7 Kartu Chip Interaktif (*Clickable Benefit Chips*):**<br>  1. 🐟 **Sumber ikan & makanan laut lainnya:** Kaya ikan tuna, cakalang, udang, cumi-cumi, dan rumput laut sebagai sumber protein.<br>  2. 🏖️ **Tempat wisata bahari:** Keindahan pantai dan bawah laut (Raja Ampat, Bali, Bunaken, Labuan Bajo).<br>  3. 💨 **Sumber energi alternatif:** Angin laut, arus, dan gelombang laut untuk pembangkit listrik ramah lingkungan.<br>  4. 🚤 **Penghubung antarpulau:** Jalur transportasi kapal feri dan kapal barang dari Sabang sampai Merauke.<br>  5. ⛽ **Sumber daya lepas pantai:** Cadangan minyak bumi dan gas alam di bawah dasar laut.<br>  6. 🧂 **Sumber garam:** Pengolahan air laut dengan bantuan sinar matahari tropis oleh petani garam.<br>  7. 🔬 **Sumber ilmu & penelitian kelautan:** Laboratorium alam biota laut dan ekosistem terumbu karang. |
| **Pos 3** | **Cerita & Mengenal Negara Agraris** | • **Ilustrasi Sawah Subur:** Hamparan sawah hijau di kaki gunung berapi (`materi6.png`).<br>• **Teks Cerita Kontekstual:** *"Rahasia Suburnya Sawah Kakek Tono di Kaki Gunung"* (Kisah Siti berlibur ke desa Kakek Tono di lereng gunung berapi, melihat sawah padi, kebun sayur, dan peternakan sapi yang diberi pakan jerami sisa panen).<br>• **Cek Kilat (Ayo Analisis Cerita):** Analisis penyebab alami kesuburan tanah pertanian Indonesia (**abu vulkanik** gunung berapi aktif).<br>• **Definisi & 4 Ciri Negara Agraris:**<br>  1. Memiliki wilayah daratan yang luas sebagai lahan pertanian.<br>  2. Memiliki sawah, ladang, dan kebun yang luas.<br>  3. Masyarakatnya menggantungkan kegiatan ekonomi pada hasil pertanian.<br>  4. Berkaitan erat dengan bidang peternakan (pakan ternak berasal dari hasil pertanian). |
| **Pos 4** | **Perbandingan Maritim vs Agraris** | • **Tabel Komparasi Visual (*Side-by-Side Comparison*):** Membandingkan sumber daya utama, mata pencaharian penduduk (nelayan/pelaut/petani garam vs petani/pekebun/peternak), sarana kegiatan, dan potensi alam.<br>• **Kesimpulan Penting:** Indonesia adalah **Negara Maritim sekaligus Negara Agraris** karena memiliki wilayah laut yang sangat luas DAN daratan bertanah subur. |
| **Pos 5** | **Ringkasan Sub-Materi C** | • 4 poin rangkuman tentang negara maritim, 7 manfaat laut, negara agraris (peran abu vulkanik & kaitan peternakan), serta identitas ganda Indonesia. |
| **Pos 6** | **Mini Game C: Teka-Teki Silang (TTS) Maritim & Agraris** | • Papan TTS interaktif ukuran `11 × 11` berisi 6 kata kunci: **MARITIM** (1 Menurun), **AGRARIS** (2 Mendatar), **PETANI** (3 Mendatar), **NELAYAN** (4 Menurun), **GARAM** (5 Mendatar), **VULKANIK** (6 Mendatar). |
| **Pos 7** | **Kuis Akhir Sub-Materi C** | • 10 butir soal Pilihan Ganda acak tentang karakteristik, manfaat, dan budaya masyarakat maritim serta agraris. |

---

### 2.4 Spesifikasi Materi Geospasial pada Fitur "Jelajah Peta Indonesia"
Fitur **Jelajah Peta** (`#screen-peta`) bukan sekadar gambar statis, melainkan laboratorium kartografi digital berbasis **D3.js v7 & TopoJSON** dengan **4 Mode Layer Tematik** dan **1 Alat Ukur Penggaris Skala Interaktif**:

1. **Layer 1 – Eksplorasi 7 Pulau Besar & Kepulauan Nusantara:**
   Setiap provinsi yang diklik akan menyalakan (*highlight*) gugus pulau besarnya, memberikan **Stempel Paspor Nusantara**, menampilkan **Dialog Narasi Maskot Tara**, serta membuka panel informasi 3 Tab (**🌊 Letak & Batas 4 Arah**, **🌍 Kondisi Geografi & Provinsi**, **⭐ Fakta Menarik**):
   * **🏔️ Pulau Sumatra:** Pulau terbesar ke-3 di Indonesia (`±473.481 km²`), terdiri atas 10 provinsi, dilalui Pegunungan Bukit Barisan, Gunung Kerinci (`3.805 m`), Danau Toba (danau vulkanik terbesar di dunia), dan habitat Harimau Sumatra.
   * **🌋 Pulau Jawa:** Pulau terpadat (`±150 juta jiwa`, luas `±138.793 km²`), 6 provinsi, terdapat Ibu Kota Jakarta, 29 gunung berapi aktif, dan Gunung Semeru (`3.676 m`).
   * **🌿 Pulau Kalimantan:** Pulau terbesar ke-3 di dunia (`±539.460 km²` wilayah RI), 5 provinsi (termasuk IKN Nusantara di Kaltim), berbagi pulau dengan Malaysia & Brunei, memiliki Sungai Kapuas (`1.143 km`, terpanjang di Indonesia), 70% hutan hujan tropis, habitat Orangutan & Bekantan.
   * **🦌 Pulau Sulawesi:** Pulau berbentuk huruf "K" (`±180.681 km²`), 6 provinsi, terdiri atas 4 semenanjung, memiliki Danau Matano (terdalam ke-8 di dunia), serta fauna endemik Anoa dan Babirusa.
   * **🦜 Pulau Papua:** Pulau terbesar di Indonesia & ke-2 di dunia (`±416.990 km²` wilayah RI), 6 provinsi, berbatasan darat dengan Papua Nugini di timur, memiliki Pegunungan Jayawijaya / Puncak Jaya (`4.884 m`, tertinggi di Indonesia & bersalju abadi), serta habitat Burung Cenderawasih.
   * **🐚 Kepulauan Maluku:** Kepulauan Rempah-Rempah (*Spice Islands*, `±78.897 km²`, `1.027 pulau`), 2 provinsi (Maluku & Maluku Utara), penghasil cengkih & pala terbaik dunia, serta taman bawah laut Banda.
   * **🌺 Bali & Nusa Tenggara:** Pulau Dewata (`±5.780 km²`), 3 provinsi (Bali, NTB, NTT), Gunung Agung (`3.031 m`), budaya agraris Subak & wisata dunia.

2. **Layer 2 – Simulator 3 Zona Waktu Indonesia (WIB, WITA, WIT):**
   * Mewarnai provinsi Indonesia ke dalam 3 zona waktu: **WIB / UTC+7** (Biru: Sumatra, Jawa, Kalbar, Kalteng), **WITA / UTC+8** (Kuning: Kalsel, Kaltim, Kaltara, Sulawesi, Bali, NTB, NTT), dan **WIT / UTC+9** (Ungu: Maluku & Papua).
   * Dilengkapi **Slider Simulasi Jam (`00:00` – `23:00`)** dan tombol **⏰ Gunakan Jam Sekarang**. Saat digeser, ketiga jam digital berubah serentak disertai perubahan ikon suasana langit (🌅 Pagi, ☀️ Siang, 🌇 Sore, 🌙 Malam) dan **Cerita Dinamis Maskot Tara** yang membandingkan aktivitas anak-anak di Jakarta, Bali/Makassar, dan Jayapura pada detik yang sama.

3. **Layer 3 – Garis Khatulistiwa (`0°`) & Koordinat Batas Astronomis:**
   * Menampilkan garis merah menyala **Khatulistiwa (Lintang `0°`)** dan bingkai batas astronomis `6°LU–11°LS` serta `95°BT–141°BT`.
   * Memiliki **5 Pin Astronomis Interaktif**:
     1. 🏛️ **Tugu Khatulistiwa (`0°`)** – melewati Bonjol (Sumbar), Pontianak (Kalbar), Sulteng, dan Halmahera.
     2. ⬆️ **Ujung Utara (`6° LU`)** – Pulau Weh / Sabang, Aceh.
     3. ⬇️ **Ujung Selatan (`11° LS`)** – Pulau Rote, NTT.
     4. ⬅️ **Ujung Barat (`95° BT`)** – Pulau Breueh / Sabang, Aceh.
     5. ➡️ **Ujung Timur (`141° BT`)** – Perbatasan Merauke & Jayapura, Papua.

4. **Layer 4 – Jalur Cincin Api (*Ring of Fire*) & Potensi Maritim-Agraris:**
   * Menampilkan garis busur vulkanik *Ring of Fire* beserta **11 Pin Interaktif** yang menghubungkan materi Peta (Sub A), Geografis (Sub B), dan Maritim-Agraris (Sub C):
     * *7 Gunung Berapi Aktif (Simbol Segitiga Merah ▲):* **Gn. Kerinci** (`3.805 m`), **Gn. Anak Krakatau** (`813 m`), **Gn. Merapi** (`2.930 m`), **Gn. Semeru** (`3.676 m`), **Gn. Agung** (`3.031 m`), **Gn. Rinjani** (`3.726 m`), dan **Gn. Gamalama** (`1.715 m`).
     * *1 Pegunungan Salju:* **Puncak Jaya / Jayawijaya** (`4.884 m`).
     * *2 Potensi Maritim:* **Laut Natuna** (Perikanan & Migas Lepas Pantai) dan **Raja Ampat** (Wisata Bahari & Penelitian Terumbu Karang).
     * *1 Potensi Agraris:* **Lumbung Padi & Sawah Dataran Rendah** (endapan tanah vulkanik pada tata warna hijau).

5. **Alat Ukur 5 – Penggaris Skala Peta & Kalkulator Jarak Antarpulau:**
   * Siswa dapat mengklik dua titik mana saja di peta (**Titik A** dan **Titik B**) atau memilih **4 Rute Cepat** (*Sabang ➔ Merauke*, *Jakarta ➔ IKN Nusantara*, *Surabaya ➔ Makassar*, *Medan ➔ Jayapura*).
   * Sistem menggambar garis ukur putus-putus di atas peta dan menghitung secara *real-time*:
     * **Jarak di Peta ($J_p$)** dalam `cm` (berubah secara dinamis mengikuti tingkat perbesaran *Zoom* peta!).
     * **Skala Peta Saat Ini** (pada zoom `1x` = `1 : 32.000.000` atau `1 cm = 320 km`).
     * **Jarak Sebenarnya ($J_s$)** dalam `km` menggunakan rumus geodesik bola Bumi (`d3.geoDistance`).
     * **Estimasi Waktu Tempuh:** Perbandingan waktu tempuh menggunakan ✈️ Pesawat Terbang (`800 km/jam`) vs 🚢 Kapal Laut (`40 km/jam`).

---

### 2.5 Spesifikasi Evaluasi & Asesmen (Formatif & Sumatif HOTS)

1. **Asesmen Formatif dalam Materi:**
   * **3 Soal Cek Kilat (*Ayo Analisis Cerita*):** Di setiap awal sub-materi untuk menguji pemahaman bacaan cerita pembuka.
   * **3 Papan Teka-Teki Silang (18 Istilah Kunci):** Menguji penguasaan konsep dan istilah geografi sebelum masuk ke kuis.
   * **3 Paket Kuis Sub-Materi (Total 30 Soal Pilihan Ganda):** Masing-masing 10 soal untuk Sub-Materi A, B, dan C. KKM kelulusan pos adalah `70%`, dan ambang perolehan Bintang Prestasi adalah `≥ 80%` (Bintang 2) serta `100%` (Bintang 3).

2. **Asesmen Sumatif – Evaluasi Akhir CBT Berstandar HOTS (20 Soal, 30 Menit):**
   Dirancang dengan antarmuka *Computer-Based Test (CBT)* lengkap dengan penghitung waktu mundur (*countdown timer* 30 menit), panel kisi navigasi 20 nomor soal, indikator warna status soal (*Dijawab*, *Aktif*, *Belum*), modal konfirmasi pengiriman, serta halaman pembahasan komprehensif.
   * **Sebaran Bentuk Soal & Level Kognitif (C4 – Menganalisis & C5 – Mengevaluasi):**
     * **Bagian I (Nomor 1–8): Pilihan Ganda Biasa (HOTS Kontekstual & Stimulus Gambar)**
       * *Soal 1 (C4):* Menganalisis fungsi skala peta `1 : 425.000` pada jarak tempuh darat yang berbelok mengikuti kontur wilayah.
       * *Soal 2 (C5):* Mengevaluasi kendala pendaki gunung jika peta tidak memiliki komponen legenda dan skala.
       * *Soal 3 (C4):* Menganalisis kesesuaian mata pencaharian penduduk berdasarkan dominasi tata warna hijau muda (tambak bandeng) dan cokelat tua (sayuran dataran tinggi).
       * *Soal 4 (C4):* Menganalisis dampak posisi silang Indonesia terhadap akulturasi sosial-budaya di pelabuhan Nusantara.
       * *Soal 5 (C4):* Menganalisis hubungan jalur gunung berapi (*Ring of Fire*) dan mineral abu vulkanik dengan kepadatan kegiatan agraris.
       * *Soal 6 (C5):* Mengevaluasi solusi krisis listrik di pulau terpencil menggunakan energi alternatif angin laut.
       * *Soal 7 (C4):* Menganalisis dampak positif perubahan alat pertanian tradisional (*ani-ani/lesung*) ke mesin modern (*combine harvester*).
       * *Soal 8 (C5):* Mengevaluasi kebijakan pemerintah daerah terkait masalah alih fungsi lahan sawah subur menjadi pabrik.
     * **Bagian II (Nomor 9–12): Pilihan Ganda Kompleks – Kotak Centang (*Multiple Response*)**
       * *Soal 9 (C4):* Mengevaluasi syarat dan kedaulatan negara maritim pada studi kasus Negara A.
       * *Soal 10 (C4):* Membuktikan kebenaran informasi geografis berdasarkan pembacaan Peta Provinsi NTB (Laut Flores, Gunung Rinjani, Peta Sisipan Kota Mataram).
       * *Soal 11 (C4):* Mengaitkan hubungan simbiosis/saling menguntungkan antara sektor pertanian dan peternakan.
       * *Soal 12 (C4):* Menganalisis pasangan tradisi budaya (*Hajat Laut*, *Lep'mali Auh Kabang*, *Pasar Ikan*) dengan latar belakang geografis masyarakatnya.
     * **Bagian III (Nomor 13–15): Pilihan Ganda Kompleks – Tabel Kategori (*Benar/Salah*, *Sesuai/Tidak Sesuai*, *Tepat/Tidak Tepat*)**
       * *Soal 13 (C4):* Menganalisis kaidah pembuatan peta tematik, fungsi orientasi arah mata angin, dan peta sisipan.
       * *Soal 14 (C5):* Mengevaluasi kasus perusakan ekosistem laut (pukat harimau & bom ikan) serta solusi pelestarian hutan bakau (*mangrove*).
       * *Soal 15 (C4):* Menganalisis ketepatan alasan julukan Indonesia sebagai negara kepulauan, maritim, dan agraris.
     * **Bagian IV (Nomor 16–20): Pilihan Ganda Asosiasi (`1-2-3-4`) & Analisis Sebab-Akibat**
       * *Soal 16 (C4):* Mengelompokkan aktivitas ekonomi yang memanfaatkan potensi wilayah maritim (migas lepas pantai, garam Madura, wisata selam Raja Ampat).
       * *Soal 17 (C4):* Menganalisis langkah pembuatan peta tematik persebaran sungai yang benar.
       * *Soal 18 (C4):* Menganalisis faktor utama pembentuk budaya maritim dan budaya agraris.
       * *Soal 19 (C4 – Sebab-Akibat):* Menganalisis perbandingan tingkat kedetailan Peta A (`1 : 100.000`) vs Peta B (`1 : 1.000.000`).
       * *Soal 20 (C4 – Sebab-Akibat):* Menganalisis peran vital sarana transportasi laut dan pelabuhan sebagai penghubung ekonomi negara kepulauan.

---

## BAB III. SPESIFIKASI MEDIA, DESAIN VISUAL (UI/UX), & TEKNOLOGI
*(Rujukan Utama untuk Validasi Ahli Media)*

### 3.1 Arsitektur Navigasi & Layar Aplikasi (*Screen Architecture*)
Aplikasi menggunakan sistem *Single-Page Application (SPA)* dengan 9 tampilan layar (*screens*) dan 5 *modal overlay* yang berpindah secara mulus (*smooth fade-up transition* tanpa *reload* halaman):

```mermaid
flowchart TD
    A["1. Halaman Pembuka (#screen-intro)<br>Animasi GSAP, Langit & Karakter"] -->|Input Nama Siswa| B["2. Menu Utama (#screen-menu)<br>Tutorial Spotlight 5 Langkah"]
    B --> C["3. Ruang Belajar (#screen-materi)<br>3 Sub-Materi × 7 Pos + Modul PDF"]
    C --> D["4. CBT Kuis Sub-Materi (#screen-kuis-sub)<br>10 Soal PG + Review LocalStorage"]
    B --> E["5. Jelajah Peta (#screen-peta)<br>D3.js TopoJSON + 4 Layer Tematik + Penggaris"]
    B --> F["6. Evaluasi Akhir CBT (#screen-kuis)<br>20 Soal HOTS Multi-Tipe • Timer 30 Menit"]
    B --> G["7. Mini Game (#screen-game)<br>Tebas Buah Nusantara"]
    B --> H["8. Jurnal Pencapaian (#screen-pencapaian)<br>14 Misi, Paspor 7 Pulau, Sertifikat PNG"]
    B --> I["9. Petunjuk & Tentang Media<br>(#screen-petunjuk & #screen-tentang)"]
    B --> J["10. Pengaturan & Profil (#screen-pengaturan)<br>Profil, Kontrol SFX & Backsound, Reset Data"]
```

### 3.2 Desain Visual, Tata Letak (*Layout*), & Tipografi
1. **Sistem Tipografi Ramah Anak SD:**
   * **Judul & Elemen Display (`Fredoka One`):** Huruf membulat (*rounded display font*) yang tegas, ceria, dan memberikan kesan petualangan edukatif yang ramah bagi siswa kelas V SD.
   * **Teks Bacaan Utama & Soal (`Nunito`):** Huruf *sans-serif* humanis dengan tingkat keterbacaan (*legibility*) sangat tinggi pada ukuran `13px–16px`, ketebalan bervariasi (`400`, `600`, `700`, `800`, `900`), serta jarak antarbaris (*line-height*) `1.65–1.75` sehingga mata siswa tidak mudah lelah saat membaca cerita atau soal HOTS.
2. **Palet Warna Semantik (*Design Tokens*):**
   * **Biru Samudra (`--primary: #1565C0`, `--sky: #B3E5FC`, `--bg: #EFF6FF`):** Warna dominan yang merepresentasikan identitas geospasial dan negara maritim yang menenangkan.
   * **Hijau Khatulistiwa (`--green: #2E7D32`, `#43A047`):** Merepresentasikan kesuburan daratan negara agraris serta indikator jawaban benar / misi tuntas.
   * **Kuning Emas & Oranye Petualang (`--accent: #FFD600`, `--secondary: #FF6B35`):** Digunakan sebagai warna aksen pada tombol utama (*Call-to-Action*), lencana bintang, dan *beacon* interaktif untuk menarik fokus visual siswa.
   * **Merah Peringatan (`--red: #C62828`):** Digunakan secara terbatas untuk indikator batas waktu kritis (`≤ 5 menit`), aksi reset data, dan penanda koreksi jawaban.

### 3.3 Sistem Audio Prosedural (*Web Audio API Sound Engine v2.0*)
Keunggulan teknis utama GeoMapTara adalah **seluruh efek suara dan musik latar dibangkitkan secara matematis/prosedural menggunakan HTML5 Web Audio API** tanpa memuat file MP3 eksternal yang berat, sehingga aplikasi memuat secara instan dan bebas masalah gagal muat audio:
1. **Musik Latar (*Procedural Backsound "Petualangan Nusantara"*):**
   * Melodi *looping* otomatis bertempo `130 BPM` menggunakan tangga nada pentatonik ceria (`Do-Re-Mi-Sol-La` dalam C Mayor) dengan *low-pass filter* lembut (`2400 Hz`) dan volume rendah (`0.055`) agar membangun suasana belajar yang menyenangkan tanpa mengganggu konsentrasi membaca.
2. **6 Efek Suara Interaktif (*Synthesized Sound Effects*):**
   * 🖱️ `playClick()`: Suara *"Pop!"* gelembung ceria (`600Hz ➔ 1200Hz ➔ 400Hz`) setiap kali siswa menekan tombol, disertai efek visual **percikan bintang (*Click Sparkle Burst*)** di titik koordinat kursor/sentuhan.
   * ✅ `playBenar()`: Jingle 3 nada naik (*Do-Mi-Sol* / `523Hz, 659Hz, 784Hz`) ditambah *coin shimmer* saat jawaban benar.
   * ❌ `playSalah()`: Efek *"Boing"* nada turun lembut (`440Hz ➔ 180Hz`) yang tidak menakut-nakuti atau mempermalukan siswa saat menjawab salah.
   * 🏆 `playSuccess()`: Fanfare 4 nada naik (*Do-Mi-Sol-Do Tinggi*) ditambah *sparkle glitter* saat menuntaskan TTS atau Evaluasi.
   * 🌟 `playLevelCelebration()`: Arpeggio megah C Mayor 6 nada (`C5–E5–G5–B5–C6–E6`) bergaya Nintendo/Duolingo saat siswa naik pos belajar.
   * 🔔 `playNotif()`: Denting lembut dua nada saat berpindah tab atau membuka notifikasi.
3. **Kontrol Audio Fleksibel:** Tombol *floating* `🔊/🔇` selalu tersedia di pojok layar setiap saat, ditambah pengaturan terpisah antara **Efek Suara (SFX)** dan **Musik Latar (Backsound)** di menu Pengaturan.

### 3.4 Sistem Gamifikasi, Pelacakan Progres, & Penerbitan Sertifikat
1. **Jurnal Penjelajah (`#screen-pencapaian`):**
   * **Kartu Anggota Penjelajah (*Explorer ID Card*):** Menampilkan nama siswa dan **5 Tingkatan Pangkat Dinamis** berdasarkan persentase penyelesaian 14 misi:
     * `0% – 24%`: 🎒 **Penjelajah Pemula**
     * `25% – 49%`: 🧭 **Pengembara Peta**
     * `50% – 74%`: ⛵ **Pelaut Tangguh Nusantara**
     * `75% – 99%`: 🦅 **Garuda Penjelajah**
     * `100%`: 👑 **Kapten Ekspedisi Nusantara**
   * **Jalur Ekspedisi & Kapal Animasi:** *Progress bar* interaktif dengan ikon kapal `⛵` yang berlayar dari `0%` hingga `100%` seiring bertambahnya misi yang diselesaikan (6 Misi Materi/TTS/Kuis + 7 Stempel Paspor Pulau + 1 Evaluasi Akhir Mahkota = **14 Misi Utama**).
2. **Mini Game Tambahan – "Tebas Buah Nusantara" (`games/tebas-buah.html`):**
   * Permainan ketangkasan motorik memotong buah tropis Nusantara yang diintegrasikan dengan tantangan pertanyaan kuis cepat.
3. **Generator Sertifikat Kelulusan Otomatis (`HTML5 Canvas to PNG`):**
   * Terbuka otomatis ketika seluruh 14 misi tuntas dan nilai Evaluasi Akhir mencapai **≥ 80%**.
   * Merender nama lengkap siswa dan tanggal kelulusan secara presisi di atas *template* sertifikat beresolusi tinggi menggunakan `HTML5 Canvas`, lengkap dengan modal pratinjau dan tombol unduh langsung dalam format gambar `.PNG`.
4. **Penyimpanan Mandiri (*Persistent Client-Side Storage*):**
   * Menggunakan `HTML5 LocalStorage` (`13 storage keys`) untuk menyimpan nama siswa, progres 21 pos belajar, riwayat skor & pembahasan kuis, sesi kuis yang belum selesai (*auto-resume*), serta koleksi stempel pulau tanpa memerlukan koneksi *database server* atau akun *login* yang rumit bagi anak SD.

---

## BAB IV. SPESIFIKASI KEBAHASAAN & GAYA KOMUNIKASI INTERAKTIF
*(Rujukan Utama untuk Validasi Ahli Bahasa)*

### 4.1 Karakteristik & Register Bahasa
Bahasa dalam GeoMapTara dirancang khusus mengikuti **tahap perkembangan kognitif dan bahasa anak usia Sekolah Dasar Kelas V (10–11 tahun)** dengan prinsip:
1. **Komunikatif, Dialogis, dan Hangat:** Menggunakan ragam bahasa Indonesia baku yang luwes (tidak kaku/birokratis), seolah-olah guru atau sahabat sebaya (Maskot Tara) sedang berbicara langsung dengan siswa.
2. **Sapaan Inklusif & Memotivasi:** Siswa disapa secara konsisten dengan panggilan positif seperti **"Sobat Petualang"**, **"Penjelajah Cilik"**, **"Petualang"**, dan **"Kapten Nusantara"**, serta menggunakan kata ganti **"kamu"** dan **"kita"**.
3. **Kesesuaian Kaidah EYD Edisi V / PUEBI:**
   * Penggunaan huruf kapital pada nama geografi yang diikuti nama diri (*Pulau Jawa, Selat Malaka, Samudra Hindia, Pegunungan Bukit Barisan, Gunung Merapi, Danau Toba, Garis Khatulistiwa*).
   * Penggunaan huruf kecil pada istilah geografi generik yang tidak diikuti nama diri (*negara kepulauan, negara maritim, gunung berapi, dataran rendah*).
   * Penulisan cetak miring (*italics*) untuk istilah asing atau daerah (*geografi, archipelago, Spice Islands, Ring of Fire, combine harvester, Lep'mali Auh Kabang*).
   * Penulisan tanda baca bilangan dan satuan sesuai kaidah Indonesia (pemisah ribuan menggunakan titik seperti `17.508 pulau`, `425.000 cm`, dan pemisah desimal menggunakan koma seperti `4,25 km` atau `8,5 km`).

### 4.2 Pola Kalimat Ajakan Interaktif (*Interactive Pedagogical Prompts*)
Untuk menjaga keterlibatan aktif siswa (*active learning*), setiap perpindahan kegiatan selalu diawali dengan **Kotak Ajakan Maskot Tara (`tara-ajakan-box`)** yang menggunakan kata kerja operasional dan kalimat ajakan langsung:

| Kategori Interaksi | Pola Frasa / Kalimat Ajakan yang Digunakan di Aplikasi | Tujuan Pedagogis & Psikologis |
| :--- | :--- | :--- |
| **Apersepsi & Menarik Perhatian** | • *"Halo Sobat Petualang! **Pernahkah kamu melihat peta?**"*<br>• *"Tahukah kamu bahwa wilayah lautan Indonesia jauh lebih luas daripada daratannya?"*<br>• *"Pernahkah kamu bertanya-tanya, mengapa di Indonesia hanya ada musim hujan dan kemarau?"* | Membangkitkan rasa ingin tahu (*curiosity*) dan mengaitkan materi dengan pengalaman nyata siswa. |
| **Instruksi Pengamatan Visual (*Observing*)** | • *"Ayo perhatikan teks dan ilustrasi di bawah ini..."*<br>• *"Sambil menonton, **coba perhatikan** apa saja bagian-bagian penting yang ada di dalam sebuah peta ya!"*<br>• *"Sebelum menghafal pengertian peta, **ayo perhatikan cerita Raka dan Siti di bawah ini!**"*<br>• *"Ayo perhatikan Peta Jawa Tengah di bawah ini! Klik titik-titik kuning yang berkedip pada peta..."*<br>• *"Sekarang **ayo perhatikan tabel perbandingan di bawah ini!**"* | Mengarahkan fokus mata siswa ke objek visual (peta, foto, grafik, video) sebelum menarik kesimpulan konsep. |
| **Instruksi Eksplorasi & Manipulasi (*Doing*)** | • *"Ayo klik 4 lencana warna-warni di bawah peta untuk mengamati penjelasan..."*<br>• *"Ayo klik satu per satu tombol manfaat di bawah ini untuk membaca contoh nyatanya di sekitar kita!"*<br>• *"Geser tombol penggaris di bawah ini untuk melihat jarak sebenarnya di lapangan..."*<br>• *"Coba geser slider jam di bawah peta!"* | Mengubah siswa dari pembaca pasif menjadi penjelajah aktif melalui aksi *klik*, *geser*, dan *ketik*. |
| **Instruksi Penalaran (*Reasoning*)** | • *"🔍 **Ayo Analisis Cerita di Atas!**"*<br>• *"🤔 **Ayo Menalar Sebab & Akibat!**"*<br>• *"⚖️ **Ayo Bandingkan & Simpulkan!**"*<br>• *"📌 **Ayo Menyimpulkan!**"* | Melatih keterampilan berpikir tingkat tinggi (*HOTS*) secara bertahap melalui pertanyaan pemantik. |

### 4.3 Gaya Bahasa Umpan Balik (*Scaffolding & Non-Punitive Feedback*)
Seluruh pesan umpan balik (*feedback*) saat siswa menjawab soal atau bermain gim dirancang dengan pendekatan **Scaffolding Positif** (tidak pernah menyalahkan secara kasar, melainkan menjelaskan alasan logis dan mengajak mencoba kembali):
* **Saat Jawaban Benar (Penguatan Positif + Konfirmasi Konsep):**
  * *"🎉 **Tepat sekali!** Wilayah Bumi yang luas diperkecil ukurannya secara terukur menggunakan SKALA pada bidang datar yang disebut PETA!"*
  * *"🎉 **Benar sekali!** Karena Indonesia berada di posisi silang antara 2 benua (Asia & Australia) dan 2 samudra (Hindia & Pasifik), laut kita menjadi jalur pelayaran dunia yang sangat strategis!"*
  * *"🎉 **Luar biasa!** Seluruh kata pada Teka-Teki Silang berhasil kamu pecahkan dengan sempurna!"*
* **Saat Jawaban Kurang Tepat (Koreksi Ramah + Petunjuk Konsep):**
  * *"🤔 **Kurang tepat!** Kertasnya tidak sebesar pulau asli, melainkan gambarnya yang diperkecil dengan skala. Yuk pilih jawaban A!"*
  * *"🤔 **Belum tepat!** Laut di bumi tidak hanya ada di Indonesia, tetapi posisi Indonesia yang berada di tengah persilanganlah yang membuatnya strategis. Yuk pilih A!"*
  * *"🤔 **Kurang tepat!** Garam laut justru membuat tanah asin, sedangkan yang menyuburkan tanah pertanian adalah abu vulkanik gunung berapi. Yuk pilih A!"*
  * *"🤔 Masih ada huruf yang berwarna merah. Ayo perbaiki atau klik **💡 Bantuan Huruf**!"*
* **Saat Siswa Mengklik Pos yang Masih Terkunci:**
  * *"🔒 Pos 3 masih terkunci! Selesaikan Pos 2 terlebih dahulu ya, Petualang! ✨"*
* **Saat Memberi Semangat di Kuis/Evaluasi:**
  * Skor 100%: *"🌟 **Luar Biasa, Penjelajah!** Kamu berhasil meraih bintang prestasi!"*
  * Skor < 70%: *"💪 **Tetap Semangat!** Nilaimu belum mencapai 70%. Pelajari review di bawah lalu coba lagi ya!"*

### 4.4 Glosarium & Perbendaharaan Istilah Kunci dalam Aplikasi
Untuk memastikan kejelasan konsep keilmuan IPAS Kelas V SD, berikut daftar istilah baku yang diajarkan dan dijelaskan secara kontekstual di dalam GeoMapTara:
1. **Peta:** Gambaran permukaan Bumi pada bidang datar dengan menggunakan skala tertentu.
2. **Geografis:** Bersangkut paut dengan *geografi* (ilmu tentang permukaan Bumi, iklim, penduduk, flora, dan fauna).
3. **Skala:** Perbandingan ukuran besarnya gambar di peta dengan keadaan sebenarnya di lapangan.
4. **Legenda:** Kotak keterangan yang menjelaskan arti simbol-simbol pada suatu peta.
5. **Simbol Peta:** Tanda atau gambar pada peta untuk mewakili kondisi sesungguhnya di permukaan Bumi.
6. **Arah Mata Angin / Kompas:** Alat bantu untuk menentukan orientasi arah Utara, Selatan, Timur, dan Barat pada peta.
7. **Tata Warna:** Simbol warna sebagai penggambaran ketinggian atau keadaan tempat di peta (biru, hijau, kuning, cokelat).
8. **Peta Sisipan (*Inset*):** Peta kecil yang lebih detail atau penunjuk posisi wilayah pada peta utama yang lebih luas.
9. **Letak Geografis:** Lokasi suatu tempat berdasarkan keadaannya yang sebenarnya di atas permukaan Bumi terhadap benua dan samudra di sekitarnya.
10. **Letak Astronomis:** Posisi suatu wilayah berdasarkan garis lintang (`6°LU–11°LS`) dan garis bujur (`95°BT–141°BT`).
11. **Garis Khatulistiwa (Ekuator `0°`):** Garis khayal yang membagi Bumi menjadi belahan Utara dan Selatan.
12. **Negara Kepulauan (*Archipelago*):** Negara yang wilayahnya terdiri atas gugusan ribuan pulau.
13. **Negara Maritim:** Negara yang sebagian besar wilayahnya berupa perairan/laut luas dan memanfaatkan laut untuk kesejahteraan rakyat.
14. **Negara Agraris:** Negara yang sebagian besar rakyatnya bermata pencaharian dengan bercocok tanam di lahan pertanian yang subur.
15. **Abu Vulkanik:** Material mineral dari letusan gunung berapi yang menyuburkan tanah pertanian di sekitarnya.
16. **Akulturasi:** Percampuran dua budaya atau lebih yang saling bertemu dan memengaruhi tanpa menghilangkan budaya asli.

---

## BAB V. PEMETAAN INDIKATOR VALIDASI AHLI
*(Panduan Silang bagi Validator saat Menilai Produk GeoMapTara)*

### 5.1 Panduan Fokus Penilaian untuk **Ahli Media**
1. **Aspek Tampilan Visual & Estetika:** Keselarasan palet warna (`#1565C0`, `#2E7D32`, `#FFD600`), kualitas ilustrasi/maskot Tara, ketajaman peta vektor SVG/D3.js, dan kerapian tata letak (*card-based layout*).
2. **Aspek Tipografi & Keterbacaan Visual:** Ketepatan pasangan *font* `Fredoka One` dan `Nunito`, ukuran huruf, serta kontras teks terhadap latar belakang.
3. **Aspek Navigasi & Interaktivitas (UI/UX):** Kejelasan alur tombol, *onboarding spotlight tutorial*, sistem *7-Pos Level Locking*, responsivitas peta interaktif (*pan, zoom, layer switching, ruler tool*), dan kemudahan akses di berbagai ukuran layar.
4. **Aspek Audio & Efek Suara:** Kualitas dan kenyamanan *backsound* prosedural serta efek suara interaktif (*Web Audio API*), termasuk berfungsinya tombol *mute/unmute*.
5. **Aspek Kinerja Teknis & Kemandirian Produk:** Kecepatan muat (*loading*), ketahanan penyimpanan progres (`LocalStorage`), fitur pembaca/unduh Bahan Ajar PDF, serta keberhasilan sistem pencetakan Sertifikat Kelulusan `.PNG`.

### 5.2 Panduan Fokus Penilaian untuk **Ahli Materi**
1. **Aspek Kesesuaian dengan Kurikulum Merdeka:** Keterkaitan langsung antara CP Fase C, 3 Tujuan Pembelajaran (C2 & C4), dan isi ketiga Sub-Materi (A, B, dan C).
2. **Aspek Keakuratan & Kebenaran Konsep Keilmuan:** Ketepatan definisi peta, 7 komponen peta, rumus perhitungan skala, batas geografis & astronomis Indonesia (`6°LU–11°LS`, `95°BT–141°BT`), jumlah pulau (`17.508`), pembagian 3 zona waktu, hingga konsep negara maritim dan agraris.
3. **Aspek Kontekstualitas & Penyajian Pedagogis:** Efektivitas cerita pembuka (*Raka & Siti*, *Dafa & Ayah*, *Bayu*, *Kakek Tono*), simulasi penggaris skala, kartu sebab-akibat, serta 4 layer peta tematik dalam mengonkretkan konsep abstrak bagi siswa kelas V SD.
4. **Aspek Kualitas Instrumen Evaluasi (HOTS):** Kesesuaian 30 soal kuis formatif dan 20 soal evaluasi akhir CBT (level C4–C5, variasi tipe soal PG, PGK Centang, PGK Kategori, dan Sebab-Akibat) beserta kejelasan kunci jawaban dan pembahasannya.

### 5.3 Panduan Fokus Penilaian untuk **Ahli Bahasa**
1. **Aspek Kesesuaian dengan Tingkat Perkembangan Siswa:** Kesesuaian panjang kalimat, pilihan diksi, dan gaya penceritaan dengan daya tangkap siswa kelas V SD (usia 10–11 tahun).
2. **Aspek Kejelasan Instruksi & Kalimat Interaktif:** Kejelasan kalimat perintah/ajakan Maskot Tara (*"Ayo perhatikan..."*, *"Ayo analisis..."*, *"Klik titik kuning..."*), petunjuk pengerjaan TTS, dan aturan pengerjaan CBT.
3. **Aspek Kualitas Bahasa Umpan Balik (*Feedback*):** Kesantunan, sifat memotivasi (*encouraging*), dan kejelasan penjelasan logis pada pesan umpan balik saat siswa menjawab benar maupun salah.
4. **Aspek Ketepatan Kaidah Bahasa Indonesia (EYD V / PUEBI):** Ketepatan ejaan, penulisan huruf kapital pada nama geografi, pemakaian huruf miring, tanda baca, serta kejelasan rumusan pokok soal (*stem*) dan pilihan jawaban (*options*) agar tidak ambigu.
