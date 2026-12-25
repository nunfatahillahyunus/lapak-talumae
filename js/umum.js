/* =========================================================
   FUNGSI BERSAMA
   Dipakai index, katalog, list, tani, dan peta.
   Perbaikan di file ini langsung berlaku di semua halaman.
   ========================================================= */

// Menyambungkan kelas Tailwind ke token di css/tema.css.
if (window.tailwind) tailwind.config = {
    future: { hoverOnlyWhenSupported: true }, // hover tidak "lengket" setelah diketuk di HP
    theme: { extend: {
        colors: {
            gray: { 50: "#f4f7ff", 100: "#eaf0ff", 200: "#d5dcf7", 300: "#b3bae2", 400: "#7f85b8", 500: "#565b92", 600: "#474b82", 700: "#33386f", 800: "#262a63", 900: "#1b1f5e" },
            biru: { 50: "#eaf5ff", 100: "#d6eaff", 200: "#a6dbff", 300: "#7fbdf7", 400: "#5b8df0", 500: "#2f5fe6", 600: "#1f49d6", 700: "#1f49d6", 800: "#1b1f5e", 900: "#1b1f5e" }
        },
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

const GRUP_KATEGORI = {
    makan: ["makanan", "minuman", "fresh food", "frozen food"],
    belanja: ["kelontong", "atk", "kosmetik", "pakaian", "toko hadiah"],
    tani: ["alat & bahan pertanian", "alat & pakan ternak", "makanan hewan", "tani sawah", "tani sayur"]
};

// Menentukan warna kartu. Kategori di luar daftar dianggap jasa.
function grupKategori(kategori) {
    const nama = (kategori || "").trim().toLowerCase();
    return Object.keys(GRUP_KATEGORI).find(g => GRUP_KATEGORI[g].includes(nama)) || "jasa";
}

// Kategori yang belum punya gambar memakai gambar warung.
function gambarKategori(kategori) {
    return `img/3d/${GAMBAR_KATEGORI[(kategori || "").trim().toLowerCase()] || "kelontong"}.webp`;
}

function lencanaKategori(toko) {
    const isi = daftarKategori(toko).map(k =>
        `<span class="bg-biru-50 text-gray-900 px-2.5 py-1 rounded-full text-xs font-medium">${amanHtml(k)}</span>`).join("");
    return isi ? `<div class="flex flex-wrap gap-1.5">${isi}</div>` : "";
}

// Tombol Detail tampil bila toko punya daftar produk atau nomor WhatsApp.
function punyaDetail(toko) {
    return Boolean((toko["Kode Unik Toko"] || "").trim() || nomorWa(toko));
}

// Menerima "62812...", "+62 812-...", atau "0812...". Hasilnya selalu diawali 62, atau teks kosong.
function nomorWa(toko) {
    return String(toko["Nomor Whatsapp (62)"] || "").replace(/\D/g, "").replace(/^(0|(?=8))/, "62");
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
        <button onclick="location.reload()" class="tombol mt-4">Coba Lagi</button>`;
}

// ---------- SIDEBAR & POP-UP ----------

let fokusSebelumnya = null;

function toggleSidebar() {
    const sidebar = document.getElementById("sidebarMenu");
    const terbuka = !sidebar.classList.toggle("-translate-x-full");
    sidebar.inert = !terbuka;
    document.body.style.overflow = terbuka ? "hidden" : "";
    document.querySelectorAll("body > nav, body > header, body > main, body > footer").forEach(e => { e.inert = terbuka; });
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
    modal.querySelectorAll(".overflow-y-auto").forEach(e => { e.scrollTop = 0; });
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
    // Tombol pembukanya bisa sudah hilang (misalnya petunjuk di peta): pakai tombol pertama di halaman.
    const tujuan = fokusSebelumnya && fokusSebelumnya.getClientRects().length ? fokusSebelumnya : document.querySelector("main button");
    if (tujuan) tujuan.focus({ preventScroll: true });
}

document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.getElementById("sidebarMenu");
    sidebar.inert = true;
    const latar = document.createElement("div");
    latar.id = "latar-sidebar";
    latar.className = "hidden fixed inset-0 bg-[var(--color-overlay)] z-[104]";
    latar.addEventListener("click", toggleSidebar);
    sidebar.before(latar);

    // Menu tertutup sendiri saat layar melebar atau pengunjung kembali lewat tombol Back.
    const tutupMenu = () => { if (!sidebar.inert) toggleSidebar(); };
    matchMedia("(min-width: 768px)").addEventListener("change", tutupMenu);
    addEventListener("pageshow", e => { if (e.persisted) tutupMenu(); });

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
