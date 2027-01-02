import * as THREE from 'three';

// Bentuk lengkung mengikuti gate asli di Vol. 1 dan 2, warnanya mengikuti poster salju Vol. 4.
const HALF = 2.2, TOP = 4, OPEN = 1.35, HEAD = 2.65, DEPTH = 0.7, PX = 349;
const LEG = 1.82; // tengah panel kaki, di luar jalur lampu
const NAVY = '#12305e';

function outline() {
  const s = new THREE.Shape();
  s.moveTo(-HALF, 0).lineTo(-HALF, 2.95).quadraticCurveTo(-HALF, 3.15, -2.06, 3.3).lineTo(-1.7, 3.66).quadraticCurveTo(-1.6, 3.76, -1.4, 3.78);
  s.quadraticCurveTo(0, TOP + 0.12, 1.4, 3.78).quadraticCurveTo(1.6, 3.76, 1.7, 3.66).lineTo(2.06, 3.3).quadraticCurveTo(HALF, 3.15, HALF, 2.95).lineTo(HALF, 0);
  s.lineTo(OPEN, 0).lineTo(OPEN, HEAD - 0.5).quadraticCurveTo(OPEN, HEAD, OPEN - 0.5, HEAD).lineTo(-OPEN + 0.5, HEAD).quadraticCurveTo(-OPEN, HEAD, -OPEN, HEAD - 0.5).lineTo(-OPEN, 0).closePath();
  return s;
}

type Look = { sky: [string, string, string]; venue: string[] };
const prints: Record<number, Look | undefined> = {
  4: { sky: ['#2f86d6', '#6cc3f2', '#d5f3fb'], venue: ['Summarecon', 'Mall', 'Serpong'] },
  5: { sky: ['#123f9c', '#2f7fe0', '#8fd0fb'], venue: ['Living', 'World', 'Alam Sutera'] },
};
/** Gate untuk edisi tanpa hiasan khusus: nama mall dibagi ke paling banyak tiga baris. */
const plain = (mall: string): Look => {
  const venue = mall.split(' ').reduce<string[]>((lines, word) => {
    const last = lines.at(-1);
    return last && (last.length + word.length < 11 || lines.length === 3) ? [...lines.slice(0, -1), `${last} ${word}`] : [...lines, word];
  }, []);
  return { sky: ['#1f5fbf', '#4f9be6', '#bfe4fa'], venue };
};

