import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { boothTones, shopTones, type VenueMap } from '@/lib/venue';
import { buildCat } from './venue-cat';
import { buildGate, pack } from './venue-gate';

const rad = THREE.MathUtils.degToRad;
const INK = 0x0f1012, SUN = 0xffc21f, CYAN = 0x6be3e6, BLUE = 0x1f5fbf;
const ease = (t: number) => 1 - (1 - t) ** 4;

export type SceneApi = {
  hover: (id: string | null) => void;
  pick: (id: string | null) => void;
  view: (mode: '3d' | 'plan') => void;
  turn: (deg: number) => void;
  zoom: (k: number) => void;
  tour: (p: number) => void;
  free: () => void;
  walk: (on: boolean) => void;
  steer: (x: number, y: number) => void;
  mark: (ids: string[]) => void;
  /** Selesai saat gambar pertama siap; denah datar tetap tampil sampai saat itu. */
  ready: Promise<void>;
  dispose: () => void;
};


type Events = { onHover: (id: string | null, x: number, y: number) => void; onPick: (id: string | null) => void; onNear: (id: string | null) => void; onLost: (lost: boolean) => void };

function textTexture(text: string, o: { w: number; h: number; size: number; bg?: string; fg: string; radius?: number }) {
  const c = document.createElement('canvas');
  c.width = o.w;
  c.height = o.h;
  const g = c.getContext('2d')!;
  if (o.bg) {
    g.fillStyle = o.bg;
    g.beginPath();
    g.roundRect(0, 0, o.w, o.h, o.radius ?? 0);
    g.fill();
  }
  g.fillStyle = o.fg;
  g.font = `800 ${o.size}px ${getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'sans-serif'}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, o.w / 2, o.h / 2 + o.size * 0.05);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function mountVenue(el: HTMLElement, map: VenueMap, capacity: number, { onHover, onPick, onNear, onLost }: Events): SceneApi {
  const { s: S, center, floor, booths, crew, entrances, escalator, fountain, gate, lift, path, pillars, ramps, shops } = map;
  const at = (x: number, y: number, h = 0) => new THREE.Vector3((x - center.x) / S, h, (y - center.y) / S);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const small = matchMedia('(pointer: coarse)').matches; // HP dan tablet: gambar sedikit lebih ringan
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 2));
  // Pengecekan shader menahan halaman; hanya perlu saat pengembangan.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Bayangan hanya dihitung ulang saat bendanya berubah. Gerakan kamera tidak perlu.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  el.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.2, 200);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !calm;
  controls.enablePan = false;
  controls.maxPolarAngle = rad(80);
  // Geser naik turun di HP tetap menggulung halaman, geser menyamping memutar denah.
  renderer.domElement.style.touchAction = 'pan-y';

  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfd6d8, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(-9, 18, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sun.shadow.radius = 4;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 50 });
  scene.add(sun);

  const mat = (color: THREE.ColorRepresentation, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], p: THREE.Vector3, parent: THREE.Object3D = scene) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.copy(p);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const flat = (text: string, w: number, h: number, p: THREE.Vector3, deg: number, fg = '#0f1012') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textTexture(text, { w: 512, h: Math.round((512 * h) / w), size: Math.min(Math.round((512 * h) / w) * 0.62, 780 / text.length), fg }), transparent: true }));
    m.rotation.set(-Math.PI / 2, 0, -rad(deg));
    m.position.copy(p);
    scene.add(m);
  };

  // Lantai mall dan panggung bundar
  const ground = add(new THREE.CylinderGeometry(24, 24, 0.2, 96), mat(0xb4c6d6), new THREE.Vector3(2, -0.32, -1));
  ground.castShadow = false;
  const rim = floor.map(([x, y]) => at(x, y));
  const slab = new THREE.ExtrudeGeometry(new THREE.Shape(rim.map((p) => new THREE.Vector2(p.x * 1.035, -p.z * 1.035))), { depth: 0.22, bevelEnabled: false });
  slab.rotateX(-Math.PI / 2);
  add(slab, mat(0xf1efe8), new THREE.Vector3(0, -0.22, 0));
  const loop = (h: number, r: number) => {
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim.map((p) => p.clone().setY(h)), true, 'centripetal'), 240, r, 8, true), mat(h ? BLUE : INK));
    scene.add(m);
  };
  loop(0, 0.035);
  loop(4.45, 0.055);

  const pillarGeo = new THREE.CylinderGeometry(0.34, 0.34, 4.4, 32);
  const pillarMat = mat(0xffffff);
  for (const [x, y] of pillars) {
    add(pillarGeo, pillarMat, at(x, y, 2.2));
    add(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 32), mat(BLUE), at(x, y, 0.08));
    add(new THREE.CylinderGeometry(0.36, 0.36, 0.5, 32), mat(CYAN), at(x, y, 3.7));
  }

  // Toko di sekeliling atrium jadi patokan arah
  const edge = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.35 });
  for (const [i, s] of shops.entries()) {
    const [roof, wall] = shopTones[i % shopTones.length];
    const shape = new THREE.Shape(s.shape.map(([x, y]) => new THREE.Vector2((x - center.x) / S, -(y - center.y) / S)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.1, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    add(geo, [mat(roof), mat(wall)], new THREE.Vector3(0, -0.2, 0));
    const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), edge);
    lines.position.y = -0.2;
    scene.add(lines);
    flat(s.name, 5, 1.05, at(...s.at, 0.93), s.r);
  }

  if (fountain) {
    const f = at(fountain.x, fountain.y);
    add(new THREE.CylinderGeometry(2.75, 2.9, 0.18, 64), mat(0xc9cbc4), f.clone().setY(-0.1));
    add(new THREE.CylinderGeometry(1.95, 1.95, 0.55, 64), mat(0xffffff), f.clone().setY(0.2));
    add(new THREE.CylinderGeometry(1.75, 1.75, 0.04, 64), mat(CYAN, { roughness: 0.15 }), f.clone().setY(0.48));
    add(new THREE.ConeGeometry(0.28, 1.5, 24, 1, true), mat(0xdffafa, { transparent: true, opacity: 0.8 }), f.clone().setY(1.2));
  }

  const esc = new THREE.Group();
  if (escalator) {
    esc.position.copy(at(escalator.x, escalator.y, -0.2));
    esc.rotation.y = -rad(escalator.r);
    for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(0.4, 0.28 * (i + 1), 2.6), mat(i % 2 ? 0x39434f : 0x5a6775), new THREE.Vector3(-1.6 + i * 0.4, 0.14 * (i + 1), 0), esc);
  }
  scene.add(esc);

  // Eskalator miring: satu ujung di lantai, satu lagi di lantai atas
  const solid: number[][] = [];
  for (const { low, high, w } of ramps) {
    const p = at(...low), q = at(...high), len = p.distanceTo(q), tall = 3.9, wide = w / S;
    const ramp = new THREE.Group(), tilt = new THREE.Group();
    ramp.position.copy(p).lerp(q, 0.5);
    ramp.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x);
    tilt.position.y = tall / 2;
    tilt.rotation.z = Math.atan2(tall, len);
    ramp.add(tilt);
    const run = Math.hypot(tall, len);
    add(new THREE.BoxGeometry(run, 0.3, wide), mat(0x39434f), new THREE.Vector3(0, -0.12, 0), tilt);
    const tread = new THREE.BoxGeometry(0.07, 0.05, wide - 0.2), treadMat = mat(CYAN);
    for (let i = 0; i < 24; i++) add(tread, treadMat, new THREE.Vector3(-run / 2 + ((i + 0.5) * run) / 24, 0.05, 0), tilt);
    for (const z of [-1, 1]) {
      add(new THREE.BoxGeometry(run, 0.62, 0.05), mat(0x8fe6ee, { transparent: true, opacity: 0.55 }), new THREE.Vector3(0, 0.32, (z * wide) / 2), tilt).castShadow = false;
      add(new THREE.BoxGeometry(run, 0.08, 0.12), mat(INK), new THREE.Vector3(0, 0.66, (z * wide) / 2), tilt);
    }
    pack(tilt);
    scene.add(ramp);
    solid.push([ramp.position.x, ramp.position.z, ramp.rotation.y, len / 2, wide / 2]);
  }
  if (lift) {
    const w = lift.w / S, d = lift.h / S, p = at(lift.x, lift.y);
    add(new THREE.BoxGeometry(w, 4.3, d), mat(0x6f93c4), p.clone().setY(2.15));
    for (const h of [0.06, 1.45, 2.9, 4.3]) add(new THREE.BoxGeometry(w + 0.06, 0.09, d + 0.06), mat(BLUE), p.clone().setY(h));
    flat('LIFT', 2.6, 1.1, p.clone().setY(4.37), 0, '#ffffff');
    solid.push([p.x, p.z, 0, w / 2, d / 2]);
  }

  const family = getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'sans-serif';
  const arch = buildGate(family, map.vol, capacity, () => wake(4));
  arch.position.copy(at(gate.x, gate.y));
  arch.rotation.y = -rad(gate.r);
  scene.add(arch);

  if (crew) {
    const desk = add(new THREE.BoxGeometry(2, 0.75, 0.8), mat(0xffffff), at(crew.x, crew.y, 0.37));
    desk.rotation.y = -rad(crew.r);
    flat('CREW', 1.7, 0.6, at(crew.x, crew.y, 0.76), crew.r);
    solid.push([desk.position.x, desk.position.z, desk.rotation.y, 1, 0.4]);
  }

  const arrow = new THREE.Shape([[-0.9, 0.22], [0.1, 0.22], [0.1, 0.6], [0.95, 0], [0.1, -0.6], [0.1, -0.22], [-0.9, -0.22]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const e of entrances) {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: 0x0b6f68 }));
    m.rotation.set(-Math.PI / 2, 0, -rad(e.r));
    m.position.copy(at(e.x, e.y, 0.03));
    scene.add(m);
  }

  // Booth: meja bertaplak dengan dua kursi, satu warna per barisan
  const cloth = new THREE.BoxGeometry(1.36, 0.72, 0.74), topGeo = new THREE.BoxGeometry(1.4, 0.07, 0.78);
  const boothTone = boothTones(map);
  const units = new Map<string, { group: THREE.Group; top: THREE.MeshStandardMaterial; base: string; tag: THREE.Sprite; front: THREE.Vector3 }>();
  const targets: THREE.Object3D[] = [];
  for (const b of booths) {
    const group = new THREE.Group();
    group.position.copy(at(b.x, b.y));
    // Dari empat sisi kotak di denah, ambil yang menghadap pengunjung.
    const want = b.face ? new THREE.Vector2(...b.face) : b.row ? new THREE.Vector2(0.3 * b.row, b.row) : new THREE.Vector2(center.x - b.x, center.y - b.y);
    const angle = [0, 90, 180, 270].map((d) => -rad(b.r + d)).sort((p, q) => want.x * Math.sin(q) + want.y * Math.cos(q) - want.x * Math.sin(p) - want.y * Math.cos(p))[0];
    group.rotation.y = angle;
    const [base, drape] = boothTone.get(b.id)!;
    const top = mat(base, { roughness: 0.6 });
    add(cloth, mat(drape), new THREE.Vector3(0, 0.36, 0.24), group);
    add(topGeo, top, new THREE.Vector3(0, 0.755, 0.24), group);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.9, 1.5), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.95;
    hit.userData.id = b.id;
    group.add(hit);
    targets.push(hit);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTexture(b.id, { w: 160, h: 88, size: 58, bg: '#0f1012', fg: '#ffffff', radius: 16 }) }));
    tag.scale.set(0.94, 0.52, 1);
    tag.position.set(0, 1.32, 0.1);
    group.add(tag);
    scene.add(group);
    units.set(b.id, { group, top, base, tag, front: new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)) });
  }

  // Semua kursi digambar sekaligus, bukan satu per satu
  const chairMat = mat(0xc9d0d8), one = new THREE.Matrix4();
  for (const [w, h, d, y, z] of [[0.4, 0.42, 0.36, 0.21, -0.4], [0.4, 0.55, 0.07, 0.62, -0.58]]) {
    const chairs = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, d), chairMat, booths.length * 2);
    booths.forEach((b, i) => {
      const { group } = units.get(b.id)!;
      group.updateMatrix();
      [-0.34, 0.34].forEach((x, k) => chairs.setMatrixAt(i * 2 + k, one.makeTranslation(x, y, z).premultiply(group.matrix)));
    });
    chairs.castShadow = chairs.receiveShadow = true;
    scene.add(chairs);
  }

  // Pengunjung hanya ilustrasi skala, sengaja sedikit supaya ringan
  const spots = booths.flatMap((b, i) => {
    const u = units.get(b.id)!;
    const side = new THREE.Vector3(u.front.z, 0, -u.front.x);
    return Array.from({ length: [1, 0, 0, 1, 0][i % 5] }, (_, k) => u.group.position.clone().addScaledVector(u.front, 1.12 + ((i * 7 + k * 3) % 4) * 0.09).addScaledVector(side, k * 0.62 - 0.3 + ((i * 3) % 5) * 0.06));
  });
  const bodies = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.17, 0.62, 3, 8), mat(0xffffff), spots.length);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 10, 8), mat(0xffffff), spots.length);
  const shirts = [0x2b2e33, 0xffffff, 0x1b6643, 0xc93a22, 0xe57a22, 0x2456c4, 0x5a6775];
  const skin = [0xe8b990, 0xc98f63, 0xf0cba8];
  const m4 = new THREE.Matrix4();
  spots.forEach((p, i) => {
    bodies.setMatrixAt(i, m4.makeTranslation(p.x, 0.52, p.z));
    heads.setMatrixAt(i, m4.makeTranslation(p.x, 1.16, p.z));
    bodies.setColorAt(i, new THREE.Color(shirts[(i * 5) % shirts.length]));
    heads.setColorAt(i, new THREE.Color(skin[i % 3]));
  });
  bodies.castShadow = heads.castShadow = true;
  scene.add(bodies, heads);

  // Kucing yang dikendalikan pengunjung di mode keliling
  const cat = buildCat();
  cat.group.visible = false;
  scene.add(cat.group);
  const axis = new THREE.Vector3(-Math.sin(arch.rotation.y), 0, -Math.cos(arch.rotation.y)); // arah keluar dari gate
  const me = new THREE.Vector3(), eye = new THREE.Vector3(), look = new THREE.Vector3();
  const held = new Set<string>(), stick = { x: 0, y: 0 };
  let walking = false, tilted = false, yaw = 0, pitch = 0.3, heading = 0, stride = 0, power = 0, near: string | null = null;

  // Yang tidak bisa ditembus: kotak [x, z, putaran, setengah lebar, setengah dalam], lingkaran, dan dinding toko.
  const boxes: number[][] = booths.map((b) => {
    const { group } = units.get(b.id)!;
    return [group.position.x, group.position.z, group.rotation.y, 0.72, 0.66];
  });
  const side = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), arch.rotation.y);
  for (const s of [-1, 1]) boxes.push([arch.position.x + side.x * s * 1.78, arch.position.z + side.z * s * 1.78, arch.rotation.y, 0.46, 0.5]);
  boxes.push(...solid);
  if (escalator) boxes.push([esc.position.x, esc.position.z, esc.rotation.y, 1.85, 1.35]);
  const rounds: number[][] = [...pillars.map(([x, y]) => [at(x, y).x, at(x, y).z, 0.46])];
  if (fountain) rounds.push([at(fountain.x, fountain.y).x, at(fountain.x, fountain.y).z, 2]);
  const onFloor = () => rim.reduce((io, a, i) => {
    const b = rim[(i + 1) % rim.length];
    return a.z > me.z !== b.z > me.z && me.x < ((b.x - a.x) * (me.z - a.z)) / (b.z - a.z) + a.x ? !io : io;
  }, false);
  const walls = shops.map((s) => s.shape.map(([x, y]) => at(x, y)));
  const BODY = 0.3;
  const block = () => {
    for (const [x, z, r, hw, hd] of boxes) {
      const cos = Math.cos(r), sin = Math.sin(r), dx = me.x - x, dz = me.z - z;
      const lx = dx * cos - dz * sin, lz = dx * sin + dz * cos;
      const ox = hw + BODY - Math.abs(lx), oz = hd + BODY - Math.abs(lz);
      if (ox <= 0 || oz <= 0) continue;
      const px = ox < oz ? Math.sign(lx || 1) * ox : 0, pz = ox < oz ? 0 : Math.sign(lz || 1) * oz;
      me.x += px * cos + pz * sin;
      me.z += -px * sin + pz * cos;
    }
    for (const [x, z, r] of rounds) {
      const d = Math.hypot(me.x - x, me.z - z) || 0.001, k = r + BODY;
      if (d < k) {
        me.x = x + ((me.x - x) / d) * k;
        me.z = z + ((me.z - z) / d) * k;
      }
    }
    for (const w of walls) {
      let inside = false, best = Infinity, bx = 0, bz = 0;
      w.forEach((a, i) => {
        const b = w[(i + 1) % w.length], ex = b.x - a.x, ez = b.z - a.z;
        if (a.z > me.z !== b.z > me.z && me.x < (ex * (me.z - a.z)) / ez + a.x) inside = !inside;
        const t = THREE.MathUtils.clamp(((me.x - a.x) * ex + (me.z - a.z) * ez) / (ex * ex + ez * ez), 0, 1);
        const qx = a.x + ex * t, qz = a.z + ez * t, d = Math.hypot(me.x - qx, me.z - qz);
        if (d < best) [best, bx, bz] = [d, qx, qz];
      });
      if (!inside && best >= BODY) continue;
      const k = (inside ? -1 : 1) / (best || 0.001);
      me.x = bx + (me.x - bx) * k * BODY;
      me.z = bz + (me.z - bz) * k * BODY;
    }
    const far = Math.hypot(me.x - 2, me.z + 1);
    if (far > 21) {
      me.x = 2 + ((me.x - 2) / far) * 21;
      me.z = -1 + ((me.z + 1) / far) * 21;
    }
  };
  // Pengunjung bergeser sedikit supaya kucingnya bisa lewat.
  const part = (on: boolean) => {
    spots.forEach((p, i) => {
      const dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz) || 0.001;
      const push = on ? Math.max(0, 0.62 - d) / d : 0;
      // Yang berdiri di antara kamera dan kucing disembunyikan supaya kucingnya tetap kelihatan.
      const vx = eye.x - me.x, vz = eye.z - me.z, along = THREE.MathUtils.clamp((dx * vx + dz * vz) / (vx * vx + vz * vz || 1), 0, 1.2);
      const hide = on && along > 0.02 && Math.hypot(dx - vx * along, dz - vz * along) < 0.62 ? -9 : 0;
      bodies.setMatrixAt(i, m4.makeTranslation(p.x + dx * push, hide + 0.52, p.z + dz * push));
      heads.setMatrixAt(i, m4.makeTranslation(p.x + dx * push, hide + 1.16, p.z + dz * push));
    });
    bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;
  };
  const turnTo = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
  const stroll = (dt: number) => {
    const key = (...k: string[]) => (k.some((x) => held.has(x)) ? 1 : 0);
    let x = stick.x + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft');
    let y = stick.y + key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown');
    const n = Math.hypot(x, y), moving = n > 0.08;
    if (n > 1) [x, y] = [x / n, y / n];
    if (moving) {
      const dx = x * Math.cos(yaw) - y * Math.sin(yaw), dz = -x * Math.sin(yaw) - y * Math.cos(yaw);
      heading += turnTo(heading, Math.atan2(dx, dz)) * (1 - Math.exp(-12 * dt));
      // Dua langkah kecil per gambar supaya tidak menembus meja saat perangkat lambat.
      for (let i = 0; i < 2; i++) {
        me.x += dx * 1.9 * dt;
        me.z += dz * 1.9 * dt;
        block();
      }
      yaw -= x * dt * 1.3;
      stride += dt * Math.min(1, n);
      if (!tilted) pitch += (0.42 - pitch) * (1 - Math.exp(-0.55 * dt));
    }
    power += ((moving && !calm ? 1 : 0) - power) * (1 - Math.exp(-10 * dt));
    me.y += ((onFloor() ? 0 : -0.22) - me.y) * (1 - Math.exp(-14 * dt));
    cat.group.position.copy(me);
    cat.group.rotation.y = heading;
    cat.pose(stride, power);
    part(true);

    const back = 4.3 * Math.cos(pitch);
    const toEye = new THREE.Vector3(me.x + Math.sin(yaw) * back, me.y + 0.9 + 4.3 * Math.sin(pitch), me.z + Math.cos(yaw) * back);
    const toLook = new THREE.Vector3(me.x, me.y + 1.05, me.z);
    const k = 1 - Math.exp(-7 * dt);
    eye.lerp(toEye, k);
    look.lerp(toLook, k);
    camera.position.copy(eye);
    camera.lookAt(look);
    for (const u of units.values()) u.tag.visible = Math.hypot(u.group.position.x - eye.x, u.group.position.z - eye.z) > 3;

    let found: string | null = null, best = 1.35;
    for (const b of booths) {
      const u = units.get(b.id)!, d = Math.hypot(u.group.position.x + u.front.x - me.x, u.group.position.z + u.front.z - me.z);
      if (d < best) [best, found] = [d, b.id];
    }
    if (found !== near) {
      near = hovered = found;
      onNear(found);
      paint();
    }
    return moving || power > 0.01 || eye.distanceTo(toEye) > 0.004;
  };
  const visit = (id: string) => {
    const u = units.get(id)!;
    me.copy(u.group.position).addScaledVector(u.front, 1.25);
    block();
    yaw = Math.atan2(u.front.x, u.front.z);
    heading = yaw + Math.PI;
    wake();
  };

  // Kamera
  const target = new THREE.Vector3();
  let base = 40;
  const goal = (mode: '3d' | 'plan') => (mode === 'plan' ? { r: base * 1.04, phi: 0.001, theta: 0 } : { r: base, phi: rad(50), theta: rad(28) });
  let mode: '3d' | 'plan' = calm ? '3d' : 'plan';
  let hovered: string | null = null, picked: string | null = null;
  let raf = 0, frames = 0, compiled = false;
  let tween: { t0: number; ms: number; from: THREE.Spherical; to: { r: number; phi: number; theta: number }; a: THREE.Vector3; b: THREE.Vector3 } | null = null;
  let born = calm ? -1e6 : Infinity;

  let touring = false, started = false, want = 0, cur = 0, blend = 1, last = 0, slow = 0, lite = false, wasGrowing = false;
  let marked = new Set<string>();
  const snap = { s: new THREE.Spherical(), t: new THREE.Vector3() };

  const place = (s: THREE.Spherical) => {
    camera.position.setFromSpherical(s).add(controls.target);
    camera.lookAt(controls.target);
  };
  const paint = () => {
    const same = (id: string | null) => booths.find((b) => b.id === id)?.tenant || null;
    const hot = same(hovered), on = same(picked);
    for (const b of booths) {
      const u = units.get(b.id)!;
      const lit = marked.has(b.id) || b.id === hovered || b.id === picked || b.tenant === on || b.tenant === hot;
      u.top.color.set(lit ? SUN : u.base);
      const k = walking ? 0.52 : 1;
      u.tag.scale.set((lit ? 1.3 : 0.94) * k, (lit ? 0.72 : 0.52) * k, 1);
      u.tag.position.y = walking ? (lit ? 1.3 : 1.05) : lit ? 1.5 : 1.32;
      u.tag.renderOrder = lit ? 2 : 0;
      u.tag.material.depthTest = !lit;
    }
    wake(4);
  };
  const pose = () => {
    let i = 0;
    while (i < path.length - 2 && cur >= path[i + 1][0]) i++;
    const a = path[i], b = path[i + 1];
    const raw = THREE.MathUtils.clamp((cur - a[0]) / (b[0] - a[0]), 0, 1);
    const t = raw * raw * (3 - 2 * raw);
    const mix = (k: number) => THREE.MathUtils.lerp(a[k], b[k], t);
    let r = mix(1) * base, phi = rad(mix(2)), theta = rad(mix(3));
    const point = new THREE.Vector3(mix(4), mix(5), mix(6));
    if (blend < 1) {
      // Kembali dari mode bebas: melebur dari posisi kamera terakhir supaya tidak meloncat.
      const k = ease(blend);
      let from = snap.s.theta;
      while (theta - from > Math.PI) from += 2 * Math.PI;
      while (theta - from < -Math.PI) from -= 2 * Math.PI;
      r = THREE.MathUtils.lerp(snap.s.radius, r, k);
      phi = THREE.MathUtils.lerp(snap.s.phi, phi, k);
      theta = THREE.MathUtils.lerp(from, theta, k);
      point.lerpVectors(snap.t, point.clone(), k);
    }
    controls.target.copy(point);
    place(new THREE.Spherical(r, phi, theta));
  };
  const tick = (now: number) => {
    raf = 0;
    const gap = last ? (now - last) / 1000 : 0.016;
    const dt = Math.min(0.05, gap);
    last = now;
    const age = now - born;
    let growing = false;
    booths.forEach((b, i) => {
      const t = THREE.MathUtils.clamp((age - 500 - i * 22) / 650, 0, 1);
      if (t < 1) growing = true;
      units.get(b.id)!.group.scale.setScalar(Math.max(0.001, ease(t)));
    });
    const crowd = THREE.MathUtils.clamp((age - 1500) / 600, 0, 1);
    if (crowd < 1) growing = true;
    bodies.visible = heads.visible = crowd > 0;
    bodies.scale.y = heads.scale.y = Math.max(0.001, ease(crowd));
    if (growing || wasGrowing) renderer.shadowMap.needsUpdate = true;
    wasGrowing = growing;
    let chasing = false;
    const fov = walking ? (camera.aspect < 1 ? 60 : 48) : 30;
    if (Math.abs(camera.fov - fov) > 0.02) {
      camera.fov += (fov - camera.fov) * (1 - Math.exp(-6 * dt));
      camera.updateProjectionMatrix();
      chasing = true;
    } else if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    if (walking) {
      if (stroll(dt)) {
        chasing = true;
        renderer.shadowMap.needsUpdate = true;
      }
    } else if (touring) {
      cur += (want - cur) * (1 - Math.exp(-7 * dt));
      if (Math.abs(want - cur) < 0.0004) cur = want;
      else chasing = true;
      if (blend < 1) {
        blend = Math.min(1, blend + dt * 2.5);
        chasing = true;
      }
      pose();
      // Di layar tegak kamera mundur jauh dan eskalator menutupi gate.
      esc.visible = !(camera.aspect < 1 && cur > 0.18 && cur < 0.46);
      // Perangkat yang kewalahan diturunkan kualitasnya sekali saja.
      if (!lite && chasing) {
        slow = gap > 0.04 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 24) {
          lite = true;
          renderer.setPixelRatio(1);
          renderer.shadowMap.enabled = false;
          scene.traverse((o) => [(o as THREE.Mesh).material].flat().forEach((m) => m && (m.needsUpdate = true)));
          renderer.setSize(el.clientWidth, el.clientHeight);
        }
      }
    } else if (tween) {
      const t = Math.min(1, (now - tween.t0) / tween.ms), k = ease(t);
      controls.target.lerpVectors(tween.a, tween.b, k);
      place(new THREE.Spherical(THREE.MathUtils.lerp(tween.from.radius, tween.to.r, k), Math.max(0.001, THREE.MathUtils.lerp(tween.from.phi, tween.to.phi, k)), THREE.MathUtils.lerp(tween.from.theta, tween.to.theta, k)));
      if (t === 1) {
        tween = null;
        controls.enabled = true;
      }
    } else controls.update();
    renderer.render(scene, camera);
    if (frames > 0) frames--;
    if (tween || chasing || growing || frames > 0) raf = requestAnimationFrame(tick);
    else last = 0;
  };
  // Hanya menggambar saat ada yang berubah, supaya baterai HP tidak terkuras.
  function wake(n = 40) {
    frames = Math.max(frames, n);
    if (compiled && !raf) raf = requestAnimationFrame(tick);
  }
  const fly = (to: { r: number; phi: number; theta: number }, point = target, ms = 1100) => {
    const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    let theta = to.theta;
    while (theta - from.theta > Math.PI) theta -= 2 * Math.PI;
    while (theta - from.theta < -Math.PI) theta += 2 * Math.PI;
    controls.enabled = false;
    tween = { t0: performance.now(), ms: calm ? 1 : ms, from, to: { ...to, theta }, a: controls.target.clone(), b: point.clone() };
    wake();
  };

  const size = () => {
    const { clientWidth: cw, clientHeight: ch } = el;
    if (!cw || !ch) return;
    renderer.setSize(cw, ch);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    const need = map.fit / Math.tan(rad(15));
    const next = Math.max(need * 0.86, need / camera.aspect);
    const k = next / base;
    base = next;
    controls.minDistance = base * 0.3;
    controls.maxDistance = base * 1.5;
    if (tween) tween.to.r *= k;
    if (!walking) place(new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)));
    wake(4);
  };
  camera.position.setFromSpherical(new THREE.Spherical(base, goal(mode).phi, goal(mode).theta));
  size();
  const first = goal(mode);
  place(new THREE.Spherical(first.r, first.phi, first.theta));
  const ro = new ResizeObserver(size);
  ro.observe(el);

  const io = new IntersectionObserver((seen) => {
    const e = seen[seen.length - 1]; // yang terbaru; saat scroll cepat beberapa laporan datang sekaligus
    if (!e.isIntersecting || calm) return;
    io.disconnect();
    born = performance.now();
    mode = '3d';
    if (touring) wake();
    else fly(goal('3d'), target, 2200);
  }, { threshold: 0.35 });
  io.observe(el);

  const ray = new THREE.Raycaster();
  const find = (e: PointerEvent) => {
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    return (ray.intersectObjects(targets)[0]?.object.userData.id as string | undefined) ?? null;
  };
  let press = { x: 0, y: 0, on: false };
  const dom = renderer.domElement;
  const move = (e: PointerEvent) => {
    if (walking && press.on) {
      tilted = true;
      yaw -= e.movementX * 0.006;
      pitch = THREE.MathUtils.clamp(pitch + e.movementY * 0.004, 0.08, 0.95);
      wake(4);
      return;
    }
    if (e.pointerType !== 'mouse' || press.on) return;
    const id = find(e);
    dom.style.cursor = id ? 'pointer' : touring ? 'default' : 'grab';
    const r = dom.getBoundingClientRect();
    onHover(id, e.clientX - r.left, e.clientY - r.top);
    if (id !== hovered) {
      hovered = id;
      paint();
    }
  };
  const down = (e: PointerEvent) => {
    press = { x: e.clientX, y: e.clientY, on: true };
    if (e.pointerType === 'mouse') dom.style.cursor = 'grabbing';
    if (walking) dom.setPointerCapture(e.pointerId);
  };
  const up = (e: PointerEvent) => {
    if (press.on && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 6) onPick(find(e));
    press.on = false;
    dom.style.cursor = 'grab';
  };
  const cancel = () => (press.on = false);
  const leave = () => {
    hovered = walking ? near : null;
    onHover(null, 0, 0);
    paint();
  };
  // Roda mouse tetap menggulung halaman. Zoom lewat tombol, cubitan, atau Ctrl + roda.
  const wheel = (e: WheelEvent) => {
    if (!e.ctrlKey) e.stopImmediatePropagation();
  };
  const onChange = () => wake();
  const onKey = (e: KeyboardEvent) => {
    if (e.type === 'keyup') return void held.delete(e.code);
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest?.('input, textarea, select')) return;
    if (!/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code)) return;
    e.preventDefault();
    held.add(e.code);
    wake(4);
  };
  const drop = () => held.clear();
  const keys = (on: boolean) => {
    held.clear();
    const act = on ? addEventListener : removeEventListener;
    act('keydown', onKey as EventListener);
    act('keyup', onKey as EventListener);
    act('blur', drop);
  };
  el.addEventListener('wheel', wheel, { capture: true });
  controls.addEventListener('change', onChange);
  controls.addEventListener('start', onChange);
  dom.addEventListener('pointermove', move);
  dom.addEventListener('pointerdown', down);
  dom.addEventListener('pointerup', up);
  dom.addEventListener('pointercancel', cancel);
  dom.addEventListener('pointerleave', leave);
  dom.style.cursor = 'grab';
  if (calm) born = -1e6;
  wake(4);

  const now = () => new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  // Shader disiapkan di latar belakang supaya halaman tidak tersendat.
  const ready = Promise.race([renderer.compileAsync(scene, camera), new Promise((done) => setTimeout(done, 4000))]).catch(() => {}).then(() => {
    if (raf === -1) return;
    compiled = true;
    born = Math.max(born, born === Infinity || calm ? born : performance.now());
    wake();
  });

  // Saat memori habis, browser bisa memutus gambar 3D lalu memulihkannya. Setelah pulih harus digambar ulang.
  const cut = () => onLost(true);
  const redraw = () => {
    renderer.shadowMap.needsUpdate = true;
    wake();
    onLost(false);
  };
  dom.addEventListener('webglcontextlost', cut);
  dom.addEventListener('webglcontextrestored', redraw);

  return {
    walk: (on) => {
      if (on === walking) return;
      walking = on;
      cat.group.visible = on;
      stick.x = stick.y = 0;
      keys(on);
      dom.style.touchAction = on ? 'none' : 'pan-y';
      near = hovered = picked = null;
      onNear(null);
      paint();
      if (on) {
        tween = null;
        touring = false;
        controls.enabled = false;
        mode = '3d';
        me.copy(at(gate.x, gate.y)).addScaledVector(axis, 4.2).setY(-0.22);
        yaw = Math.atan2(axis.x, axis.z);
        heading = yaw + Math.PI;
        pitch = 0.1;
        tilted = false;
        eye.copy(camera.position);
        look.copy(controls.target);
        wake();
        return;
      }
      part(false);
      for (const u of units.values()) u.tag.visible = true;
      renderer.shadowMap.needsUpdate = true;
      controls.target.copy(me);
      fly(goal('3d'), target);
    },
    steer: (x, y) => {
      stick.x = x;
      stick.y = y;
      wake(4);
    },
    tour: (p) => {
      if (!touring) {
        touring = true;
        controls.enabled = false;
        tween = null;
        mode = '3d';
        snap.s.copy(now());
        snap.t.copy(controls.target);
        cur = p;
        blend = started ? 0 : 1;
        started = true;
      }
      want = p;
      wake(2);
    },
    free: () => {
      if (!touring) return;
      esc.visible = true;
      touring = false;
      marked = new Set();
      paint();
      fly(goal('3d'), target, 600);
    },
    mark: (ids) => {
      if (ids.join() === [...marked].join()) return;
      marked = new Set(ids);
      paint();
    },
    hover: (id) => {
      hovered = id;
      paint();
    },
    pick: (id) => {
      if (walking) {
        if (id) visit(id);
        return;
      }
      picked = id;
      paint();
      const u = id && units.get(id);
      if (!u) return;
      const s = now();
      fly({ r: base * 0.52, phi: mode === 'plan' ? 0.001 : Math.min(Math.max(s.phi, rad(40)), rad(58)), theta: mode === 'plan' ? 0 : s.theta }, u.group.position.clone().setY(0.6));
    },
    view: (m) => {
      mode = m;
      fly(goal(m));
    },
    turn: (deg) => {
      const s = now();
      fly({ r: s.radius, phi: s.phi, theta: s.theta + rad(deg) }, controls.target, 600);
    },
    zoom: (k) => {
      const s = now();
      fly({ r: THREE.MathUtils.clamp(s.radius * k, controls.minDistance, controls.maxDistance), phi: s.phi, theta: s.theta }, controls.target, 450);
    },
    ready,
    dispose: () => {
      cancelAnimationFrame(raf);
      raf = -1;
      keys(false);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('wheel', wheel, { capture: true });
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const x of [m.material].flat()) {
          (x as THREE.MeshBasicMaterial | undefined)?.map?.dispose();
          x?.dispose();
        }
      });
      dom.removeEventListener('webglcontextlost', cut);
      dom.removeEventListener('webglcontextrestored', redraw);
      renderer.dispose();
      renderer.forceContextLoss(); // langsung kembalikan memori kartu grafis saat ganti venue
      dom.remove();
    },
  };
}
