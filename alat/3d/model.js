// Semua objek 3D situs. Dipakai untuk merender ikon (render.js) dan adegan beranda (desa.js).
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const W = {
  hijau: "#1f9d4d", hijauTua: "#136c36", daun: "#4caf3f", daunMuda: "#8fcf4a", putih: "#fbfaf4", krem: "#f0dfba",
  merah: "#e2463c", merahTua: "#b52f2a", kuning: "#f6bd2f", oranye: "#f08a34", biru: "#3b82d6", biruMuda: "#a9d8f2",
  kayu: "#b9783f", kayuTua: "#80502b", hitam: "#2b3033", abu: "#aeb8bd", abuTua: "#69757b", ungu: "#8361c9",
  merahMuda: "#f08fa9", cokelat: "#8a4b28", tanah: "#9c6b41", toska: "#25a69a", kulit: "#e6b47e"
};
// Kehalusan lengkungan. 1 untuk gambar, lebih kecil untuk adegan langsung di HP.
export const rinci = { v: 1 };
const n = (x, min) => Math.max(min, Math.round(x * rinci.v));
const cache = new Map();
export function bahan(warna, o = {}) {
  const k = warna + JSON.stringify(o);
  if (!cache.has(k)) cache.set(k, new T.MeshStandardMaterial({ color: warna, roughness: 0.5, metalness: 0, ...o }));
  return cache.get(k);
}
const LOGAM = { roughness: 0.28, metalness: 0.75 };
const jadi = (g, w, p = [0, 0, 0], r = [0, 0, 0], o) => {
  const m = new T.Mesh(g, w.isMaterial ? w : bahan(w, o));
  m.position.set(...p); m.rotation.set(...r); m.castShadow = m.receiveShadow = true; return m;
};
const kotak = (x, y, z, w, p, r, rad = 0.06, o) => jadi(new RoundedBoxGeometry(x, y, z, n(4, 1), Math.min(rad, x / 2.01, y / 2.01, z / 2.01)), w, p, r, o);
const tabung = (a, b, h, w, p, r, o, s = 40) => jadi(new T.CylinderGeometry(a, b, h, s > 8 ? n(s, 8) : s), w, p, r, o);
const bola = (r, w, p, s = [1, 1, 1], o) => { const m = jadi(new T.SphereGeometry(r, n(32, 8), n(24, 6)), w, p, [0, 0, 0], o); m.scale.set(...s); return m; };
const kapsul = (r, h, w, p, rot, o) => jadi(new T.CapsuleGeometry(r, h, n(10, 3), n(24, 8)), w, p, rot, o);
const cincin = (R, r, w, p, rot, busur = Math.PI * 2, o) => jadi(new T.TorusGeometry(R, r, n(18, 6), n(56, 14), busur), w, p, rot, o);
const bubut = (t, w, p, r, o) => jadi(new T.LatheGeometry(t.map(a => new T.Vector2(...a)), n(56, 16)), bahan(w, { side: T.DoubleSide, ...o }), p, r);
const pipa = (t, r, w, o) => jadi(new T.TubeGeometry(new T.CatmullRomCurve3(t.map(a => new T.Vector3(...a))), n(40, 8), r, n(12, 5)), w, [0, 0, 0], [0, 0, 0], o);
function bentuk(titik, tebal, w, p, r, bevel = 0.05, o) {
  const s = titik instanceof T.Shape ? titik : new T.Shape(titik.map(a => new T.Vector2(...a)));
  const g = new T.ExtrudeGeometry(s, { depth: tebal, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: n(5, 1), curveSegments: n(28, 5) });
  g.translate(0, 0, -tebal / 2); return jadi(g, w, p, r, o);
}
export const grup = (...a) => { const g = new T.Group(); g.add(...a); return g; };
const taruh = (g, p, ry = 0, s = 1) => { g.position.set(...p); g.rotation.y = ry; g.scale.setScalar(s); return g; };
const ulang = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n));
export function acak(b = 7) { return () => ((b = (b * 16807) % 2147483647) - 1) / 2147483646; }

function daunPipih(p, l, t, w, pos, rot) {
  const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(l, p * 0.35, 0, p); s.quadraticCurveTo(-l, p * 0.35, 0, 0);
  return bentuk(s, t, w, pos, rot, 0.015);
}
function ban(R, r, x) { return grup(cincin(R, r, W.hitam, [0, 0, 0], [0, 0, 0], undefined, { roughness: 0.85 }), tabung(R - r * 0.6, R - r * 0.6, r * 1.3, x || W.abu, [0, 0, 0], [Math.PI / 2, 0, 0], LOGAM), tabung(R * 0.22, R * 0.22, r * 1.9, W.putih, [0, 0, 0], [Math.PI / 2, 0, 0])); }

// ---------- KATEGORI ----------
const M = {};

M.makanan = () => grup(
  bubut([[0, 0], [0.45, 0], [0.48, 0.1], [0.85, 0.35], [1.12, 0.85], [1.17, 0.87], [1.12, 0.92], [1.03, 0.86], [0.75, 0.4], [0, 0.3]], W.putih, [0, 0, 0], [0, 0, 0], { roughness: 0.25 }),
  cincin(1.045, 0.035, W.hijau, [0, 0.68, 0], [Math.PI / 2, 0, 0]),
  tabung(1.0, 0.95, 0.06, "#d9903f", [0, 0.76, 0], [0, 0, 0], { roughness: 0.2 }),
  ...ulang(7, i => cincin(0.22 + (i % 3) * 0.07, 0.035, W.kuning, [-0.42 + (i % 2) * 0.1, 0.81 + i * 0.012, 0.3 - i * 0.05], [Math.PI / 2 + 0.2 * Math.sin(i), 0.15 * Math.cos(i * 2), 0])),
  bola(0.27, "#a8745a", [0.38, 0.93, 0.28]), bola(0.25, "#a8745a", [0.02, 0.93, -0.2]), bola(0.25, "#b07d62", [0.55, 0.9, -0.24]),
  bola(0.25, W.putih, [-0.12, 0.88, 0.62], [1, 0.62, 0.8]), bola(0.13, W.kuning, [-0.12, 0.985, 0.65], [1, 0.5, 0.8]),
  daunPipih(0.5, 0.2, 0.03, W.daun, [-0.55, 0.84, -0.3], [-1.1, 0.4, 0.5]), daunPipih(0.45, 0.18, 0.03, W.daunMuda, [-0.4, 0.84, -0.35], [-0.9, -0.3, -0.5]),
  tabung(0.035, 0.022, 2.1, W.merahTua, [0.62, 1.2, -0.75], [-0.55, 0, -1.05]), tabung(0.035, 0.022, 2.1, W.merahTua, [0.68, 1.33, -0.68], [-0.5, 0, -1.0])
);