function print(family: string, vol: number, { booths, mall }: { booths: number; mall: string }, done: () => void) {
  const c = document.createElement('canvas');
  c.width = HALF * 2 * PX;
  c.height = TOP * PX;
  const g = c.getContext('2d')!;
  const X = (x: number) => (x + HALF) * PX, Y = (y: number) => (TOP - y) * PX;
  const look = prints[vol] ?? plain(mall);
  const sky = g.createLinearGradient(0, 0, 0, c.height);
  sky.addColorStop(0, look.sky[0]);
  sky.addColorStop(0.45, look.sky[1]);
  sky.addColorStop(1, look.sky[2]);
  g.fillStyle = sky;
  g.fillRect(0, 0, c.width, c.height);

  // Kembang api dari denah Vol. 5
  const burst = (x: number, y: number, r: number, a: number) => {
    g.save();
    g.translate(X(x), Y(y));
    g.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      g.rotate(Math.PI / 7);
      g.strokeStyle = i % 2 ? `rgba(255,214,74,${a})` : `rgba(255,255,255,${a})`;
      g.lineWidth = r * PX * 0.09;
      g.beginPath();
      g.moveTo(0, -r * PX * 0.35);
      g.lineTo(0, -r * PX * (i % 2 ? 1 : 0.78));
      g.stroke();
    }
    g.restore();
  };
  const flake = (x: number, y: number, r: number, a: number) => {
    g.save();
    g.translate(X(x), Y(y));
    g.rotate(x * 3);
    g.strokeStyle = `rgba(255,255,255,${a})`;
    g.lineWidth = r * PX * 0.13;
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      const k = r * PX;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -k);
      g.moveTo(-k * 0.28, -k * 0.86);
      g.lineTo(0, -k * 0.56);
      g.lineTo(k * 0.28, -k * 0.86);
      g.stroke();
    }
    g.restore();
  };
  for (const [x, y, r, a] of [[-1.95, 2.75, 0.17, 0.95], [-1.55, 2.5, 0.1, 0.8], [1.95, 2.75, 0.17, 0.95], [1.55, 2.5, 0.1, 0.8], [-1.98, 0.75, 0.13, 0.9], [-1.55, 0.5, 0.19, 0.95], [1.98, 0.75, 0.13, 0.9], [1.55, 0.5, 0.19, 0.95], [-1.72, 3.2, 0.11, 0.9], [1.72, 3.2, 0.11, 0.9]]) if (prints[vol]) (vol === 5 ? burst : flake)(x, y, r, a);

  // Judul melengkung seperti di gate asli
  const arc = (text: string, size: number, y: number, bend: number, fill: string | CanvasGradient, line: number, gap = 0) => {
    g.font = `900 ${size}px ${family}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    const wide = [...text].map((ch) => g.measureText(ch).width + gap);
    const sum = wide.reduce((a, b) => a + b, 0);
    for (const pass of ['line', 'fill']) {
      let at = -sum / 2;
      [...text].forEach((ch, i) => {
        const x = at + wide[i] / 2;
        at += wide[i];
        g.save();
        g.translate(c.width / 2 + x, Y(y) + (bend * x * x) / (sum * sum));
        g.rotate((2 * bend * x) / (sum * sum));
        if (pass === 'line') {
          g.strokeStyle = NAVY;
          g.lineWidth = line;
          g.strokeText(ch, 0, 0);
        } else {
          g.fillStyle = fill;
          g.fillText(ch, 0, 0);
        }
        g.restore();
      });
    }
  };
  const gold = g.createLinearGradient(0, -55, 0, 55);
  gold.addColorStop(0, '#fff07a');
  gold.addColorStop(0.55, '#ffc21f');
  gold.addColorStop(1, '#ff9418');
  arc('WELCOME TO', 66, 3.48, 60, '#ffffff', 20, 4);
  arc('EVOLVE COLLECTIVERSE', 100, 3.08, 90, gold, 30, 1);

  const plate = (x: number, y: number, w: number, h: number) => {
    g.fillStyle = '#ffffff';
    g.strokeStyle = NAVY;
    g.lineWidth = 9;
    g.beginPath();
    g.roundRect(X(x - w / 2), Y(y + h / 2), w * PX, h * PX, 26);
    g.fill();
    g.stroke();
  };
  const word = (text: string, x: number, y: number, size: number, max?: number) => {
    g.font = `800 ${size}px ${family}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = NAVY;
    g.fillText(text, X(x), Y(y), max);
  };
  word('ORGANIZED BY', -LEG, 2.02, 27);
  plate(-LEG, 1.62, 0.64, 0.54);
  word('VENUE BY', LEG, 2.02, 27);
  plate(LEG, 1.62, 0.64, 0.54);
  look.venue.forEach((t, i) => word(t, LEG, 1.62 + ((look.venue.length - 1) / 2 - i) * 0.15, 29, prints[vol] ? undefined : 0.58 * PX));
  word(`VOL. ${vol}`, -LEG, 1.12, 48);
  word(`${booths} BOOTHS`, LEG, 1.12, 31);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const logo = new Image();
  logo.onload = () => {
    const w = 0.53 * PX, h = (w * logo.height) / logo.width;
    g.drawImage(logo, X(-LEG) - w / 2, Y(1.62) - h / 2, w, h);
    tex.needsUpdate = true;
    done();
  };
  logo.src = '/img/logo.webp';
  return tex;
}

/** Benda kembar (bentuk dan bahan sama) digabung jadi satu kali gambar. */
export function pack(group: THREE.Object3D) {
  const twins = new Map<string, THREE.Mesh[]>();
  for (const o of group.children) {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || o.children.length || Array.isArray(o.material)) continue;
    const key = `${o.geometry.uuid} ${o.material.uuid}`;
    twins.set(key, [...(twins.get(key) ?? []), o]);
  }
  for (const list of twins.values()) {
    if (list.length < 3) continue;
    const all = new THREE.InstancedMesh(list[0].geometry, list[0].material, list.length);
    list.forEach((o, i) => {
      o.updateMatrix();
      all.setMatrixAt(i, o.matrix);
    });
    all.castShadow = list[0].castShadow;
    all.receiveShadow = list[0].receiveShadow;
    group.remove(...list);
    group.add(all);
  }
}

