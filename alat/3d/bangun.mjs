// Butuh "type": "module": jalankan dengan Node 22 ke atas (mendeteksi ES module otomatis).
// Membuat img/3d/desa.bin.gz dan js/desa3d.js. Lihat alat/3d/BACA.md.
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { desa, rinci, T } from "./model.js";

const akar = new URL("../../", import.meta.url);
rinci.v = 0.34;
const o = desa(); o.updateMatrixWorld(true);
const P = [], N = [], C = [], I = [], v = new T.Vector3(), c = new T.Color(); let maks = 0;
o.traverse(m => {
  if (!m.isMesh) return;
  let g = m.geometry.clone(); for (const a of Object.keys(g.attributes)) if (a !== "position" && a !== "normal") g.deleteAttribute(a);
  g = mergeVertices(g, 1e-3);
  c.copy(m.material.color).convertLinearToSRGB();
  for (let k = 0; k < (m.isInstancedMesh ? m.count : 1); k++) {
    const w = m.matrixWorld.clone(); if (m.isInstancedMesh) { const q = new T.Matrix4(); m.getMatrixAt(k, q); w.multiply(q); }
    const nm = new T.Matrix3().getNormalMatrix(w), awal = P.length / 3, p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(w); P.push(v.x, v.y, v.z); maks = Math.max(maks, Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(m.material.color.r, m.material.color.g, m.material.color.b); }
    for (const i of g.index.array) I.push(awal + i);
  }
});
const nv = P.length / 3, empat = (A, Arr, s) => { const a = new Arr(nv * 4); for (let i = 0; i < nv; i++) { for (let j = 0; j < 3; j++) a[i * 4 + j] = Math.round(A[i * 3 + j] * s); a[i * 4 + 3] = Arr === Uint8Array ? 255 : 0; } return Buffer.from(a.buffer); };
const data = Buffer.concat([Buffer.from(new Uint32Array([nv, I.length]).buffer), Buffer.from(new Float32Array([maks]).buffer), Buffer.from(new Uint32Array(I).buffer), empat(P, Int16Array, 32767 / maks), empat(N, Int8Array, 127), empat(C, Uint8Array, 255)]);
const gz = gzipSync(data, { level: 9 }); writeFileSync(new URL("img/3d/desa.bin.gz", akar), gz);
await build({ entryPoints: [new URL("desa.js", import.meta.url).pathname.replace(/^\/(\w:)/, "$1").replaceAll("%20", " ")], bundle: true, minify: true, format: "esm", target: "es2020", outfile: new URL("js/desa3d.js", akar).pathname.replace(/^\/(\w:)/, "$1").replaceAll("%20", " "), legalComments: "inline" });
console.log({ titik: nv, segitiga: I.length / 3, KB: Math.round(gz.length / 1024) });