M.minuman = () => {
  const kaca = new T.MeshPhysicalMaterial({ color: "#eaf7fb", transparent: true, opacity: 0.32, roughness: 0.05, side: T.DoubleSide, depthWrite: false });
  const gelas = jadi(new T.LatheGeometry([[0, 0], [0.55, 0], [0.6, 0.05], [0.8, 1.75], [0.84, 1.78]].map(a => new T.Vector2(...a)), 56), kaca); gelas.renderOrder = 3; gelas.castShadow = false;
  return grup(
    tabung(0.71, 0.53, 1.32, "#c9661d", [0, 0.72, 0], [0, 0, 0], { roughness: 0.15, transparent: true, opacity: 0.94 }), gelas,
    cincin(0.82, 0.035, W.putih, [0, 1.78, 0], [Math.PI / 2, 0, 0]),
    kotak(0.36, 0.36, 0.36, "#eefaff", [0.2, 1.42, 0.28], [0.4, 0.5, 0.2], 0.07, { roughness: 0.1 }), kotak(0.34, 0.34, 0.34, "#e3f5fd", [-0.28, 1.4, 0.2], [0.2, 0.9, 0.5], 0.07, { roughness: 0.1 }), kotak(0.34, 0.34, 0.34, "#eefaff", [-0.02, 1.42, -0.3], [0.7, 0.1, 0.4], 0.07),
    tabung(0.065, 0.065, 1.9, W.hijau, [0.16, 1.68, -0.12], [0, 0, -0.2]), tabung(0.067, 0.067, 0.18, W.putih, [0.27, 2.22, -0.12], [0, 0, -0.2]), tabung(0.067, 0.067, 0.18, W.putih, [0.19, 1.85, -0.12], [0, 0, -0.2]),
    grup(tabung(0.4, 0.4, 0.09, W.kuning, [0, 0, 0], [Math.PI / 2, 0, 0]), tabung(0.34, 0.34, 0.1, "#fff2b8", [0, 0, 0], [Math.PI / 2, 0, 0]), ...ulang(7, i => kotak(0.035, 0.28, 0.11, W.kuning, [Math.sin(i * 0.898) * 0.17, Math.cos(i * 0.898) * 0.17, 0], [0, 0, -i * 0.898], 0.01))).translateX(-0.66).translateY(1.86).translateZ(0.35)
  );
};

M.bengkel = () => {
  const s = new T.Shape(); // kunci pas
  s.moveTo(-0.13, -0.9); s.lineTo(-0.13, 0.62); s.quadraticCurveTo(-0.44, 0.78, -0.4, 1.12); s.quadraticCurveTo(-0.36, 1.36, -0.17, 1.46); s.lineTo(-0.17, 1.06); s.lineTo(0, 0.95); s.lineTo(0.17, 1.06); s.lineTo(0.17, 1.46);
  s.quadraticCurveTo(0.36, 1.36, 0.4, 1.12); s.quadraticCurveTo(0.44, 0.78, 0.13, 0.62); s.lineTo(0.13, -0.9); s.absarc(0, -0.95, 0.24, 0.9, Math.PI - 0.9, true);
  const roda = grup(cincin(0.78, 0.29, W.hitam, [0, 0, 0], [0, 0, 0], undefined, { roughness: 0.9 }), ...ulang(22, i => kotak(0.14, 0.1, 0.42, "#22272a", [Math.cos(i * 0.2856) * 1.04, Math.sin(i * 0.2856) * 1.04, 0], [0, 0, i * 0.2856 + Math.PI / 2], 0.03)),
    cincin(0.5, 0.07, W.abu, [0, 0, 0.06], [0, 0, 0], undefined, LOGAM), ...ulang(5, i => kotak(0.13, 0.52, 0.12, W.abu, [Math.sin(i * 1.2566) * 0.27, Math.cos(i * 1.2566) * 0.27, 0.05], [0, 0, -i * 1.2566], 0.04, LOGAM)), tabung(0.15, 0.15, 0.24, W.merah, [0, 0, 0.05], [Math.PI / 2, 0, 0]));
  return grup(taruh(roda, [-0.2, 1.09, 0]), bentuk(s, 0.12, W.merah, [0.86, 0.98, 0.52], [-0.16, 0, -0.32], 0.05, { roughness: 0.3, metalness: 0.2 }));
};

export function atapGaris(l, d, n, a = W.hijau, b = W.putih) {
  const g = new T.Group(), w = l / n;
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? b : a, x = -l / 2 + w * (i + 0.5);
    g.add(kotak(w * 0.995, 0.07, d, c, [x, 0, 0], [0.42, 0, 0], 0.02));
    g.add(tabung(w / 2 * 0.99, w / 2 * 0.99, 0.07, c, [x, -d * 0.205 - 0.05, d * 0.457 + 0.01], [Math.PI / 2, 0, 0]));
  }
  return g;
}
M.kelontong = () => grup(
  kotak(2.3, 0.14, 1.5, W.abu, [0, 0.07, 0]), kotak(2.1, 1.75, 1.15, W.krem, [0, 1.0, -0.12]),
  kotak(1.02, 0.78, 0.1, W.hitam, [-0.4, 1.12, 0.44], [0, 0, 0], 0.03), kotak(0.52, 1.25, 0.08, W.kayuTua, [0.68, 0.76, 0.47], [0, 0, 0], 0.03), bola(0.045, W.kuning, [0.51, 0.75, 0.53]),
  ...ulang(4, i => tabung(0.085, 0.085, 0.26, [W.merah, W.kuning, W.biru, W.hijau][i], [-0.77 + i * 0.24, 0.93, 0.5])), ...ulang(3, i => kotak(0.2, 0.2, 0.07, [W.oranye, W.toska, W.merahMuda][i], [-0.68 + i * 0.28, 1.34, 0.49], [0, 0, 0], 0.03)),
  kotak(1.0, 0.05, 0.12, W.kayu, [-0.4, 1.2, 0.48], [0, 0, 0], 0.02), kotak(1.2, 0.12, 0.38, W.kayu, [-0.4, 0.74, 0.58], [0, 0, 0], 0.03), kotak(1.1, 0.55, 0.1, W.hijauTua, [-0.4, 0.42, 0.48], [0, 0, 0], 0.03),
  taruh(atapGaris(2.36, 0.85, 7), [0, 1.78, 0.72]), kotak(2.3, 0.2, 1.35, W.hijauTua, [0, 1.96, -0.14]), kotak(1.4, 0.42, 0.1, W.putih, [0, 2.24, 0.3]), kotak(0.95, 0.09, 0.05, W.hijau, [0, 2.24, 0.36], [0, 0, 0], 0.02),
  grup(kotak(0.44, 0.26, 0.34, W.kayu, [0, 0.13, 0], [0, 0, 0], 0.03), ...ulang(5, i => bola(0.1, i % 2 ? W.merah : W.oranye, [-0.13 + (i % 3) * 0.13, 0.29, i > 2 ? 0.08 : -0.06]))).translateX(-0.78).translateY(0.14).translateZ(0.86)
);

