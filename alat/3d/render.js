// Dijalankan di browser oleh render.mjs: merender satu objek ke kanvas transparan.
import { MODEL, desa } from "./model.js";
import { buatPanggung } from "./panggung.js";
window.DAFTAR = Object.keys(MODEL);
window.renderIkon = (nama, ukuran) => {
  const cv = document.createElement("canvas"), besar = nama === "desa";
  const p = buatPanggung(cv, besar ? desa() : MODEL[nama](), { preserveDrawingBuffer: true, ...(besar ? { rasio: 1.25, elevasi: 0.42, putar: -0.42, isi: 1.36, bidik: -0.55, bayangan: 4096 } : { putar: ["pertanian", "ternak", "cuci"].includes(nama) ? -0.75 : -0.42, isi: 1.02 }) });
  p.r.setSize(ukuran, besar ? ukuran / 1.25 : ukuran, false); p.gambar();
  const u = cv.toDataURL("image/png"); p.r.dispose(); p.r.forceContextLoss(); return u;
};
