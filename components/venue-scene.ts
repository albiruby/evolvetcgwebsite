import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { booths, center, crew, entrances, escalator, fountain, gate, pillars, shops } from '@/lib/venue';

const S = 28;
const at = (x: number, y: number, h = 0) => new THREE.Vector3((x - center.x) / S, h, (y - center.y) / S);
const rad = THREE.MathUtils.degToRad;
const R = center.r / S;
const INK = 0x0f1012, SUN = 0xffc21f, CYAN = 0x6be3e6;
const ease = (t: number) => 1 - (1 - t) ** 4;

export type SceneApi = {
  hover: (id: string | null) => void;
  pick: (id: string | null) => void;
  view: (mode: '3d' | 'plan') => void;
  turn: (deg: number) => void;
  zoom: (k: number) => void;
  tour: (p: number) => void;
  free: () => void;
  mark: (ids: string[]) => void;
  dispose: () => void;
};

// Jalur kamera tur: [posisi scroll 0..1, jarak (x jarak penuh), kemiringan, arah, titik pandang x, y, z]
const PATH: number[][] = [
  [0, 1.12, 26, -12, 0, 0, 0],
  [0.12, 1.08, 28, -6, 0, 0, 0],
  [0.3, 0.46, 68, 108, 6.4, 1, -2],
  [0.42, 0.38, 70, 104, 5.6, 1, -1.8],
  [0.54, 0.4, 54, 14, -2.8, 0.6, -7.8],
  [0.72, 0.4, 54, -18, 4.4, 0.6, -7.2],
  [0.86, 1, 50, 28, 0, 0, 0],
  [1, 1, 50, 28, 0, 0, 0],
];

type Events = { onHover: (id: string | null, x: number, y: number) => void; onPick: (id: string | null) => void };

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