const hp = (layar = W.biru) => grup(kotak(1.12, 2.15, 0.16, W.hitam, [0, 0, 0], [0, 0, 0], 0.08, { roughness: 0.25 }), kotak(1.0, 1.98, 0.04, layar, [0, 0, 0.075], [0, 0, 0], 0.02, { roughness: 0.18 }), kapsul(0.03, 0.2, W.hitam, [0, 0.9, 0.1], [0, 0, Math.PI / 2]));
M.pulsa = () => {
  const g = hp("#2f7fd8"); g.position.set(-0.12, 1.12, 0); g.rotation.set(-0.12, 0.12, 0.06);
  g.add(...ulang(4, i => kotak(0.14, 0.2 + i * 0.18, 0.08, W.putih, [-0.3 + i * 0.2, -0.05 + i * 0.09, 0.12], [0, 0, 0], 0.03)), kotak(0.66, 0.16, 0.06, W.kuning, [0, -0.52, 0.11], [0, 0, 0], 0.03));
  const kartu = [[-0.36, -0.25], [0.36, -0.25], [0.36, 0.25], [-0.2, 0.25], [-0.36, 0.1]];
  return grup(g, bentuk(kartu, 0.05, W.merah, [0.72, 0.5, 0.52], [-0.15, -0.25, -0.16], 0.03), kotak(0.24, 0.2, 0.05, W.kuning, [0.71, 0.49, 0.575], [-0.15, -0.25, -0.16], 0.03, { roughness: 0.3, metalness: 0.5 }));
};

M.laundry = () => grup(kotak(1.7, 1.95, 1.4, W.putih, [0, 1.05, 0], [0, 0, 0], 0.13, { roughness: 0.3 }), kotak(1.6, 0.36, 0.06, W.biruMuda, [0, 1.76, 0.69], [0, 0, 0], 0.03), tabung(0.11, 0.11, 0.1, W.biru, [0.55, 1.76, 0.75], [Math.PI / 2, 0, 0]), kotak(0.5, 0.13, 0.04, W.hitam, [-0.43, 1.76, 0.73], [0, 0, 0], 0.02),
  cincin(0.55, 0.09, W.abu, [0, 0.93, 0.72], [0, 0, 0], undefined, LOGAM), tabung(0.5, 0.5, 0.06, "#5ba9dd", [0, 0.93, 0.7], [Math.PI / 2, 0, 0], { roughness: 0.08 }),
  bola(0.24, W.merahMuda, [-0.18, 0.78, 0.72], [1.1, 0.8, 0.35]), bola(0.22, W.kuning, [0.18, 0.75, 0.72], [1.1, 0.8, 0.35]), ...ulang(6, i => bola([0.09, 0.06, 0.07, 0.05, 0.08, 0.05][i], "#ffffff", [[-0.2, 1.08], [0.02, 1.16], [0.2, 1.06], [-0.03, 1.02], [0.29, 0.93], [-0.33, 0.95]][i].concat(0.75), [1, 1, 0.6], { roughness: 0.1 })),
  kotak(0.18, 0.1, 0.12, W.abuTua, [-0.6, 0.05, 0.5]), kotak(0.18, 0.1, 0.12, W.abuTua, [0.6, 0.05, 0.5]),
  grup(bubut([[0, 0], [0.24, 0], [0.32, 0.36], [0.35, 0.38]], W.toska), bola(0.24, W.putih, [0, 0.33, 0], [1.1, 0.65, 1.1])).translateX(0.98).translateZ(0.72));

M.atk = () => grup(
  grup(kotak(1.5, 0.12, 1.95, W.hijauTua, [0, 0.06, 0], [0, 0, 0], 0.04), kotak(1.42, 0.2, 1.87, W.putih, [0.02, 0.2, 0], [0, 0, 0], 0.03), kotak(1.5, 0.08, 1.95, W.hijau, [0, 0.33, 0], [0, 0, 0], 0.04), kotak(0.75, 0.04, 0.4, W.putih, [0.1, 0.38, -0.4], [0, 0, 0], 0.02), ...ulang(8, i => cincin(0.17, 0.028, W.abu, [-0.74, 0.21, -0.8 + i * 0.228], [0, 0, 0], undefined, LOGAM))).rotateY(0.25),
  (() => { const g = grup(tabung(0.15, 0.15, 1.35, W.kuning, [0, 0, 0], [0, 0, 0], {}, 6), tabung(0.15, 0.035, 0.34, W.kulit, [0, -0.84, 0], [0, 0, 0], {}, 24), tabung(0.045, 0, 0.13, W.hitam, [0, -1.0, 0]), tabung(0.155, 0.155, 0.16, W.abu, [0, 0.74, 0], [0, 0, 0], LOGAM), tabung(0.15, 0.15, 0.2, W.merahMuda, [0, 0.91, 0])); g.position.set(0.5, 1.12, 0.35); g.rotation.set(0.25, 0, -0.5); return g; })(),
  kotak(0.42, 0.2, 0.26, W.merahMuda, [-0.35, 0.47, 0.55], [0, 0.5, 0], 0.06));

const tulang = (w = W.putih) => grup(kapsul(0.12, 0.62, w, [0, 0, 0], [0, 0, Math.PI / 2]), ...[[-1, 1], [-1, -1], [1, 1], [1, -1]].map(([a, b]) => bola(0.165, w, [a * 0.42, b * 0.12, 0])));
M.hewan = () => { const r = acak(11); const t = tulang(); t.position.set(0.02, 1.02, 0.1); t.rotation.set(-0.25, 0, 0.45); t.scale.setScalar(1.25);
  return grup(bubut([[0, 0], [1.1, 0], [1.13, 0.06], [0.93, 0.62], [0.87, 0.66], [0.8, 0.6], [0.72, 0.3], [0, 0.28]], W.merah, [0, 0, 0], [0, 0, 0], { roughness: 0.3 }), ...ulang(60, () => { const a = r() * 6.28, d = Math.sqrt(r()) * 0.72; return bola(0.115, r() > 0.5 ? W.cokelat : "#b06a35", [Math.cos(a) * d, 0.6 + (0.72 - d) * 0.32 * r(), Math.sin(a) * d], [1, 0.8, 1], { roughness: 0.8 }); }), t,
    grup(bola(0.17, W.putih, [0, -0.03, 0], [1.15, 0.9, 0.4]), ...ulang(4, i => bola(0.07, W.putih, [-0.2 + i * 0.133, 0.17 + (i % 3 ? 0.07 : 0), 0], [1, 1.2, 0.5]))).translateY(0.3).translateZ(1.04).rotateX(-0.32)); };

