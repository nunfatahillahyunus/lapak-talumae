/* =========================================================
   FUNGSI BERSAMA
   Dipakai index, katalog, list, tani, dan peta.
   Perbaikan di file ini langsung berlaku di semua halaman.
   ========================================================= */

// Menyambungkan kelas Tailwind ke token di css/tema.css.
if (window.tailwind) tailwind.config = {
    future: { hoverOnlyWhenSupported: true }, // hover tidak "lengket" setelah diketuk di HP
    theme: { extend: {
        colors: { gray: { 50: "#f5faf5", 100: "#eaf3ea", 200: "#d9e7da", 300: "#b9cebc", 400: "#83998a", 500: "#5b7362", 600: "#4a6151", 700: "#354b3c", 800: "#20352a", 900: "#16301e" } },
        borderRadius: { lg: "var(--radius-element)", xl: "var(--radius-element)", "2xl": "var(--radius-container)", "3xl": "var(--radius-page)" },
        boxShadow: { sm: "var(--shadow-low)", DEFAULT: "var(--shadow-low)", md: "var(--shadow-med)", lg: "var(--shadow-med)", xl: "var(--shadow-high)", "2xl": "var(--shadow-high)" },
        transitionTimingFunction: { DEFAULT: "var(--ease-out)" }
    } }
};

const URL_SHEET = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSr_Sh6mxIZFs_BdXP7zXCuEiU_FiuVcjrchMm5X8cPq8HXn2DZ2X2OQA_ObHxdVLer3dWwGdi5WVmq/pub?single=true&output=csv&gid=";
const URL_CSV_TOKO = URL_SHEET + "1489445987";
const URL_CSV_PRODUK_UMKM = URL_SHEET + "263400492";

const NAMA_HARI = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"];
const MENIT_SEHARI = 24 * 60;

// ---------- TEKS ----------

