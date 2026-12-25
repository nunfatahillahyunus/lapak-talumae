<div align="center">

<img src="favicon.svg" alt="" width="72" height="72">

# Lapak Desa Talumae

Platform digital untuk mempromosikan dan memetakan UMKM warga Desa Talumae,<br>
Kabupaten Sidenreng Rappang, Sulawesi Selatan.

[**Buka situs**](https://nunfatahillahyunus.github.io/lapak-talumae/) · [Fitur](#fitur) · [Menjalankan di komputer](#menjalankan-di-komputer) · [Mengelola data](#mengelola-data)

</div>

![Beranda Lapak Desa Talumae: petak kategori mengelilingi desa 3D](docs/beranda.webp)

## Tentang proyek

Lapak Desa Talumae membantu warga dan pembeli menemukan usaha di desa: apa yang dijual, kapan buka, dan di mana lokasinya. Pembeli menghubungi penjual langsung lewat WhatsApp, tanpa potongan aplikasi.

Proyek ini adalah luaran inovasi program Kuliah Kerja Nyata (KKN) Universitas Hasanuddin di Desa Talumae.

## Fitur

| Fitur | Penjelasan |
|---|---|
| **Papan kategori** | Kategori usaha tersusun seperti papan permainan mengelilingi desa 3D yang bisa diputar. Tombol "Kocok dadu" memilihkan kategori secara acak. |
| **Katalog toko** | Kartu toko per kategori, lengkap dengan jam buka, metode pembayaran, dan daftar harga bila datanya sudah diisi. |
| **Status buka dan tutup** | Dihitung dari hari dan jam operasional toko dalam waktu WITA, apa pun zona waktu pengunjung. |
| **Harga promo** | Harga coret tampil dan hilang sendiri sesuai tanggal mulai dan berakhirnya promo. |
| **Peta persebaran** | Pin toko dan lahan tani yang tersambung dengan daftar hasil, filter kategori, jarak, rute Google Maps, titik penting desa, serta pilihan citra satelit atau peta jalan. |
| **Pusat data** | Jumlah UMKM per kategori serta pencarian menurut nama toko, pemilik, atau kategori. |
| **Hasil tani** | Informasi panen, produk, dan sistem beli untuk kawasan sawah dan sayur. |
| **Pesan lewat WhatsApp** | Membuka percakapan langsung dengan penjual yang mencantumkan nomornya. |

![Tampilan di ponsel: beranda, pusat data, dan peta persebaran](docs/ponsel.webp)

## Cara kerja

```mermaid
flowchart LR
    A[Penjual] -->|mengisi data| B[AppSheet]
    B --> C[(Google Sheets)]
    C -->|CSV publik| D[Situs di GitHub Pages]
    D --> E[Pembeli]
    E -->|WhatsApp| A
```

Situs ini tidak memakai server sendiri. Browser pengunjung mengambil data dari Google Sheets, lalu menyimpannya sementara selama 5 menit agar perpindahan halaman terasa cepat.

| Bagian | Teknologi |
|---|---|
| Tampilan | HTML, [Tailwind CSS](https://tailwindcss.com), dan JavaScript tanpa framework |
| Data | Google Sheets, dibaca dengan [PapaParse](https://www.papaparse.com) |
| Peta | [Leaflet](https://leafletjs.com) dan [Leaflet.markercluster](https://github.com/Leaflet/Leaflet.markercluster), dengan citra dari Google Maps |
| 3D | [three.js](https://threejs.org) |
| Pengisian data | [Google AppSheet](https://about.appsheet.com) |
| Hosting | GitHub Pages |

Penamaan token desain di `css/tema.css` mengikuti [Astryx](https://astryx.atmeta.com).

## Menjalankan di komputer

Tidak ada proses build. Anda hanya memerlukan Git dan server lokal, misalnya dari Python 3.

```bash
git clone https://github.com/nunfatahillahyunus/lapak-talumae.git
cd lapak-talumae
python -m http.server
```

Buka `http://localhost:8000` di browser. Membuka berkas HTML dengan klik ganda tidak cukup, karena browser memblokir data peta dan desa 3D.

## Struktur proyek

```text
├── index.html        Beranda dan papan kategori
├── katalog.html      Daftar toko per kategori
├── list.html         Pusat data dan pencarian
├── peta.html         Peta persebaran
├── tani.html         Bursa hasil tani
├── css/
│   ├── tema.css      Warna, huruf, dan ukuran dasar
│   └── style.css     Gaya komponen
├── js/
│   ├── umum.js       Fungsi bersama: data, jadwal, promo, dan pop-up
│   └── desa3d.js     Desa 3D (hasil build, jangan diedit langsung)
├── data/             Batas dusun, lahan tani, dan titik penting (GeoJSON)
├── img/              Ikon dan gambar 3D
├── alat/3d/          Sumber model 3D
└── docs/             Gambar untuk README
```

## Mengelola data

Data toko dan produk diisi lewat AppSheet dan tersimpan di Google Sheets. Tautan CSV-nya diatur di bagian atas `js/umum.js`. Nama kolom harus sama persis, karena situs membacanya berdasarkan nama.

| Kolom | Format | Contoh |
|---|---|---|
| `Kategori Produk` | Pisahkan dengan koma bila lebih dari satu | `Makanan, Minuman` |
| `Lokasi Toko` | Lintang, bujur | `-3.9250, 119.8920` |
| `Jam Buka`, `Jam Tutup` | Jam dan menit, waktu WITA | `07:00` |
| `Hari Operasional` | Nama hari dipisah koma, atau `Setiap Hari` | `Senin, Selasa, Rabu` |
| `Nomor Whatsapp (62)` | Diawali kode negara 62 | `6281200000000` |
| `Waktu Mulai Promo`, `Waktu Berakhir Promo` | Bulan/hari/tahun | `12/31/2026` |

> [!IMPORTANT]
> Seluruh isi sheet yang diterbitkan sebagai CSV dapat dibaca publik. Jangan menyimpan kata sandi, kode rahasia, atau data pribadi di sheet tersebut.

## Mengubah situs

| Yang ingin diubah | Lokasi |
|---|---|
| Warna dan huruf | `css/tema.css` |
| Petak kategori di beranda | `index.html` |
| Gambar dan kelompok warna kategori | `GAMBAR_KATEGORI` dan `GRUP_KATEGORI` di `js/umum.js` |
| Warna penanda di peta | `KATEGORI_WARNA` di `peta.html` |
| Informasi hasil tani | `tani.html` |
| Model 3D | Ikuti panduan di [`alat/3d/BACA.md`](alat/3d/BACA.md) |

Untuk berkontribusi, buat branch baru, uji di ukuran ponsel dan komputer, lalu ajukan pull request ke `main`. Perubahan yang digabung ke `main` tayang otomatis lewat GitHub Pages.

## Lisensi

Dirilis dengan [lisensi MIT](LICENSE), hak cipta © 2026 KKN Desa Talumae.

## Kredit

Inovasi KKN Desa Talumae, Universitas Hasanuddin.<br>
© 2026 Lapak Desa Talumae, Kabupaten Sidenreng Rappang.