M.kosmetik = () => grup(
  grup(tabung(0.36, 0.36, 0.78, W.hitam, [0, 0.39, 0], [0, 0, 0], { roughness: 0.2 }), tabung(0.375, 0.375, 0.09, W.kuning, [0, 0.8, 0], [0, 0, 0], LOGAM), tabung(0.29, 0.29, 0.45, W.kuning, [0, 1.02, 0], [0, 0, 0], LOGAM),
    (() => { const g = new T.CylinderGeometry(0.235, 0.235, 0.85, 40, 12); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const atas = 0.24 + p.getX(i) * 0.75; p.setY(i, -0.425 + (p.getY(i) + 0.425) / 0.85 * (atas + 0.425)); } g.computeVertexNormals(); return jadi(g, "#d62e57", [0, 1.55, 0], [0, 0, 0], { roughness: 0.3 }); })()).translateX(-0.5),
  (() => { const g = grup(tabung(0.62, 0.62, 0.14, W.merahMuda, [0, 0.08, 0], [0, 0, 0], { roughness: 0.25 }), tabung(0.5, 0.5, 0.04, "#f7cdb4", [0, 0.16, 0]), (() => { const l = grup(tabung(0.62, 0.62, 0.1, W.merahMuda, [0, 0, 0], [Math.PI / 2, 0, 0], { roughness: 0.25 }), tabung(0.52, 0.52, 0.03, "#dff1fa", [0, 0, 0.055], [Math.PI / 2, 0, 0], { roughness: 0.03, metalness: 0.4 })); l.position.set(0, 0.72, -0.62); l.rotation.x = -0.2; return l; })(), bola(0.24, W.putih, [0.12, 0.27, 0.12], [1, 0.45, 1], { roughness: 0.9 })); g.position.set(0.52, 0, 0.3); g.rotation.y = -0.25; return g; })());

export const traktor = () => grup(
  taruh(ban(0.62, 0.2, W.kuning), [-0.62, 0.8, 0.62]), taruh(ban(0.62, 0.2, W.kuning), [-0.62, 0.8, -0.62]), taruh(ban(0.35, 0.14, W.kuning), [0.92, 0.48, 0.55]), taruh(ban(0.35, 0.14, W.kuning), [0.92, 0.48, -0.55]),
  kotak(1.35, 0.6, 0.72, W.hijau, [0.6, 1.08, 0], [0, 0, 0], 0.12, { roughness: 0.3 }), kotak(0.95, 0.5, 0.86, W.hijauTua, [-0.45, 0.92, 0]), kotak(0.06, 0.4, 0.55, W.hitam, [1.28, 1.06, 0], [0, 0, 0], 0.02), bola(0.09, W.putih, [1.28, 1.22, 0.26]), bola(0.09, W.putih, [1.28, 1.22, -0.26]),
  kotak(0.5, 0.1, 0.5, W.hitam, [-0.55, 1.24, 0]), kotak(0.1, 0.42, 0.5, W.hitam, [-0.8, 1.42, 0]), ...[[0.05, 0.4], [0.05, -0.4], [-0.95, 0.4], [-0.95, -0.4]].map(([x, z]) => tabung(0.04, 0.04, 1.15, W.hitam, [x, 1.72, z])), kotak(1.3, 0.11, 1.05, W.kuning, [-0.45, 2.32, 0], [0, 0, 0], 0.05), tabung(0.05, 0.05, 0.6, W.abuTua, [0.72, 1.62, 0.2]), cincin(0.17, 0.03, W.hitam, [-0.12, 1.5, 0], [0.5, Math.PI / 2, 0]),
  kotak(0.95, 0.09, 0.32, W.hijau, [-0.62, 1.56, 0.62], [0, 0, 0], 0.04), kotak(0.95, 0.09, 0.32, W.hijau, [-0.62, 1.56, -0.62], [0, 0, 0], 0.04));
M.pertanian = traktor;

const kaus = (w, bev = 0.09) => { const s = new T.Shape(); s.moveTo(-0.62, -0.95); s.lineTo(-0.62, 0.28); s.lineTo(-0.86, 0.06); s.lineTo(-1.22, 0.44); s.lineTo(-0.66, 0.98); s.lineTo(-0.32, 1.08); s.quadraticCurveTo(0, 0.72, 0.32, 1.08); s.lineTo(0.66, 0.98); s.lineTo(1.22, 0.44); s.lineTo(0.86, 0.06); s.lineTo(0.62, 0.28); s.lineTo(0.62, -0.95); s.quadraticCurveTo(0, -1.05, -0.62, -0.95); return bentuk(s, 0.2, w, [0, 0, 0], [0, 0, 0], bev, { roughness: 0.75 }); };
M.pakaian = () => { const g = grup(kaus(W.merah), pipa([[-0.34, 1.12, 0.16], [-0.18, 0.93, 0.19], [0, 0.87, 0.2], [0.18, 0.93, 0.19], [0.34, 1.12, 0.16]], 0.05, W.putih), kotak(1.3, 0.13, 0.42, W.putih, [0, -0.12, 0], [0, 0, 0], 0.02), kotak(1.3, 0.13, 0.42, W.putih, [0, -0.42, 0], [0, 0, 0], 0.02)); g.position.y = 1.1; g.rotation.set(-0.08, 0.1, 0); return g; };