// Wajib dipakai untuk semua isi Google Sheets sebelum dimasukkan ke innerHTML.
function amanHtml(teks) {
    return String(teks ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function formatRupiah(angka) {
    const digit = String(angka ?? "").replace(/[^0-9]/g, "");
    return digit ? digit.replace(/\B(?=(\d{3})+(?!\d))/g, ".") : "0";
}

// Menunggu pengunjung berhenti mengetik sejenak, supaya HP tidak menggambar ulang tiap huruf.
function jeda(fungsi, ms = 120) {
    let tunggu;
    return (...isi) => { clearTimeout(tunggu); tunggu = setTimeout(() => fungsi(...isi), ms); };
}

// ---------- KATEGORI & PENCARIAN ----------

function daftarKategori(toko) {
    return (toko["Kategori Produk"] || "").split(",").map(k => k.trim()).filter(Boolean);
}

// Mencocokkan nama kategori secara utuh, supaya "Makanan" tidak ikut memunculkan "Makanan Hewan".
function punyaKategori(toko, kategori) {
    const dicari = kategori.trim().toLowerCase();
    return daftarKategori(toko).some(k => k.toLowerCase() === dicari);
}

function cocokPencarian(toko, teks) {
    return [toko["Nama Toko"], toko["Nama Pemilik"], toko["Kategori Produk"]]
        .some(isi => (isi || "").toLowerCase().includes(teks));
}

const GAMBAR_KATEGORI = {
    "makanan": "makanan", "minuman": "minuman", "bengkel": "bengkel", "kelontong": "kelontong", "konter pulsa": "pulsa",
    "laundry": "laundry", "atk": "atk", "makanan hewan": "hewan", "kosmetik": "kosmetik", "alat & bahan pertanian": "pertanian",
    "pakaian": "pakaian", "pangkas rambut": "pangkas", "fresh food": "segar", "frozen food": "beku", "alat & pakan ternak": "ternak",
    "sablon": "sablon", "service hp": "servis", "toko hadiah": "hadiah", "cuci kendaraan": "cuci"
};

// Kategori yang belum punya gambar memakai gambar warung.
function gambarKategori(kategori) {
    return `img/3d/${GAMBAR_KATEGORI[(kategori || "").trim().toLowerCase()] || "kelontong"}.webp`;
}

function lencanaKategori(toko) {
    const isi = daftarKategori(toko).map(k =>
        `<span class="bg-green-50 text-green-800 border border-green-200 px-2.5 py-1 rounded-full text-xs font-semibold">${amanHtml(k)}</span>`).join("");
    return isi ? `<div class="flex flex-wrap gap-1.5 mb-3">${isi}</div>` : "";
}

// Banyak toko bernama sama ("Toko Kelontong"), jadi koordinat ikut dikirim sebagai pembeda.
function linkPetaToko(toko) {
    return "peta.html?" + new URLSearchParams({
        filter: daftarKategori(toko)[0] || "",
        toko: toko["Nama Toko"] || "",
        lokasi: toko["Lokasi Toko"] || ""
    });
}

// ---------- JAM & HARI OPERASIONAL (WITA) ----------

// Menerima "7:00:00 AM", "22:00", atau "22.00". Hasilnya menit sejak tengah malam, atau null.
function menitDariJam(teks) {
    const m = String(teks ?? "").trim().match(/^(\d{1,2})[:.](\d{2})(?:[:.]\d{2})?\s*([AP]M)?$/i);
    if (!m) return null;
    let jam = Number(m[1]);
    const menit = Number(m[2]);
    if (m[3]) jam = (jam % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0);
    return jam < 24 && menit < 60 ? jam * 60 + menit : null;
}

function formatJam(teks) {
    const menit = menitDariJam(teks);
    if (menit === null) return teks;
    return String(Math.floor(menit / 60)).padStart(2, "0") + "." + String(menit % 60).padStart(2, "0");
}

function formatJamOperasional(toko) {
    const buka = (toko["Jam Buka"] || "").trim();
    const tutup = (toko["Jam Tutup"] || "").trim();
    if (buka && tutup) return `${formatJam(buka)} - ${formatJam(tutup)} WITA`;
    if (buka) return `Buka: ${formatJam(buka)} WITA`;
    if (tutup) return `Tutup: ${formatJam(tutup)} WITA`;
    return "Belum ada informasi";
}

// null berarti buka setiap hari (kolom kosong atau "Setiap Hari").
function hariBuka(teks) {
    const isi = (teks || "").toLowerCase().replace(/['’`]/g, "");
    if (/(setiap|tiap) hari/.test(isi)) return null;
    const hari = NAMA_HARI.filter(h => isi.includes(h));
    return hari.length ? hari : null;
}

// Mengembalikan true (buka), false (tutup), atau null (jadwal tidak diketahui).
function apakahBuka(toko, sekarang = Date.now()) {
    const buka = menitDariJam(toko["Jam Buka"]);
    const tutup = menitDariJam(toko["Jam Tutup"]);
    if (buka === null || tutup === null) return null;

    // WITA = UTC+8, tidak bergantung pada zona waktu HP pengunjung.
    const wita = new Date(sekarang + 8 * 3600 * 1000);
    const menit = wita.getUTCHours() * 60 + wita.getUTCMinutes();
    const hariIni = wita.getUTCDay();
    const jadwal = hariBuka(toko["Hari Operasional"]);
    const beroperasi = hari => !jadwal || jadwal.includes(NAMA_HARI[(hari + 7) % 7]);

    if (buka < tutup) return beroperasi(hariIni) && menit >= buka && menit < tutup;
    // Lewat tengah malam: dini hari masih termasuk jadwal hari sebelumnya.
    return (beroperasi(hariIni) && menit >= buka) || (beroperasi(hariIni - 1) && menit < tutup);
}

function getStatusBukaTutup(toko) {
    const buka = apakahBuka(toko);
    if (buka === null) return "";
    return buka
        ? `<span class="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-extrabold border border-green-200">BUKA</span>`
        : `<span class="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-extrabold border border-red-200">TUTUP</span>`;
}

function formatHariOperasional(teks) {
    if (!teks || !teks.trim()) return "Belum ada informasi";
    const jadwal = hariBuka(teks);
    if (/(setiap|tiap) hari/i.test(teks) || (jadwal && jadwal.length === 7)) {
        return `<span class="inline-block bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs font-bold border border-blue-200">Tiap Hari</span>`;
    }
    const isi = teks.split(",").map(h => h.trim()).filter(Boolean).map(h =>
        `<span class="inline-block bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-semibold border border-gray-200">${amanHtml(h)}</span>`).join("");
    return `<div class="flex flex-wrap gap-1">${isi}</div>`;
}

// ---------- PROMO ----------

// Google Sheets menulis tanggal sebagai bulan/hari/tahun, dibaca sebagai waktu WITA.
// Tanggal tanpa jam berarti awal hari, atau akhir hari bila akhirHari = true.
function waktuDariTanggal(teks, akhirHari = false) {
    const m = String(teks ?? "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(.+))?$/);
    if (!m || Number(m[1]) > 12 || Number(m[2]) > 31) return null;
    const menit = m[4] ? menitDariJam(m[4]) : (akhirHari ? MENIT_SEHARI : 0);
    if (menit === null) return null;
    return Date.UTC(Number(m[3]), Number(m[1]) - 1, Number(m[2]), 0, menit) - 8 * 3600 * 1000;
}

function promoAktif(produk, sekarang = Date.now()) {
    const dicentang = ["true", "ya"].includes((produk["Ada Promo ?"] || "").trim().toLowerCase());
    if (!dicentang || !produk["Harga Promo (Rp)"]) return false;
    const mulai = waktuDariTanggal(produk["Waktu Mulai Promo"]);
    const selesai = waktuDariTanggal(produk["Waktu Berakhir Promo"], true);
    return (mulai === null || sekarang >= mulai) && (selesai === null || sekarang < selesai);
}

// ---------- PENGAMBILAN DATA ----------

// Hasil disimpan 5 menit dan dipakai bersama oleh semua halaman.
async function fetchCSV(url) {
    const kunci = "talumae_v10_" + url;
    let teks = null;
    try {
        const simpanan = JSON.parse(sessionStorage.getItem(kunci));
        if (simpanan && Date.now() - simpanan.waktu < 300000) teks = simpanan.teks;
    } catch (e) { /* penyimpanan browser tidak tersedia: ambil langsung */ }

    if (teks === null) {
        const respons = await fetch(url);
        if (!respons.ok) throw new Error("Google Sheets menjawab " + respons.status);
        teks = await respons.text();
        if (teks.trimStart().startsWith("<")) throw new Error("Google Sheets tidak mengirim CSV");
        try { sessionStorage.setItem(kunci, JSON.stringify({ waktu: Date.now(), teks })); } catch (e) { /* abaikan */ }
    }
    return new Promise(resolve => Papa.parse(teks, { header: true, skipEmptyLines: true, complete: resolve }));
}

function pesanGagal(teks) {
    return `<p class="text-red-700 font-bold">${teks}</p>
        <button onclick="location.reload()" class="mt-4 bg-green-700 hover:bg-green-800 text-white text-sm font-bold py-2.5 px-5 rounded-lg transition-colors">Coba Lagi</button>`;
}

// ---------- SIDEBAR & POP-UP ----------

let fokusSebelumnya = null;

function toggleSidebar() {
    const sidebar = document.getElementById("sidebarMenu");
    const terbuka = !sidebar.classList.toggle("-translate-x-full");
    sidebar.inert = !terbuka;
    document.getElementById("latar-sidebar").classList.toggle("hidden", !terbuka);
    const tombolMenu = document.getElementById("btn-menu");
    tombolMenu.setAttribute("aria-expanded", terbuka);
    (terbuka ? sidebar.querySelector("button") : tombolMenu).focus();
}

function bukaModal(id) {
    const modal = document.getElementById(id);
    fokusSebelumnya = document.activeElement;
    document.body.style.overflow = "hidden";
    modal.classList.remove("hidden");
    setTimeout(() => {
        modal.classList.remove("opacity-0");
        modal.children[0].classList.replace("scale-95", "scale-100");
        modal.querySelector("[data-tutup]").focus();
    }, 10);
}

function tutupModal(id) {
    const modal = document.getElementById(id);
    document.body.style.overflow = "";
    modal.classList.add("opacity-0");
    modal.children[0].classList.replace("scale-100", "scale-95");
    setTimeout(() => { if (modal.classList.contains("opacity-0")) modal.classList.add("hidden"); }, 180);
    if (fokusSebelumnya) fokusSebelumnya.focus({ preventScroll: true });
}

document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.getElementById("sidebarMenu");
    sidebar.inert = true;
    const latar = document.createElement("div");
    latar.id = "latar-sidebar";
    latar.className = "hidden fixed inset-0 bg-[var(--color-overlay)] z-[104]";
    latar.addEventListener("click", toggleSidebar);
    sidebar.before(latar);

    // Klik area gelap di luar kotak menutup pop-up.
    document.addEventListener("click", e => {
        if (e.target.matches("[role=dialog]")) tutupModal(e.target.id);
    });

    document.addEventListener("keydown", e => {
        const modal = document.querySelector("[role=dialog]:not(.hidden)");
        if (e.key === "Escape") {
            if (modal) tutupModal(modal.id);
            else if (!sidebar.inert) toggleSidebar();
        } else if (e.key === "Tab" && modal) {
            // Tombol Tab tetap berputar di dalam pop-up.
            const isi = [...modal.querySelectorAll("a[href], button")];
            const ujung = e.shiftKey ? isi[0] : isi[isi.length - 1];
            if (document.activeElement === ujung) {
                e.preventDefault();
                (e.shiftKey ? isi[isi.length - 1] : isi[0]).focus();
            }
        }
    });
});
