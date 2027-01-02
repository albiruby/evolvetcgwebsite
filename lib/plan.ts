import type { Lang } from './i18n';
import type { VenueMap } from './venue';

// Denah yang bisa diisi dari CMS: bentuk lantai dan booth. Sisanya dihitung di sini.
export type P = [number, number];
export type Front = 'up' | 'down' | 'left' | 'right';
/** Koordinat dalam satuan denah, putaran dalam derajat. Tanpa `front`, booth menghadap ke tengah lantai. */
export type Booth = { id: string; tenant: string; x: number; y: number; r: number; front?: Front };
/** Sudut lantai. `bend` adalah titik kendali lengkungan dari sudut ini ke sudut berikutnya. */
export type Corner = { at: P; bend?: P };
export type Floor = { round: { x: number; y: number; r: number } } | { corners: Corner[] };
export type Plan = { floor: Floor; booths: Booth[] };

/** Satuan denah per satuan 3D untuk edisi baru. Satu meja kira-kira 1,6 satuan 3D. */
export const SCALE = 30;
export const LIMIT = 150;

const sides: Record<Front, P> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const deg = (a: number) => (a * 180) / Math.PI, rad = (a: number) => a * (Math.PI / 180);
const fix = (n: number) => Math.round(n * 100) / 100;

const curve = (a: P, c: P, b: P): P[] => Array.from({ length: 24 }, (_, i): P => {
  const t = i / 24, u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
});

/** Garis tepi lantai sebagai deretan titik. */
export const outline = (floor: Floor): P[] => {
  if ('round' in floor) {
    const { x, y, r } = floor.round;
    return Array.from({ length: 96 }, (_, i): P => [x + r * Math.cos((i * Math.PI) / 48), y + r * Math.sin((i * Math.PI) / 48)]);
  }
  return floor.corners.flatMap(({ at, bend }, i, all) => (bend ? curve(at, bend, all[(i + 1) % all.length].at) : [at]));
};

/** Booth utama (M) di belakang, lalu urut nomor. */
export const inOrder = <T extends { id: string }>(booths: T[]) => {
  const split = (id: string) => [id.replace(/\d/g, ''), +id.replace(/\D/g, '')] as const;
  return [...booths].sort((a, b) => split(a.id)[0].localeCompare(split(b.id)[0]) || split(a.id)[1] - split(b.id)[1]);
};

/** Arah depan meja dalam radian: dari empat sisi kotaknya di denah, sisi yang menghadap pengunjung. */
export const facing = (b: { x: number; y: number; r?: number; front?: string }, center: { x: number; y: number }) => {
  const [x, y] = sides[b.front as Front] ?? [center.x - b.x, center.y - b.y];
  const near = (a: number) => x * Math.sin(a) + y * Math.cos(a);
  return [0, 90, 180, 270].map((d) => -rad((b.r ?? 0) + d)).sort((p, q) => near(q) - near(p))[0];
};

const bounds = (points: P[]) => {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  return { x1: Math.min(...xs), x2: Math.max(...xs), y1: Math.min(...ys), y2: Math.max(...ys) };
};

/** Titik tengah kotak yang membatasi lantai. */
export const middle = (floor: Floor) => {
  const { x1, x2, y1, y2 } = bounds(outline(floor));
  return { x: fix((x1 + x2) / 2), y: fix((y1 + y2) / 2) };
};

const crosses = (a: P, b: P, c: P, d: P) => {
  const turn = (p: P, q: P, r: P) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0;
};

type Num = number | null;
/** Isian denah di CMS apa adanya; semuanya bisa kosong. */
export type RawPlan = {
  floor?: { shape?: string | null; x?: Num; y?: Num; r?: Num; corners?: { x?: Num; y?: Num; bendX?: Num; bendY?: Num }[] | null } | null;
  booths?: { id?: string | null; tenant?: string | null; x?: Num; y?: Num; r?: Num; front?: string | null }[] | null;
};

export const toPlan = ({ floor, booths }: RawPlan): Plan => ({
  floor: floor?.shape === 'round'
    ? { round: { x: floor.x ?? NaN, y: floor.y ?? NaN, r: floor.r ?? NaN } }
    : { corners: (floor?.corners ?? []).map(({ x, y, bendX, bendY }) => ({ at: [x ?? NaN, y ?? NaN], ...(bendX != null && bendY != null && { bend: [bendX, bendY] as P }) })) },
  booths: (booths ?? []).map(({ id, tenant, x, y, r, front }) => ({
    id: (id ?? '').trim().toUpperCase(), tenant: (tenant ?? '').trim(), x: x ?? NaN, y: y ?? NaN, r: r ?? 0, ...(front && front in sides && { front: front as Front }),
  })),
});