M.pangkas = () => {
  const g = new T.CylinderGeometry(0.4, 0.4, 1.45, 64), a = ["#e2463c", "#fbfaf4", "#3b82d6", "#fbfaf4"].map(x => new T.Color(x));
  // Warna garis spiral dihitung per piksel lewat tekstur agar tepinya tajam.
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const x = cv.getContext("2d");
  for (let i = -8; i < 12; i++) { x.fillStyle = "#" + a[((i % 4) + 4) % 4].getHexString(); x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128 + 129, 0); x.lineTo(i * 128 + 129 + 512, 512); x.lineTo(i * 128 + 512, 512); x.fill(); }
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = T.RepeatWrapping; tx.anisotropy = 8;
  return grup(jadi(g, new T.MeshStandardMaterial({ map: tx, roughness: 0.2 }), [-0.3, 1.2, 0]), tabung(0.5, 0.56, 0.28, W.abu, [-0.3, 0.36, 0], [0, 0, 0], LOGAM), tabung(0.56, 0.5, 0.2, W.abu, [-0.3, 2.0, 0], [0, 0, 0], LOGAM), bola(0.36, W.putih, [-0.3, 2.18, 0], [1, 0.9, 1], { roughness: 0.15 }), tabung(0.62, 0.66, 0.2, W.abuTua, [-0.3, 0.1, 0], [0, 0, 0], LOGAM),
    (() => { const b = d => grup(daunPipih(1.05, 0.13, 0.05, W.abu, [0, 0.05, 0], [0, 0, 0]), kapsul(0.05, 0.35, W.hitam, [0, -0.2, 0]), cincin(0.18, 0.05, W.hitam, [d * 0.06, -0.56, 0])); const k = b(1), l = b(-1); k.rotation.z = 0.32; l.rotation.z = -0.32; l.position.z = 0.07; const s = grup(k, l, tabung(0.055, 0.055, 0.2, W.kuning, [0, 0, 0.04], [Math.PI / 2, 0, 0], LOGAM)); s.position.set(0.68, 0.92, 0.42); s.rotation.set(-0.1, -0.15, -0.16); return s; })());
};

const tomat = (p, s = 1) => { const g = grup(bola(0.3, W.merah, [0, 0.27, 0], [1, 0.86, 1], { roughness: 0.2 }), ...ulang(5, i => daunPipih(0.2, 0.07, 0.02, W.hijauTua, [0, 0.52, 0], [1.35, 0, 0]).rotateOnWorldAxis(new T.Vector3(0, 1, 0), i * 1.257))); return taruh(g, p, 0, s); };
const wortel = (p, r) => { const g = grup(tabung(0.17, 0.03, 0.95, W.oranye, [0, 0, 0]), bola(0.17, W.oranye, [0, 0.47, 0], [1, 0.5, 1]), ...ulang(5, i => kapsul(0.03, 0.32, W.daun, [Math.sin(i * 1.26) * 0.08, 0.7, Math.cos(i * 1.26) * 0.08], [Math.cos(i * 1.26) * 0.3, 0, -Math.sin(i * 1.26) * 0.3]))); g.position.set(...p); g.rotation.set(...r); return g; };
const sawi = (p, r = [0, 0, 0], s = 1) => { const g = grup(kapsul(0.17, 0.3, "#eef3d2", [0, 0.2, 0]), ...ulang(9, i => { const d = grup(daunPipih(1.0, 0.42, 0.03, i % 2 ? W.daun : W.daunMuda, [0, 0.15, 0.1], [0.32 + (i % 3) * 0.09, 0, 0])); d.rotation.y = i * 0.7; return d; })); g.position.set(...p); g.rotation.set(...r); g.scale.setScalar(s); return g; };
const terong = (p, r) => { const g = grup(kapsul(0.18, 0.45, "#5d3b8f", [0, 0, 0], [0, 0, 0], { roughness: 0.15 }), bola(0.23, "#5d3b8f", [0, -0.25, 0], [1, 1.1, 1], { roughness: 0.15 }), tabung(0.05, 0.19, 0.16, W.hijauTua, [0, 0.38, 0]), tabung(0.04, 0.04, 0.2, W.hijauTua, [0, 0.52, 0])); g.position.set(...p); g.rotation.set(...r); return g; };
const peti = (l = 2.2, d = 1.35) => grup(...[0, 1, 2].flatMap(i => [kotak(l, 0.23, 0.08, W.kayu, [0, 0.16 + i * 0.28, d / 2], [0, 0, 0], 0.03), kotak(l, 0.23, 0.08, W.kayu, [0, 0.16 + i * 0.28, -d / 2], [0, 0, 0], 0.03), kotak(0.08, 0.23, d, W.kayu, [l / 2, 0.16 + i * 0.28, 0], [0, 0, 0], 0.03), kotak(0.08, 0.23, d, W.kayu, [-l / 2, 0.16 + i * 0.28, 0], [0, 0, 0], 0.03)]), ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => kotak(0.15, 0.85, 0.13, W.kayuTua, [a * (l / 2 - 0.02), 0.43, b * (d / 2 + 0.01)], [0, 0, 0], 0.03)), kotak(l, 0.55, d, W.kayuTua, [0, 0.3, 0]));
export const sayur = () => grup(peti(), sawi([-0.62, 0.5, -0.22], [0, 0, 0.18], 1.05), sawi([0.02, 0.5, -0.35], [0, 0.4, -0.02], 1.0), wortel([0.62, 0.98, -0.28], [0.1, 0, -0.35]), wortel([0.88, 0.95, -0.12], [0.2, 0, -0.55]), terong([0.42, 0.88, 0.28], [0.3, 0, 1.15]), tomat([-0.78, 0.55, 0.36]), tomat([-0.32, 0.58, 0.42], 1.05), tomat([-0.55, 0.78, 0.2], 0.9), terong([0.72, 0.76, 0.42], [0.2, 0, 1.4]));
M.segar = () => grup(sawi([-0.42, 0, -0.35], [0, 0, 0.12], 1.65), (() => { const w = wortel([0.66, 0.86, -0.2], [0.1, 0, -0.32]); w.scale.setScalar(1.45); return w; })(), tomat([-0.12, 0, 0.62], 1.5), tomat([0.72, 0, 0.6], 1.15));

const salju = (R, t, w) => grup(...ulang(3, i => grup(kotak(t, R * 2, t, w, [0, 0, 0], [0, 0, 0], 0.03), ...[1, -1].flatMap(a => [1, -1].map(b => kotak(t * 0.85, R * 0.42, t, w, [b * R * 0.14, a * R * 0.66, 0], [0, 0, -a * b * 0.8], 0.02)))).rotateZ(i * Math.PI / 3)));
M.beku = () => { const s = salju(0.45, 0.09, W.putih); s.position.set(0, 0.68, 0.72);
  return grup(kotak(2.1, 1.15, 1.35, W.biru, [0, 0.62, 0], [0, 0, 0], 0.13, { roughness: 0.3 }), kotak(2.2, 0.16, 1.45, W.putih, [0, 1.2, 0], [0, 0, 0], 0.07), kotak(1.9, 0.06, 1.15, "#cdeaf8", [0, 1.28, 0], [0, 0, 0], 0.02), s,
    ...[[-0.6, 1.42, 0.2, 0.4], [0.05, 1.44, 0.32, 0.9], [0.62, 1.42, 0.15, 0.2], [-0.25, 1.46, -0.25, 1.3], [0.4, 1.5, -0.25, 0.6], [-0.75, 1.42, -0.3, 0.1]].map(([x, y, z, r]) => kotak(0.42, 0.4, 0.42, "#d8f1fc", [x, y, z], [r * 0.4, r, r * 0.3], 0.08, { roughness: 0.06 })),
    (() => { const e = grup(kapsul(0.24, 0.62, W.merahMuda, [0, 0, 0], [0, 0, 0], { roughness: 0.3 }), kotak(0.12, 0.45, 0.06, W.kulit, [0, -0.72, 0])); e.position.set(0.1, 1.95, 0); e.rotation.set(0, 0.3, 2.85); return e; })()); };

