# GeoMapTara

GeoMapTara (Geografi Peta Nusantara) adalah media pembelajaran IPAS berbasis web untuk murid kelas 5 SD (Fase C) dan guru sekolah dasar. Media ini dirancang sesuai Kurikulum Merdeka pada topik **Bagaimana Bentuk Indonesiaku?** dengan arsitektur hybrid: dapat dipakai secara mandiri melalui penyimpanan lokal (`localStorage`) tanpa login, maupun dihubungkan ke Dasbor Guru menggunakan Kode Kelas.

Akses daring:
- Halaman Murid: [https://geomaptara.pages.dev](https://geomaptara.pages.dev)
- Dasbor Guru: [https://geomaptara.pages.dev/guru](https://geomaptara.pages.dev/guru)

## Cakupan Materi dan Fitur Utama

1. **Materi Belajar Berjenjang (3 Sub-Materi, masing-masing 7 Pos)**
   - **Sub-Materi A:** Membaca Peta (komponen peta, tata warna, simulasi skala, teka-teki silang, dan kuis).
   - **Sub-Materi B:** Letak Geografis Indonesia (posisi silang benua dan samudra, batas wilayah, pengaruh letak geografis, teka-teki silang, dan kuis).
   - **Sub-Materi C:** Indonesia sebagai Negara Maritim dan Agraris (ciri, manfaat laut, kesuburan tanah, perbandingan maritim dan agraris, teka-teki silang, dan kuis).
   - Dilengkapi **Bahan Ajar (PDF)** yang dapat dibaca langsung atau diunduh serta **Glosarium IPAS**.

2. **Jelajah Peta Indonesia**
   - Peta Indonesia berbasis vektor (D3.js dan GeoJSON/TopoJSON) dengan fitur perbesaran (zoom) dan geser.
   - Empat lapisan peta tematik: 7 Pulau Besar, simulasi 3 Zona Waktu (WIB, WITA, WIT), Garis Khatulistiwa (0 derajat), dan persebaran Gunung Api.
   - Alat **Penggaris Skala** untuk mengukur estimasi jarak antarkota di peta.

3. **Mini Game**
   - Permainan *Tebas Buah Nusantara* untuk melatih pemahaman materi secara ringan di luar sesi baca.

4. **Evaluasi Akhir**
   - 20 soal HOTS dengan batas waktu 30 menit dan 4 variasi bentuk soal: Pilihan Ganda, Kotak Centang, Tabel Kategori, dan Sebab-Akibat.
   - Dilengkapi navigasi nomor soal, penanda fokus ujian saat berpindah tab, serta rekap nilai dan pembahasan.

5. **Pencapaian dan Sertifikat**
   - Penyimpanan progres belajar secara mandiri di peramban menggunakan `localStorage`.
   - Penerbitan sertifikat digital berbasis Canvas 2D yang dapat diunduh setelah memenuhi syarat ketuntasan.

6. **Mode Hybrid (Kode Kelas) dan Dasbor Guru**
   - Murid tanpa kode kelas tetap dapat belajar secara mandiri menggunakan `localStorage`.
   - Murid yang memasukkan **Kode Kelas** dari guru otomatis menyinkronkan progres belajar (Pos A/B/C), nilai kuis sub-materi, nilai evaluasi akhir, jumlah pulau dijelajahi, dan status sertifikat ke basis data Supabase secara aman.
   - Guru dapat login di `guru.html` untuk membuat kelas dan kode kelas 6 karakter, memantau seluruh murid di kelasnya, serta mengunduh rekap nilai dalam format tabel Excel (`.xlsx`).

## Teknologi yang Digunakan

- **Antarmuka dan Logika:** HTML5, CSS3, JavaScript (Vanilla)
- **Visualisasi Peta dan Animasi:** D3.js v7, TopoJSON, GSAP 3.12
- **Grafis dan Audio:** Canvas 2D, Web Audio API
- **Penyimpanan dan Basis Data:** LocalStorage API (mode mandiri) dan Supabase PostgreSQL + Auth + Row Level Security (mode kelas)
- **Ekspor Rekap Nilai:** xlsx-js-style (`.xlsx`)
- **Hosting:** Cloudflare Pages

## Struktur Direktori

```text
geomaptara/
|-- index.html          # Halaman utama aplikasi murid
|-- guru.html           # Halaman Dasbor Guru (login, kelola kelas, pantau nilai, ekspor Excel)
|-- peta.geojson        # Data geografis wilayah Indonesia
|-- css/
|   |-- main.css        # Gaya tampilan aplikasi murid (desktop dan responsif ponsel)
|   `-- guru.css        # Gaya tampilan Dasbor Guru
|-- js/
|   |-- main.js         # Logika navigasi, materi, peta, kuis, evaluasi, dan sertifikat
|   |-- cloud-sync.js   # Modul sinkronisasi hybrid (localStorage + Supabase RPC)
|   `-- guru.js         # Logika autentikasi guru, manajemen kelas, dan ekspor Excel (.xlsx)
|-- assets/             # Maskot, ilustrasi materi, foto profil, gambar soal, dan bahan ajar PDF
|-- games/              # Aset dan halaman Mini Game Tebas Buah Nusantara
|-- iconapp/            # Ikon antarmuka aplikasi
`-- iconappv2/          # Ikon antarmuka tambahan
```

## Menjalankan Secara Lokal

Karena pemuatan berkas `peta.geojson` memerlukan protokol HTTP, jalankan proyek menggunakan server lokal (bukan membuka `index.html` langsung lewat `file://`):

1. Buka folder proyek menggunakan Visual Studio Code.
2. Jalankan ekstensi **Live Server** pada berkas `index.html` (atau buka `/guru.html` untuk Dasbor Guru), atau jalankan server statis sederhana melalui terminal di folder proyek:

```bash
npx serve .
```

3. Buka alamat lokal yang ditampilkan (misalnya `http://localhost:5500` atau `http://localhost:3000`) melalui peramban.

## Pengembang dan Pembimbing

- **Pengembang Media:** Muhammad Edi Ubaidillah
- **Dosen Pembimbing:** Bagas Kurnianto, M.Pd.

## Lisensi dan Penggunaan

Media pembelajaran ini dikembangkan untuk keperluan pendidikan dan bersifat nonkomersial.
