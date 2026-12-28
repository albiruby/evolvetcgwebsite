import * as THREE from 'three';

// Kucing Evolve dengan garis tebal seperti di logo dan syal merah dari poster Vol. 4. Wajahnya menghadap +z.
export function buildCat() {
  const cat = new THREE.Group(), body = new THREE.Group();
  cat.add(body);
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
  const red = new THREE.MeshStandardMaterial({ color: 0xc42d1c, roughness: 0.7 });
  const cyan = new THREE.MeshStandardMaterial({ color: 0x6be3e6, roughness: 0.7 });
  const ink = new THREE.MeshBasicMaterial({ color: 0x0f1012 });
  const edge = new THREE.MeshBasicMaterial({ color: 0x0f1012, side: THREE.BackSide });
  const ball = new THREE.SphereGeometry(1, 24, 18), cone = new THREE.ConeGeometry(1, 1, 4);
  const part = (geo: THREE.BufferGeometry, m: THREE.Material, p: number[], s: number[], parent: THREE.Object3D = body, line = 0.022) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(p[0], p[1], p[2]);
    o.scale.set(s[0], s[1], s[2]);
    o.castShadow = true;
    if (line) {
      const hull = new THREE.Mesh(geo, edge);
      hull.scale.set(1 + line / s[0], 1 + line / s[1], 1 + line / s[2]);
      o.add(hull);
    }
    parent.add(o);
    return o;
  };
  part(ball, white, [0, 0.36, 0], [0.21, 0.25, 0.19]);
  part(ball, white, [0, 0.8, 0.02], [0.32, 0.27, 0.27]);
  for (const s of [-1, 1]) {
    const ear = part(cone, white, [s * 0.19, 1.07, 0], [0.13, 0.24, 0.09]);
    ear.rotation.z = -s * 0.28;
    const inner = part(cone, cyan, [s * 0.19, 1.05, 0.045], [0.075, 0.15, 0.05], body, 0);
    inner.rotation.z = -s * 0.28;
    part(ball, ink, [s * 0.12, 0.8, 0.265], [0.045, 0.06, 0.03], body, 0);
  }
  part(ball, ink, [0, 0.725, 0.29], [0.025, 0.018, 0.02], body, 0);
  const scarf = part(new THREE.TorusGeometry(0.2, 0.065, 12, 28), red, [0, 0.57, 0], [1, 1, 1], body, 0);
  scarf.rotation.x = Math.PI / 2;
  const tip = part(new THREE.BoxGeometry(0.12, 0.26, 0.05), red, [0.12, 0.43, -0.2], [1, 1, 1], body, 0);
  tip.rotation.set(0.25, 0, 0.2);
  const tail = new THREE.Group();
  tail.position.set(0, 0.24, -0.17);
  body.add(tail);
  part(ball, white, [0, 0.05, -0.12], [0.065, 0.065, 0.15], tail);
  part(ball, white, [0, 0.19, -0.24], [0.06, 0.15, 0.06], tail);
  const feet = [-1, 1].map((s) => part(ball, white, [s * 0.1, 0.07, 0.03], [0.09, 0.07, 0.13], cat));
  return {
    group: cat,
    pose: (t: number, power: number) => {
      const w = Math.sin(t * 13);
      body.position.y = Math.abs(w) * 0.06 * power;
      body.rotation.z = w * 0.06 * power;
      tail.rotation.y = Math.sin(t * 6) * 0.35 * power;
      feet.forEach((f, i) => {
        const k = i ? w : -w;
        f.position.z = 0.03 + k * 0.13 * power;
        f.position.y = 0.07 + Math.max(0, k) * 0.07 * power;
      });
    },
  };
}