export const sapi = () => grup(kotak(1.55, 0.92, 0.85, W.putih, [0, 1.08, 0], [0, 0, 0], 0.34, { roughness: 0.7 }), bola(0.36, W.hitam, [-0.38, 1.28, 0.3], [1.1, 0.9, 0.42]), bola(0.3, W.hitam, [0.28, 1.0, 0.33], [1, 0.9, 0.38]), bola(0.34, W.hitam, [0.1, 1.45, -0.05], [1.1, 0.35, 1]),
  ...[[0.52, 0.27], [0.52, -0.27], [-0.52, 0.27], [-0.52, -0.27]].flatMap(([x, z]) => [tabung(0.15, 0.13, 0.6, W.putih, [x, 0.42, z]), tabung(0.14, 0.15, 0.16, W.hitam, [x, 0.08, z])]),
  grup(kotak(0.62, 0.66, 0.62, W.putih, [0, 0, 0], [0, 0, 0], 0.22, { roughness: 0.7 }), kotak(0.34, 0.36, 0.56, W.merahMuda, [0.3, -0.17, 0], [0, 0, 0], 0.15), bola(0.04, W.hitam, [0.47, -0.12, 0.13]), bola(0.04, W.hitam, [0.47, -0.12, -0.13]), bola(0.065, W.hitam, [0.27, 0.14, 0.24], undefined, { roughness: 0.1 }), bola(0.065, W.hitam, [0.27, 0.14, -0.24], undefined, { roughness: 0.1 }), bola(0.18, W.hitam, [-0.1, 0.14, 0.42], [0.6, 0.5, 1]), bola(0.18, W.hitam, [-0.1, 0.14, -0.42], [0.6, 0.5, 1]), jadi(new T.ConeGeometry(0.085, 0.3, 24), W.krem, [-0.02, 0.42, 0.2], [0.35, 0, 0]), jadi(new T.ConeGeometry(0.085, 0.3, 24), W.krem, [-0.02, 0.42, -0.2], [-0.35, 0, 0])).translateX(0.98).translateY(1.5),
  bola(0.22, W.merahMuda, [-0.25, 0.62, 0], [1.1, 0.6, 1]), pipa([[-0.76, 1.3, 0], [-0.98, 1.2, 0], [-1.02, 0.8, 0]], 0.04, W.putih), bola(0.1, W.hitam, [-1.02, 0.72, 0], [0.8, 1.3, 0.8]), cincin(0.33, 0.05, W.merah, [0.72, 1.32, 0], [0, Math.PI / 2 - 0.1, 0.0]), bola(0.1, W.kuning, [0.98, 1.05, 0.02], undefined, LOGAM));
M.ternak = sapi;

M.sablon = () => { const g = grup(kaus(W.putih), jadi(new T.CylinderGeometry(0.42, 0.42, 0.04, 48), W.hijau, [0, 0.08, 0.2], [Math.PI / 2, 0, 0]), daunPipih(0.5, 0.24, 0.03, W.kuning, [0, -0.17, 0.24], [0, 0, 0])); g.position.set(-0.12, 1.1, -0.15); g.rotation.x = -0.08;
  const r = grup(kotak(1.15, 0.22, 0.24, W.kayu, [0, 0.2, 0], [0, 0, 0], 0.08), kotak(1.08, 0.3, 0.09, W.biru, [0, -0.02, 0], [0, 0, 0], 0.03), kotak(1.08, 0.08, 0.12, W.hijau, [0, -0.17, 0.0], [0, 0, 0], 0.03)); r.position.set(0.55, 0.42, 0.62); r.rotation.set(-0.35, -0.1, -0.12); return grup(g, r, tabung(0.26, 0.24, 0.4, W.hijauTua, [-0.92, 0.2, 0.55]), tabung(0.22, 0.22, 0.03, W.daunMuda, [-0.92, 0.4, 0.55], [0, 0, 0], { roughness: 0.15 })); };

M.servis = () => { const g = hp("#dfe9ee"); g.position.set(-0.22, 1.12, 0); g.rotation.set(-0.12, 0.12, 0.06);
  g.add(...ulang(8, i => kotak(0.13, 0.24, 0.07, W.toska, [Math.sin(i * 0.785) * 0.3, Math.cos(i * 0.785) * 0.3, 0.11], [0, 0, -i * 0.785], 0.03)), cincin(0.22, 0.08, W.toska, [0, 0, 0.11]));
  const o = grup(kapsul(0.17, 0.5, W.oranye, [0, 0.62, 0]), ...ulang(6, i => kapsul(0.035, 0.45, W.hitam, [Math.sin(i * 1.047) * 0.16, 0.62, Math.cos(i * 1.047) * 0.16])), tabung(0.09, 0.12, 0.14, W.hitam, [0, 0.2, 0]), tabung(0.05, 0.05, 0.85, W.abu, [0, -0.25, 0], [0, 0, 0], LOGAM), kotak(0.13, 0.16, 0.035, W.abu, [0, -0.7, 0], [0, 0, 0], 0.01, LOGAM)); o.position.set(0.72, 0.95, 0.5); o.rotation.set(-0.1, 0, -0.42); return grup(g, o); };

M.hadiah = () => grup(kotak(1.6, 1.15, 1.6, W.merah, [0, 0.58, 0], [0, 0, 0], 0.06), kotak(1.74, 0.34, 1.74, W.merahTua, [0, 1.3, 0], [0, 0, 0], 0.07), kotak(0.32, 1.5, 1.77, W.kuning, [0, 0.755, 0], [0, 0, 0], 0.02), kotak(1.77, 1.5, 0.32, W.kuning, [0, 0.756, 0], [0, 0, 0], 0.02),
  ...[1, -1].map(a => { const c = cincin(0.3, 0.1, W.kuning, [a * 0.33, 1.68, 0], [0, 0.35 * a, 0]); c.scale.set(1.15, 0.8, 1.3); return c; }), bola(0.16, W.kuning, [0, 1.6, 0]), kotak(0.2, 0.05, 0.55, W.kuning, [0.2, 1.52, 0.42], [0.1, 0.4, 0], 0.02), kotak(0.2, 0.05, 0.55, W.kuning, [-0.2, 1.52, 0.42], [0.1, -0.4, 0], 0.02));