export function buildGate(family: string, vol: number, sign: { booths: number; mall: string }, done: () => void) {
  const gate = new THREE.Group();
  const shape = outline();
  const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, shadow = true) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = shadow;
    gate.add(o);
    return o;
  };
  const body = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false, curveSegments: 16 });
  mesh(body, new THREE.MeshStandardMaterial({ color: 0x1b4a86, roughness: 0.8 }), 0, 0, -DEPTH / 2);

  const face = new THREE.ShapeGeometry(shape, 16);
  const uv = face.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + HALF) / (HALF * 2), uv.getY(i) / TOP);
  const paper = new THREE.MeshBasicMaterial({ map: print(family, vol, sign, done) });
  mesh(face, paper, 0, 0, DEPTH / 2 + 0.01, false);
  mesh(face, paper, 0, 0, -DEPTH / 2 - 0.01, false).rotation.y = Math.PI;

  // Lampu kecil di sepanjang bukaan
  const bulb = new THREE.SphereGeometry(0.05, 10, 8), warm = new THREE.MeshBasicMaterial({ color: 0xffdf80 });
  const run: [number, number][] = [];
  for (let y = 0.45; y < 2.2; y += 0.34) run.push([OPEN + 0.06, y], [-OPEN - 0.06, y]);
  for (let x = -0.85; x <= 0.86; x += 0.34) run.push([x, HEAD + 0.06]);
  run.push([1.27, 2.57], [-1.27, 2.57]);
  for (const [x, y] of run) for (const z of [-1, 1]) mesh(bulb, warm, x, y, z * (DEPTH / 2 + 0.03), false);

  if (vol === 5) {
    // Balon emas, biru, dan putih untuk tema tahun baru
    const round = new THREE.SphereGeometry(1, 16, 12);
    const tones = [0xffc21f, 0x2f7fe0, 0xffffff, 0x6be3e6].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.35 }));
    for (const s of [-1, 1]) {
      for (let i = 0; i < 17; i++) {
        const t = i / 16, a = i * 2.4;
        const x = 2.26 - 1.2 * t ** 1.4, y = 3.52 + 0.5 * Math.sin((t * Math.PI) / 2); // di atas tulisan, bukan menutupinya
        mesh(round, tones[i % 4], s * (x + 0.13 * Math.cos(a)), y + 0.13 * Math.sin(a), 0.3 * Math.sin(a * 1.7)).scale.setScalar(0.17 + 0.07 * ((i * 7) % 4) / 3);
      }
      for (let i = 0; i < 5; i++) mesh(round, tones[(i + 1) % 4], s * (1.75 + 0.17 * i), 0.17 + 0.16 * (i % 2), -0.5 - 0.12 * (i % 3)).scale.setScalar(0.2);
    }
    pack(gate);
    return gate;
  }
  if (vol !== 4) {
    pack(gate);
    return gate;
  }

  // Salju menumpuk di atas dan di kaki gate
  const snow = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xbfdcec, emissiveIntensity: 0.25, roughness: 1 });
  const ball = new THREE.SphereGeometry(1, 20, 14);
  for (let i = 0; i <= 14; i++) {
    const x = -1.62 + (i * 3.24) / 14, big = 0.2 + 0.07 * Math.abs(Math.sin(i * 2.1));
    mesh(ball, snow, x, 3.76 + 0.17 * (1 - (x / 1.62) ** 2), 0).scale.set(0.24, big * 0.75, 0.46);
  }
  for (const s of [-1, 1]) {
    mesh(ball, snow, s * 1.9, 3.46, 0).scale.set(0.26, 0.13, 0.44);
    mesh(ball, snow, s * 2.1, 3.2, 0).scale.set(0.17, 0.12, 0.42);
    mesh(ball, snow, s * 2.05, 0, 0).scale.set(0.42, 0.2, 0.6);
    mesh(ball, snow, s * 1.6, 0, 0.1).scale.set(0.3, 0.14, 0.52);
  }

  // Kado dari poster
  const gift = (x: number, z: number, k: number, box: number, band: number) => {
    const m = (c: number) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
    mesh(new THREE.BoxGeometry(k, k * 0.85, k), m(box), x, k * 0.425, z);
    mesh(new THREE.BoxGeometry(k * 0.2, k * 0.88, k * 1.03), m(band), x, k * 0.43, z);
    mesh(new THREE.BoxGeometry(k * 1.03, k * 0.88, k * 0.2), m(band), x, k * 0.43, z);
    for (const s of [-1, 1]) {
      const bow = mesh(new THREE.TorusGeometry(k * 0.13, k * 0.045, 8, 16), m(band), x + s * k * 0.13, k * 0.97, z);
      bow.rotation.z = s * 0.5;
    }
  };
  gift(-1.95, -0.85, 0.5, 0xc42d1c, 0xffc21f);
  gift(-1.5, -0.8, 0.32, 0xffc21f, 0xc42d1c);
  gift(1.92, -0.84, 0.42, 0xffffff, 0xc42d1c);
  pack(gate);
  return gate;
}
