# Aset 3D

- `model.js`: semua objek 3D. `panggung.js` dan `render.js`: kamera dan cahaya untuk gambar kategori.
- `desa.js`: adegan beranda. `bangun.mjs`: menghasilkan `js/desa3d.js` dan `img/3d/desa.bin.gz`.

Folder ini hanya diperlukan untuk mengubah model. Situs berjalan tanpa langkah build.

    npm i --no-save three@0.188.0 esbuild
    node alat/3d/bangun.mjs

Gambar kategori: bundel `render.js`, panggil `renderIkon("makanan", 640)` di browser, lalu simpan
hasilnya sebagai WebP 256 px di `img/3d/` dan daftarkan namanya di `GAMBAR_KATEGORI` (`js/umum.js`).