M.cuci = () => { const r = acak(5); return grup(kotak(2.35, 0.62, 1.1, W.biru, [0, 0.62, 0], [0, 0, 0], 0.22, { roughness: 0.18 }), kotak(1.35, 0.62, 0.96, W.biru, [-0.1, 1.08, 0], [0, 0, 0], 0.24, { roughness: 0.18 }), kotak(1.12, 0.36, 1.0, "#cfeaf7", [-0.1, 1.12, 0], [0, 0, 0], 0.1, { roughness: 0.05 }), kotak(1.4, 0.32, 0.72, "#cfeaf7", [-0.1, 1.12, 0], [0, 0, 0], 0.1, { roughness: 0.05 }), kotak(0.09, 0.42, 1.02, W.biru, [-0.12, 1.12, 0], [0, 0, 0], 0.02),
  ...[[0.72, 0.52], [0.72, -0.52], [-0.72, 0.52], [-0.72, -0.52]].map(([x, z]) => taruh(ban(0.25, 0.11), [x, 0.35, z])), bola(0.12, "#fff3c4", [1.14, 0.7, 0.34]), bola(0.12, "#fff3c4", [1.14, 0.7, -0.34]), kotak(0.08, 0.12, 0.6, W.abu, [1.16, 0.45, 0], [0, 0, 0], 0.03),
  ...ulang(34, () => { const a = r() * 6.28; const x = -0.1 + Math.cos(a) * (0.75 * Math.sqrt(r())), z = Math.sin(a) * 0.42 * Math.sqrt(r()); return bola(0.1 + r() * 0.13, "#ffffff", [x, 1.42 + r() * 0.16, z], [1, 1, 1], { roughness: 0.12 }); }), ...ulang(9, i => bola(0.07 + r() * 0.09, "#eaf8ff", [-0.9 + i * 0.22, 1.75 + r() * 0.5, -0.2 + r() * 0.6], [1, 1, 1], { roughness: 0.05 })), ...ulang(9, i => bola(0.13 + r() * 0.07, "#ffffff", [-0.45 + i * 0.12, 0.86 - (i % 3) * 0.05, 0.55], [1, 0.9, 0.6], { roughness: 0.12 }))); };

const bulir = (p, ry, len = 1, miring = 0.35, w = W.kuning) => { const g = new T.Group(); const t = ulang(6, i => [Math.pow(i / 5, 2.4) * miring * 1.7, i / 5 * 1.55 * len - Math.pow(i / 5, 5) * 0.28, 0]); g.add(pipa(t, 0.022, W.daun)); const k = new T.CatmullRomCurve3(t.map(a => new T.Vector3(...a)));
  for (let i = 0; i < 16; i++) { const q = k.getPoint(0.55 + i / 16 * 0.45), s = i % 2 ? 1 : -1; const b = bola(0.062, i % 3 ? w : "#e9a820", [q.x + 0.045, q.y, q.z + s * 0.055], [0.75, 1.5, 0.75]); b.rotation.set(s * 0.45, 0, -0.75); g.add(b); }
  g.position.set(...p); g.rotation.y = ry; return g; };
M.tani = () => grup(...ulang(11, i => bulir([Math.cos(i * 2.4) * 0.1, 0, Math.sin(i * 2.4) * 0.1], i * 2.4, 1.15 + (i % 3) * 0.12, 0.42)), ...ulang(7, i => { const d = grup(daunPipih(1.5, 0.12, 0.02, i % 2 ? W.daun : W.hijau, [0, 0, 0.05], [0.42, 0, 0])); d.rotation.y = i * 0.9 + 0.3; return d; }), cincin(0.17, 0.06, W.merah, [0, 0.42, 0], [Math.PI / 2, 0, 0]), cincin(0.17, 0.05, W.merah, [0, 0.52, 0], [Math.PI / 2, 0, 0]));