/** Kalimat untuk orang yang mengisi CMS kalau denahnya belum bisa dipakai. Situs memakai pemeriksaan yang sama. */
export function problem({ floor, booths }: Plan): string | undefined {
  const points = outline(floor);
  if (!points.flat().every(Number.isFinite)) return 'Bentuk lantainya belum lengkap';
  if ('corners' in floor) {
    const { corners } = floor;
    if (corners.length < 3) return 'Lantainya perlu minimal tiga sudut';
    if (corners.some(({ at }, i) => corners.some((c, n) => n > i && Math.hypot(at[0] - c.at[0], at[1] - c.at[1]) < 5))) return 'Ada dua sudut lantai yang menumpuk';
    if (points.some((a, i) => points.some((c, n) => n > i + 1 && crosses(a, points[i + 1], c, points[(n + 1) % points.length])))) return 'Garis lantainya saling menyilang';
  }
  const { x1, x2, y1, y2 } = bounds(points);
  if (Math.min(x2 - x1, y2 - y1) < SCALE * 3) return 'Lantainya terlalu kecil';
  if (Math.max(x2 - x1, y2 - y1) > SCALE * 50) return 'Lantainya terlalu besar dibanding boothnya. Kecilkan gambar denahnya, lalu rapikan lagi lantainya';
  if (!booths.length) return 'Belum ada booth';
  if (booths.length > LIMIT) return `Paling banyak ${LIMIT} booth`;
  for (const { id, x, y, r } of booths) {
    if (!/^[A-Z]{1,2}\d{1,3}$/.test(id) || id.length > 4) return `Nomor booth "${id}" belum pas. Pakai huruf lalu angka, misalnya J1 atau M1`;
    if (![x, y, r].every(Number.isFinite)) return `Posisi booth ${id} belum lengkap`;
    if (Math.max(x1 - x, x - x2, y1 - y, y - y2) > SCALE * 5) return `Booth ${id} terlalu jauh dari lantai`;
  }
  const twin = booths.find((b, i) => booths.findIndex((o) => o.id === b.id) !== i);
  return twin && `Nomor ${twin.id} dipakai dua kali`;
}

/** Garis lurus panjang diberi titik di tengahnya, supaya pita di tepi lantai 3D tidak melengkung di sudut. */
const dense = (floor: P[]) => floor.flatMap((a, i) => {
  const b = floor[(i + 1) % floor.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / SCALE));
  return Array.from({ length: n }, (_, k): P => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
});

type Spot = Booth & { a: number };

/** Barisan terpanjang: booth bersebelahan yang searah, diurutkan dari kiri kalau dilihat dari depan. Kalau sama panjang, yang menghadap kamera. */
function longestRow(booths: Booth[], s: number, center: { x: number; y: number }) {
  const spots: Spot[] = booths.map((b) => ({ ...b, a: facing(b, center) }));
  let best: Spot[] = [];
  for (const seed of spots) {
    const run = [seed];
    for (const b of run) run.push(...spots.filter((o) => !run.includes(o) && Math.cos(o.a - seed.a) > 0.9 && Math.hypot(o.x - b.x, o.y - b.y) < s * 2.1));
    if (run.length + Math.cos(seed.a) / 3 > best.length + Math.cos(best[0]?.a ?? 0) / 3) best = run.map((b) => ({ ...b, a: seed.a }));
  }
  const { a } = best[0];
  return { a, row: best.sort((p, q) => (p.x - q.x) * Math.cos(a) - (p.y - q.y) * Math.sin(a)) };
}

/** Letak gate untuk denah yang belum mencatatnya: tepi lantai yang paling lega, diutamakan yang dekat kamera. */
function guessGate(floor: P[], booths: Booth[], s: number, center: { x: number; y: number }) {
  const sum = floor.reduce((n, [x, y], i) => n + x * floor[(i + 1) % floor.length][1] - floor[(i + 1) % floor.length][0] * y, 0);
  const spots = floor.flatMap((a, i) => {
    const b = floor[(i + 1) % floor.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!long) return [];
    const out: P = [((b[1] - a[1]) / long) * Math.sign(sum), (-(b[0] - a[0]) / long) * Math.sign(sum)];
    const n = Math.max(1, Math.round(long / s));
    return Array.from({ length: n }, (_, k) => {
      const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      const room = Math.min(...[0, 2, 4].flatMap((d) => booths.map((o) => Math.hypot(o.x - x + out[0] * d * s, o.y - y + out[1] * d * s))));
      const middle = Math.abs((center.x - x) * -out[1] + (center.y - y) * out[0]);
      return { x, y, out, score: Math.min(room, s * 3.5) * 4 - middle + (out[1] > 0 ? s : 0) };
    });
  });
  const { x, y, out } = spots.reduce((a, b) => (b.score > a.score ? b : a));
  return { x: fix(x), y: fix(y), r: fix(deg(Math.atan2(out[0], -out[1]))), w: fix(s * 3) };
}

