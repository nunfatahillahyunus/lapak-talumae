import { T } from "./model.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Kamera, cahaya, dan bayangan yang sama untuk semua render agar satu gaya.
export function buatPanggung(kanvas, objek, { rasio = 1, elevasi = 0.36, putar = -0.5, bayangan = 2048, isi = 1, bidik = 0, ...opsi } = {}) {
  const r = new T.WebGLRenderer({ canvas: kanvas, alpha: true, antialias: true, ...opsi });
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const s = new T.Scene(), pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.5; pm.dispose();
  const poros = new T.Group(); poros.add(objek); s.add(poros);
  const k = new T.Box3().setFromObject(objek), c = k.getCenter(new T.Vector3()), R = k.getSize(new T.Vector3()).length() / 2;
  objek.position.x -= c.x; objek.position.z -= c.z; poros.rotation.y = putar;
  const m = new T.DirectionalLight("#fff1da", 2.35); m.position.set(-R * 0.9, c.y + R * 2.9, R * 1.25); m.target.position.set(0, c.y, 0); s.add(m, m.target);
  m.castShadow = true; m.shadow.mapSize.setScalar(bayangan); Object.assign(m.shadow.camera, { left: -R * 1.25, right: R * 1.25, top: R * 1.25, bottom: -R * 1.25, near: 0.1, far: R * 6 }); m.shadow.radius = 5; m.shadow.bias = -0.0004; m.shadow.normalBias = 0.025;
  const isiCahaya = new T.DirectionalLight("#cfe8ff", 0.35); isiCahaya.position.set(R * 2, R, R); s.add(isiCahaya);
  const lantai = new T.Mesh(new T.PlaneGeometry(R * 8, R * 8), new T.ShadowMaterial({ opacity: 0.26, color: "#0d3a1d" })); lantai.rotation.x = -Math.PI / 2; lantai.position.y = k.min.y - 0.002; lantai.receiveShadow = true; s.add(lantai);
  const cam = new T.PerspectiveCamera(24, rasio, 0.1, 200);
  const jarak = R / Math.sin(12 * Math.PI / 180) * (1 / isi) / Math.min(1, rasio);
  cam.position.set(0, c.y + Math.sin(elevasi) * jarak, Math.cos(elevasi) * jarak); cam.lookAt(0, c.y + bidik, 0);
  return { r, s, cam, poros, gambar: () => r.render(s, cam) };
}