// ---------- LINGKUNGAN DESA ----------
export function kelapa(t = 2.2) {
  const u = [t * 0.16, t, 0];
  return grup(pipa([[0, 0, 0], [t * 0.02, t * 0.35, 0], [t * 0.08, t * 0.72, 0], u], 0.085, W.kayu), ...ulang(8, i => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.6, 0.3, 1.15, -0.42); s.quadraticCurveTo(0.5, 0.0, 0, -0.1); const d = grup(bentuk(s, 0.12, i % 2 ? W.daun : W.hijau, [0, 0, 0], [0, 0, 0], 0.02)); d.position.set(...u); d.rotation.y = i * 0.785; return d; }), ...ulang(3, i => bola(0.12, W.cokelat, [u[0] + Math.cos(i * 2.1) * 0.13, t - 0.12, Math.sin(i * 2.1) * 0.13])));
}
// Rumah panggung Bugis: bertiang, atap pelana curam dengan timpa' laja bersusun.
export function rumahPanggung() {
  const segi = (l, t) => [[-l, 0], [l, 0], [0, t]];
  return grup(...[-0.95, 0, 0.95].flatMap(x => [-0.6, 0.6].map(z => tabung(0.075, 0.075, 0.95, W.kayuTua, [x, 0.47, z]))), kotak(2.45, 0.12, 1.65, W.kayuTua, [0, 0.95, 0], [0, 0, 0], 0.03), kotak(2.2, 0.95, 1.35, W.kayu, [0, 1.45, 0], [0, 0, 0], 0.03),
    ...ulang(5, i => kotak(2.22, 0.02, 1.37, W.kayuTua, [0, 1.12 + i * 0.17, 0], [0, 0, 0], 0.005)),
    ...[-0.62, 0.72].map(x => grup(kotak(0.4, 0.46, 0.05, W.putih, [x, 1.52, 0.69], [0, 0, 0], 0.02), kotak(0.32, 0.38, 0.05, W.toska, [x, 1.52, 0.705], [0, 0, 0], 0.02))), kotak(0.42, 0.78, 0.06, W.hijauTua, [0.06, 1.38, 0.69], [0, 0, 0], 0.02),
    (() => { const a = bentuk(segi(1.0, 1.0), 2.45, "#b4532f", [0, 1.92, 0], [0, Math.PI / 2, 0], 0.03, { roughness: 0.7 }); return a; })(), ...[1, -1].map(s => bentuk(segi(0.72, 0.72), 0.06, W.krem, [s * 1.27, 1.98, 0], [0, Math.PI / 2, 0], 0.01)), ...[1, -1].flatMap(s => [0.18, 0.38].map(y => kotak(0.05, 0.035, 1.1 - y * 1.7, W.kayu, [s * 1.33, 1.98 + y, 0], [0, 0, 0], 0.01))),
    ...ulang(6, i => kotak(0.52, 0.06, 0.18, W.kayu, [0.06, 0.1 + i * 0.155, 1.6 - i * 0.15], [0, 0, 0], 0.02)), ...[-0.22, 0.34].map(x => kotak(0.05, 1.28, 0.07, W.kayuTua, [x, 0.5, 1.22], [-0.77, 0, 0], 0.02)));
}
export function petakSawah(l, d, nx, nz, matang) {
  const g = grup(kotak(l, 0.16, d, W.tanah, [0, 0.08, 0], [0, 0, 0], 0.05), kotak(l - 0.16, 0.05, d - 0.16, matang ? "#b9a24a" : "#69a9b5", [0, 0.15, 0], [0, 0, 0], 0.02, { roughness: matang ? 0.8 : 0.12 }));
  const geo = new T.ConeGeometry(0.055, matang ? 0.4 : 0.3, 5); geo.translate(0, 0.17, 0); const inst = new T.InstancedMesh(geo, bahan(matang ? "#e8b93a" : W.daun, { roughness: 0.8 }), nx * nz * 3), o = new T.Object3D(), r = acak(nx * 31 + nz); let k = 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let q = 0; q < 3; q++) { o.position.set(-l / 2 + (i + 0.75) * l / (nx + 0.5) + (r() - 0.5) * 0.06, 0.16, -d / 2 + (j + 0.75) * d / (nz + 0.5) + (r() - 0.5) * 0.06); o.rotation.set((q - 1) * 0.3, r() * 3, (r() - 0.5) * 0.3); o.scale.setScalar(0.85 + r() * 0.35); o.updateMatrix(); inst.setMatrixAt(k++, o.matrix); }
  inst.castShadow = true; g.add(inst); return g;
}
export const sawah = () => grup(taruh(petakSawah(2.9, 1.0, 13, 4, true), [0, 0, 0.98]), kotak(2.9, 0.4, 1.0, W.tanah, [0, 0.2, 0]), taruh(petakSawah(2.9, 1.0, 13, 4, true), [0, 0.32, 0]), kotak(2.9, 0.72, 1.0, W.tanah, [0, 0.36, -0.98]), taruh(petakSawah(2.9, 1.0, 13, 4, false), [0, 0.64, -0.98]),
  taruh(grup(...[[-0.32, -0.25], [0.32, -0.25], [-0.32, 0.25], [0.32, 0.25]].map(([x, z]) => tabung(0.035, 0.035, 0.7, W.kayuTua, [x, 0.35, z])), kotak(0.85, 0.07, 0.7, W.kayu, [0, 0.5, 0], [0, 0, 0], 0.02), jadi(new T.ConeGeometry(0.72, 0.5, 4), W.kayuTua, [0, 0.95, 0], [0, Math.PI / 4, 0], { flatShading: true })), [0.85, 0.75, -1.0], 0.2, 1.1), taruh(kelapa(1.7), [-1.05, 0.72, -1.15], 0.5, 0.9));
M.sawah = sawah; M.sayur = sayur;

export function desa() {
  const alas = bentuk((() => { const s = new T.Shape(), a = 3.9, b = 3.0, r = 0.9; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; })(), 0.3, "#6fb544", [0, -0.2, 0], [-Math.PI / 2, 0, 0], 0.08, { roughness: 0.85 });
  const tanah = alas.clone(); tanah.material = bahan(W.tanah, { roughness: 0.9 }); tanah.position.y = -0.55; tanah.scale.set(0.985, 0.985, 1.3);
  const semak = (x, z, s) => grup(bola(0.24 * s, W.hijau, [x, 0.17 * s, z]), bola(0.18 * s, W.daun, [x + 0.2 * s, 0.13 * s, z + 0.06]), bola(0.16 * s, W.hijauTua, [x - 0.2 * s, 0.12 * s, z]));
  return grup(alas, tanah, kotak(7.7, 0.05, 0.95, "#d8c08c", [0, 0.03, 1.0], [0, 0, 0], 0.02, { roughness: 0.9 }), kotak(0.7, 0.05, 1.1, "#d8c08c", [-2.1, 0.028, 0.3], [0, 0, 0], 0.02, { roughness: 0.9 }),
    taruh(rumahPanggung(), [-2.15, 0, -1.35], 0.12, 1.02), taruh(M.kelontong(), [1.0, 0, -0.55], -0.1, 0.95), taruh(petakSawah(1.75, 1.15, 8, 5, true), [2.75, 0, -2.0]), taruh(petakSawah(1.75, 1.15, 8, 5, false), [0.85, 0, -2.2]),
    taruh(traktor(), [2.85, 0, 1.0], Math.PI + 0.06, 0.55), taruh(sapi(), [-2.6, 0, 2.15], 0.5, 0.48), taruh(sayur(), [0.55, 0, 2.1], 0.15, 0.5), taruh(kelapa(2.7), [-3.4, 0, -0.15], 2.6), taruh(kelapa(2.2), [-0.45, 0, -2.1], 0.4), taruh(kelapa(1.9), [3.35, 0, -0.85], 0.2, 0.9), semak(-0.75, -0.55, 1.1), semak(2.5, -0.75, 1), semak(-1.4, 2.35, 0.9), semak(1.7, 2.4, 0.8), semak(-3.3, 1.95, 0.7));
}
// Bidak permainan dan pin peta
M.bidak = () => bubut([[0, 0], [0.62, 0], [0.66, 0.08], [0.6, 0.24], [0.42, 0.36], [0.27, 0.75], [0.22, 1.05], [0.4, 1.14], [0.4, 1.22], [0.2, 1.28], [0.34, 1.44], [0.4, 1.66], [0.34, 1.88], [0.2, 2.02], [0, 2.07]], W.merah, [0, 0, 0], [0, 0, 0], { roughness: 0.22 });
M.pin = () => grup(bubut([[0, 0], [0.12, 0.2], [0.36, 0.72], [0.72, 1.25], [0.84, 1.7], [0.72, 2.12], [0.42, 2.42], [0, 2.52]], W.merah, [0, 0.05, 0], [0, 0, 0], { roughness: 0.22 }), bola(0.4, W.putih, [0, 1.76, 0.6], [1, 1, 0.5]), tabung(1.25, 1.3, 0.12, W.daun, [0, 0, 0]), kotak(2.5, 0.03, 0.4, "#e7cd92", [0, 0.07, 0.1], [0, 0.5, 0], 0.01));
export const MODEL = M;
export { T };