export function mountVenue(el: HTMLElement, { onHover, onPick }: Events): SceneApi {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Bayangan hanya dihitung ulang saat bendanya berubah. Gerakan kamera tidak perlu.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  el.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 200);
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
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 4;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 50 });
  scene.add(sun);

  const mat = (color: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], p: THREE.Vector3, parent: THREE.Object3D = scene) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.copy(p);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const flat = (text: string, w: number, h: number, p: THREE.Vector3, deg: number, fg = '#0f1012') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textTexture(text, { w: 512, h: Math.round((512 * h) / w), size: Math.round((512 * h) / w) * 0.62, fg }), transparent: true }));
    m.rotation.set(-Math.PI / 2, 0, -rad(deg));
    m.position.copy(p);
    scene.add(m);
  };

  // Lantai mall dan panggung bundar
  const ground = add(new THREE.CylinderGeometry(24, 24, 0.2, 96), mat(0xe4e4dc), new THREE.Vector3(2, -0.32, -1));
  ground.castShadow = false;
  add(new THREE.CylinderGeometry(R + 0.35, R + 0.6, 0.22, 96), mat(0xfbfbf8), new THREE.Vector3(0, -0.11, 0));
  const line = new THREE.Mesh(new THREE.RingGeometry(R - 0.02, R + 0.06, 128), new THREE.MeshBasicMaterial({ color: INK }));
  line.rotation.x = -Math.PI / 2;
  line.position.y = 0.012;
  scene.add(line);

  const pillarGeo = new THREE.CylinderGeometry(0.34, 0.34, 4.4, 32);
  const pillarMat = mat(0xffffff);
  for (const [x, y] of pillars) {
    add(pillarGeo, pillarMat, at(x, y, 2.2));
    add(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 32), mat(INK), at(x, y, 0.08));
  }
  const balcony = new THREE.Mesh(new THREE.TorusGeometry(R, 0.055, 10, 160), mat(INK));
  balcony.rotation.x = Math.PI / 2;
  balcony.position.y = 4.45;
  scene.add(balcony);

  // Toko di sekeliling atrium jadi patokan arah
  const wallMat = mat(0xd3d4cc), edge = new THREE.LineBasicMaterial({ color: 0x8d9088 });
  for (const s of shops) {
    const shape = new THREE.Shape(s.shape.map(([x, y]) => new THREE.Vector2((x - center.x) / S, -(y - center.y) / S)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.1, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    add(geo, [mat(0xf4f4f0), wallMat], new THREE.Vector3(0, -0.2, 0));
    const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), edge);
    lines.position.y = -0.2;
    scene.add(lines);
    flat(s.name, 5, 1.05, at(...s.at, 0.93), s.r);
  }

  const f = at(fountain.x, fountain.y);
  add(new THREE.CylinderGeometry(2.75, 2.9, 0.18, 64), mat(0xc9cbc4), f.clone().setY(-0.1));
  add(new THREE.CylinderGeometry(1.95, 1.95, 0.55, 64), mat(0xffffff), f.clone().setY(0.2));
  add(new THREE.CylinderGeometry(1.75, 1.75, 0.04, 64), mat(CYAN, { roughness: 0.15 }), f.clone().setY(0.48));
  add(new THREE.ConeGeometry(0.28, 1.5, 24, 1, true), mat(0xdffafa, { transparent: true, opacity: 0.8 }), f.clone().setY(1.2));

  const esc = new THREE.Group();
  esc.position.copy(at(escalator.x, escalator.y, -0.2));
  esc.rotation.y = -rad(escalator.r);
  for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(0.4, 0.28 * (i + 1), 2.6), mat(i % 2 ? 0x54595e : 0x6c7278), new THREE.Vector3(-1.6 + i * 0.4, 0.14 * (i + 1), 0), esc);
  scene.add(esc);

  const g = new THREE.Group();
  g.position.copy(at(gate.x, gate.y));
  g.rotation.y = -rad(gate.r);
  const w = gate.w / S;
  const red = mat(0xc42d1c);
  for (const side of [-1, 1]) add(new THREE.BoxGeometry(0.62, 3, 0.7), red, new THREE.Vector3((side * (w - 0.62)) / 2, 1.5, 0), g);
  const sign = textTexture('EVOLVE COLLECTIVERSE', { w: 1024, h: 230, size: 78, bg: '#c42d1c', fg: '#ffffff' });
  const signMat = new THREE.MeshStandardMaterial({ map: sign, roughness: 0.8 });
  add(new THREE.BoxGeometry(w + 0.2, 0.9, 0.78), [red, red, red, red, signMat, signMat], new THREE.Vector3(0, 3.1, 0), g);
  scene.add(g);

  const c = add(new THREE.BoxGeometry(2, 0.75, 0.8), mat(0xffffff), at(crew.x, crew.y, 0.37));
  c.rotation.y = -rad(crew.r);
  flat('CREW', 1.7, 0.6, at(crew.x, crew.y, 0.76), crew.r);

  const arrow = new THREE.Shape([[-0.9, 0.22], [0.1, 0.22], [0.1, 0.6], [0.95, 0], [0.1, -0.6], [0.1, -0.22], [-0.9, -0.22]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const e of entrances) {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: 0x0b6f68 }));
    m.rotation.set(-Math.PI / 2, 0, -rad(e.r));
    m.position.copy(at(e.x, e.y, 0.03));
    scene.add(m);
  }

  // Booth: meja bertaplak hitam dengan dua kursi, sesuai desain booth di proposal
  const cloth = new THREE.BoxGeometry(1.36, 0.72, 0.74), topGeo = new THREE.BoxGeometry(1.4, 0.07, 0.78);
  const seat = new THREE.BoxGeometry(0.4, 0.42, 0.36), back = new THREE.BoxGeometry(0.4, 0.55, 0.07);
  const clothMat = mat(0x1d1f23), chairMat = mat(0x9aa0a4);
  const units = new Map<string, { group: THREE.Group; top: THREE.MeshStandardMaterial; base: number; tag: THREE.Sprite; front: THREE.Vector3 }>();
  const targets: THREE.Object3D[] = [];
  for (const b of booths) {
    const group = new THREE.Group();
    group.position.copy(at(b.x, b.y));
    // Dari empat sisi kotak di denah, ambil yang menghadap pengunjung.
    const want = b.row ? new THREE.Vector2(0.3 * b.row, b.row) : new THREE.Vector2(center.x - b.x, center.y - b.y);
    const angle = [0, 90, 180, 270].map((d) => -rad(b.r + d)).sort((p, q) => want.x * Math.sin(q) + want.y * Math.cos(q) - want.x * Math.sin(p) - want.y * Math.cos(p))[0];
    group.rotation.y = angle;
    const base = b.id[0] === 'M' ? CYAN : 0xffffff;
    const top = mat(base, { roughness: 0.6 });
    add(cloth, clothMat, new THREE.Vector3(0, 0.36, 0.24), group);
    add(topGeo, top, new THREE.Vector3(0, 0.755, 0.24), group);
    for (const x of [-0.34, 0.34]) {
      add(seat, chairMat, new THREE.Vector3(x, 0.21, -0.4), group);
      add(back, chairMat, new THREE.Vector3(x, 0.62, -0.58), group);
    }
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

  // Pengunjung hanya ilustrasi skala
  const spots = booths.flatMap((b, i) => {
    const u = units.get(b.id)!;
    const side = new THREE.Vector3(u.front.z, 0, -u.front.x);
    return Array.from({ length: [1, 2, 0, 2, 1][i % 5] }, (_, k) => u.group.position.clone().addScaledVector(u.front, 1.12 + ((i * 7 + k * 3) % 4) * 0.09).addScaledVector(side, k * 0.62 - 0.3 + ((i * 3) % 5) * 0.06));
  });
  const bodies = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.17, 0.62, 4, 12), mat(0xffffff), spots.length);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 16, 12), mat(0xffffff), spots.length);
  const shirts = [0x2b2e33, 0xf4f4f0, 0x0b6f68, 0xc42d1c, 0x7d8489, 0x1f3f7a, 0xd8c9a8];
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

  // Kamera
  const target = new THREE.Vector3();
  let base = 40;
  const goal = (mode: '3d' | 'plan') => (mode === 'plan' ? { r: base * 1.04, phi: 0.001, theta: 0 } : { r: base, phi: rad(50), theta: rad(28) });
  let mode: '3d' | 'plan' = calm ? '3d' : 'plan';
  let hovered: string | null = null, picked: string | null = null;
  let raf = 0, frames = 0;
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
    const same = (id: string | null) => booths.find((b) => b.id === id)?.tenant;
    const hot = same(hovered), on = same(picked);
    for (const b of booths) {
      const u = units.get(b.id)!;
      const lit = marked.has(b.id) || b.id === hovered || b.id === picked || b.tenant === on || b.tenant === hot;
      u.top.color.set(lit ? SUN : u.base);
      u.tag.scale.set(lit ? 1.3 : 0.94, lit ? 0.72 : 0.52, 1);
      u.tag.position.y = lit ? 1.5 : 1.32;
      u.tag.renderOrder = lit ? 2 : 0;
      u.tag.material.depthTest = !lit;
    }
    wake(4);
  };
  const pose = () => {
    let i = 0;
    while (i < PATH.length - 2 && cur >= PATH[i + 1][0]) i++;
    const a = PATH[i], b = PATH[i + 1];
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
    if (touring) {
      cur += (want - cur) * (1 - Math.exp(-7 * dt));
      if (Math.abs(want - cur) < 0.0004) cur = want;
      else chasing = true;
      if (blend < 1) {
        blend = Math.min(1, blend + dt * 2.5);
        chasing = true;
      }
      pose();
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
    if (!raf) raf = requestAnimationFrame(tick);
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
    const need = 12.6 / Math.tan(rad(15));
    const next = Math.max(need * 0.86, need / camera.aspect);
    const k = next / base;
    base = next;
    controls.minDistance = base * 0.3;
    controls.maxDistance = base * 1.5;
    if (tween) tween.to.r *= k;
    place(new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)));
    wake(4);
  };
  camera.position.setFromSpherical(new THREE.Spherical(base, goal(mode).phi, goal(mode).theta));
  size();
  const first = goal(mode);
  place(new THREE.Spherical(first.r, first.phi, first.theta));
  const ro = new ResizeObserver(size);
  ro.observe(el);

  const io = new IntersectionObserver(([e]) => {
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
  };
  const up = (e: PointerEvent) => {
    if (press.on && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 6) onPick(find(e));
    press.on = false;
    dom.style.cursor = 'grab';
  };
  const cancel = () => (press.on = false);
  const leave = () => {
    hovered = null;
    onHover(null, 0, 0);
    paint();
  };
  // Roda mouse tetap menggulung halaman. Zoom lewat tombol, cubitan, atau Ctrl + roda.
  const wheel = (e: WheelEvent) => {
    if (!e.ctrlKey) e.stopImmediatePropagation();
  };
  const onChange = () => wake();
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
  return {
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
    dispose: () => {
      cancelAnimationFrame(raf);
      raf = -1;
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
      renderer.dispose();
      dom.remove();
    },
  };
}
