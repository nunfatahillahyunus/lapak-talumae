// Adegan desa di beranda. Dibangun oleh bangun.mjs menjadi js/desa3d.js.
// Kunci kelancaran: satu mesh (satu draw call), bayangan dihitung ulang
// hanya saat desa berputar,
// menggambar hanya saat bergerak, dan resolusi turun sendiri bila HP kewalahan.
import { AmbientLight, BufferAttribute, BufferGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshLambertMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer } from "three";

const SUDUT = -0.42, BATAS = 0.85;

async function muatMesh(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("model " + r.status);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const [nv, ni] = new Uint32Array(b, 0, 2), skala = new Float32Array(b, 8, 1)[0];
  let o = 12; const g = new BufferGeometry();
  g.setIndex(new BufferAttribute(new Uint32Array(b, o, ni), 1)); o += ni * 4;
  g.setAttribute("position", new BufferAttribute(new Int16Array(b, o, nv * 4), 4, true)); o += nv * 8;
  g.setAttribute("normal", new BufferAttribute(new Int8Array(b, o, nv * 4), 4, true)); o += nv * 4;
  g.setAttribute("color", new BufferAttribute(new Uint8Array(b, o, nv * 4), 4, true));
  const m = new Mesh(g, new MeshLambertMaterial({ vertexColors: true }));
  m.scale.setScalar(skala); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  return m;
}

export async function mulai(kanvas, { url = "img/3d/desa.bin.gz", diam = false, dpr = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 2), saatSiap = () => {} } = {}) {
  const mesh = await muatMesh(url);
  const r = new WebGLRenderer({ canvas: kanvas, alpha: true, antialias: true, powerPreference: "low-power", preserveDrawingBuffer: diam });
  r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.shadowMap.autoUpdate = false;

  // Matahari diam, hanya desa yang berputar, sehingga arah bayangan selalu benar.
  const s = new Scene(), poros = new Group(), langit = new Group(), sinar = new DirectionalLight("#fff0d6", 2.5);
  sinar.position.set(-6.4, 8.6, 3.4); sinar.castShadow = true; sinar.shadow.mapSize.setScalar(1024);
  Object.assign(sinar.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 1, far: 22 }); sinar.shadow.normalBias = 0.05; sinar.shadow.radius = 2.5;
  const balik = new DirectionalLight("#cfe6ff", 0.55); balik.position.set(6, 3, 3);
  poros.add(mesh); langit.add(sinar, sinar.target, balik); s.add(poros, langit, new HemisphereLight("#f3fbff", "#8fae78", 1.55), new AmbientLight("#ffffff", 0.25));
  const cam = new PerspectiveCamera(24, 1.25, 1, 60); cam.position.set(0, 9.4, 18.6); cam.lookAt(0, 0.62, 0);

  const ukur = () => { const w = kanvas.clientWidth; if (!w) return; r.setPixelRatio(dpr); r.setSize(w, w / 1.25, false); };
  let sudut = SUDUT, target = SUDUT, laju = 0, tarik = null, raf = 0, dulu = 0, terlihat = true, lambat = 0, hitung = 0;
  let sudutBayangan = null;
  const lukis = () => {
    poros.rotation.y = sudut;
    if (sudut !== sudutBayangan) { r.shadowMap.needsUpdate = true; sudutBayangan = sudut; }
    r.render(s, cam);
  };
  ukur(); await r.compileAsync(s, cam); lukis();
  if (diam) return { r, info: r.info };

  const langkah = t => {
    raf = 0; const jeda = t - dulu, dt = Math.min(jeda, 48) / 1000; dulu = t;
    if (tarik === null) {
      laju *= Math.exp(-4 * dt); target += laju * dt;
      const pas = Math.max(SUDUT - BATAS, Math.min(SUDUT + BATAS, target));
      target += (pas - target) * (1 - Math.exp(-9 * dt));
    }
    sudut += (target - sudut) * (1 - Math.exp(-(tarik === null ? 7 : 30) * dt));
    lukis();
    // Rata-rata 20 frame di atas 22 ms berarti kewalahan: turunkan resolusi.
    if (jeda < 200) { lambat += jeda; if (++hitung === 20) { if (lambat / 20 > 22 && dpr > 0.8) { dpr = Math.max(0.75, dpr * 0.75); ukur(); lukis(); } lambat = hitung = 0; } }
    if (tarik !== null || Math.abs(target - sudut) > 0.0005 || Math.abs(laju) > 0.005) gerak();
  };
  const gerak = () => { if (!raf && terlihat && !document.hidden) { raf = requestAnimationFrame(langkah); } };
  const bangun = () => { if (!raf) dulu = performance.now(); gerak(); };

  let x0 = 0, tx = 0;
  kanvas.addEventListener("pointerdown", e => { if (tarik !== null || !e.isPrimary) return; tarik = e.pointerId; kanvas.setPointerCapture(tarik); x0 = e.clientX; tx = e.timeStamp; laju = 0; target = sudut; bangun(); });
  kanvas.addEventListener("pointermove", e => {
    if (e.pointerId !== tarik) return;
    let d = (e.clientX - x0) * 3 / kanvas.clientWidth; const lewat = Math.abs(target - SUDUT) - BATAS;
    if (lewat > 0 && Math.sign(d) === Math.sign(target - SUDUT)) d *= 0.25 / (1 + lewat * 4); // makin berat di ujung
    target += d; laju = laju * 0.6 + 0.4 * d / Math.max(0.004, (e.timeStamp - tx) / 1000); x0 = e.clientX; tx = e.timeStamp;
  });
  const lepas = e => { if (e.pointerId !== tarik) return; tarik = null; if (e.timeStamp - tx > 80) laju = 0; laju = Math.max(-5, Math.min(5, laju)); bangun(); };
  kanvas.addEventListener("pointerup", lepas); kanvas.addEventListener("pointercancel", lepas);
  new IntersectionObserver(([e]) => { terlihat = e.isIntersecting; if (terlihat) bangun(); }).observe(kanvas);
  new ResizeObserver(() => { ukur(); lukis(); }).observe(kanvas);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) bangun(); });
  kanvas.addEventListener("webglcontextlost", e => { e.preventDefault(); terlihat = false; kanvas.parentElement.classList.remove("hidup"); });
  // Setelah menggantikan gambar, desa berayun pelan sebagai tanda bisa diputar.
  saatSiap(); setTimeout(() => { if (tarik === null) { laju = 1.3; bangun(); } }, 450);
  return { info: r.info, resolusi: () => dpr, putar: v => { laju = v; bangun(); }, sibuk: () => raf !== 0 };
}