/** Jalur kamera: dari atas, masuk lewat gate, menyusuri satu barisan, lalu mundur lagi. */
function tourPath(gate: { x: number; y: number; r: number }, { a, row }: { a: number; row: Booth[] }, fit: number, s: number, center: { x: number; y: number }) {
  let turn = -12;
  // Arah disambung ke yang terdekat supaya kamera tidak berputar jauh.
  const to = (angle: number) => (turn = fix(angle + 360 * Math.round((turn - angle) / 360)));
  const near = (units: number) => fix(units / fit), xz = (x: number, y: number): P => [fix((x - center.x) / s), fix((y - center.y) / s)];
  const inside = xz(gate.x - Math.sin(rad(gate.r)) * 5.2 * s, gate.y + Math.cos(rad(gate.r)) * 5.2 * s);
  const along = (t: number) => {
    const p = row[0], q = row.at(-1)!;
    return xz(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t);
  };
  const door = to(180 - gate.r), [gx, gz] = inside, [ax, az] = along(0.25), [bx, bz] = along(0.75), front = to(deg(a) - 14), end = to(28);
  return [
    [0, 1.06, 26, -12, 0, 0, 0],
    [0.12, 1.04, 28, -8, 0, 0, 0],
    [0.28, near(4.8), 78, door, gx, 1.3, gz],
    [0.34, near(4.6), 79, door, gx, 1.3, gz],
    [0.45, near(0.8), 82, door, gx, 1.3, gz],
    [0.54, near(5), 48, front, ax, 0.6, az],
    [0.72, near(5), 48, front + 26, bx, 0.6, bz],
    [0.86, 1, 50, end, 0, 0, 0],
    [1, 1, 50, end, 0, 0, 0],
  ];
}

/** Denah 3D dari isian CMS. `base` adalah denah edisi itu di kode, kalau ada. */
export function buildMap(vol: number, plan: Plan, base?: VenueMap): VenueMap {
  const floor = base ? outline(plan.floor) : dense(outline(plan.floor)), booths = inOrder(plan.booths);
  const { x1, x2, y1, y2 } = bounds(floor);
  const s = base?.s ?? SCALE, center = base?.center ?? middle(plan.floor);
  const wide = Math.max(x2 - center.x, center.x - x1) / s, deep = Math.max(y2 - center.y, center.y - y1) / s;
  const fit = Math.max(base?.fit ?? 0, fix(Math.max(wide + 1.4, deep + 1.4)));
  const [vx, vy, vw, vh] = base?.view.split(' ').map(Number) ?? [x1, y1, 0, 0], pad = s * (base ? 1 : 3);
  const left = Math.floor(Math.min(vx, x1 - pad)), top = Math.floor(Math.min(vy, y1 - pad));
  const view = [left, top, Math.ceil(Math.max(vx + vw, x2 + pad)) - left, Math.ceil(Math.max(vy + vh, y2 + pad)) - top].join(' ');
  // Tur buatan tangan tetap dipakai selama booth yang disebutnya belum dipindah.
  const still = base?.named?.every((id) => {
    const a = base.booths.find((b) => b.id === id)!, b = booths.find((o) => o.id === id);
    return b && b.front === a.front && Math.hypot(a.x - b.x, a.y - b.y) < s;
  });
  if (base && still) return { ...base, floor, booths, fit, view };
  const gate = base?.gate ?? { ...guessGate(floor, booths, s, center), guess: true as const }, run = longestRow(booths, s, center);
  return { pillars: [], ramps: [], entrances: [], shops: [], ...base, vol, s, center, fit, view, floor, booths, gate, row: run.row.map((b) => b.id), path: tourPath(gate, run, fit, s, center), auto: true };
}

/** Tenant di barisan yang menyala pada tur. */
export function rowText({ booths, row }: VenueMap, lang: Lang) {
  const en = lang === 'en', here = row.map((id) => booths.find((b) => b.id === id)!);
  const names = [...new Set(here.map((b) => b.tenant).filter(Boolean))].join(', ');
  const waiting = here.some((b) => !b.tenant);
  if (!names) return en ? `${here.length} ${here.length === 1 ? 'table' : 'tables'}. Tenants are not announced yet.` : `${here.length} meja. Tenant-nya belum diumumkan.`;
  return `${names}.${waiting ? (en ? ' The other tenants are not announced yet.' : ' Tenant lainnya belum diumumkan.') : ''}`;
}
