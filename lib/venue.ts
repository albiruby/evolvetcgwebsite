import type { EvolveEvent } from './events';
import type { Text } from './i18n';
import { buildMap, inOrder, outline, type Booth, type Front, type P, type Plan } from './plan';

// Dijiplak dari Venue Map Vol. 4 di "PPT Event.pdf". Koordinat dalam piksel denah itu, putaran dalam derajat.

const center = { x: 712, y: 585, r: 280 };

const ring: [string, string, number, number, number][] = [
  ['M1', 'Plan B', 531, 416, -42],
  ['J1', 'EGS Grading', 588, 368, -17],
  ['J2', 'Hobby Buddy', 636, 351, -14],
  ['J3', 'Si Juki', 685, 342, -10],
  ['J4', 'Shiropoke', 747, 340, 14],
  ['J5', 'Poketom', 794, 355, 20],
  ['J6', 'Kard Avenue', 840, 371, 25],
  ['J7', 'Hobby Headquarter Indonesia', 881, 404, 38],
  ['J34', 'Pokeruz', 964, 632, 22],
  ['J33', 'DITUSI.TCG', 950, 680, 26],
  ['J32', 'LuxeTCG', 925, 722, 30],
  ['J31', 'LuxeTCG', 900, 767, 32],
  ['M13', 'Swalayan TCG', 831, 804, -26],
  ['M12', 'AMZ Collectibles', 730, 826, 8],
  ['J30', 'OT Group', 672, 811, 8],
  ['J29', 'T&B Collectibles', 623, 800, 15],
  ['J28', 'Pokedoki', 577, 777, 24],
  ['J27', 'Friends Collectibles', 540, 743, 27],
  ['J26', 'Rarecatch', 511, 695, -14],
  ['J25', 'Ray Collectibles', 503, 639, -22],
  ['J24', 'Framates Picture', 479, 592, -22],
  ['M5', 'Bulbapod Collectibles', 470, 533, 8],
];

// Dua pasang baris di tengah, masing-masing saling membelakangi.
const rows: { from: P; to: P; front: Front; booths: [string, string][] }[] = [
  { from: [585, 541], to: [800, 473], front: 'up', booths: [['M3', 'Card Sanctuary'], ['J8', 'MythCard'], ['J9', 'NEFS28Poke.Art'], ['J10', 'NEFS28Poke.Art'], ['J11', 'Tisiji'], ['M4', 'Fairyclouds']] },
  { from: [598, 584], to: [813, 516], front: 'down', booths: [['M6', 'Pokejo x Pokecyn'], ['J12', 'Bricktalk'], ['J13', 'Bricktalk'], ['J14', 'Bricktalk'], ['J15', 'Pokeiko TCG'], ['M7', 'High Voltage']] },
  { from: [618, 650], to: [832, 582], front: 'up', booths: [['M8', 'Pokedex Indonesia'], ['J16', 'Archaos TCG x Peternak Pokemon'], ['J17', 'Ojajan Kartu'], ['J18', 'Ogre Neverland'], ['J19', 'Gameopoly'], ['M9', 'PokeChoice x Lunaria']] },
  { from: [631, 692], to: [846, 624], front: 'down', booths: [['M10', 'Uta Duckards x Lillipupz'], ['J20', 'AlcaryxVault'], ['J21', 'Pokevault'], ['J22', 'Pokevault'], ['J23', 'Pokevault'], ['M11', 'Palda TCG']] },
];

const plan4: Plan = { floor: { round: center }, booths: inOrder([
  ...ring.map(([id, tenant, x, y, r]) => ({ id, tenant, x, y, r })),
  ...rows.flatMap(({ from, to, front, booths }) =>
    booths.map(([id, tenant], i) => ({ id, tenant, front, r: -17.5, x: from[0] + ((to[0] - from[0]) * i) / 5, y: from[1] + ((to[1] - from[1]) * i) / 5 })),
  ),
]) };

const pillars: P[] = [[715, 306], [931, 415], [991, 593], [877, 807], [697, 863], [481, 752], [424, 576], [536, 363]];
const gate = { x: 975, y: 500, r: 72.6, w: 112 };
const crew = { x: 911, y: 461, r: -22 };
const fountain = { x: 413, y: 676, r: 55 };
const escalator = { x: 1200, y: 390, r: -8 };
const entrances = [{ x: 480, y: 445, r: 38 }, { x: 790, y: 852, r: -101 }];

const shops: { name: string; at: [number, number]; r: number; shape: [number, number][] }[] = [
  { name: 'Kimukatsu', at: [530, 190], r: -8, shape: [[330, 223], [512, 272], [600, 236], [676, 216], [646, 118], [300, 118]] },
  { name: 'Sushi Go!', at: [768, 168], r: 0, shape: [[684, 214], [742, 213], [810, 224], [892, 260], [846, 118], [654, 118]] },
  { name: 'Tous les Jours', at: [975, 200], r: 0, shape: [[900, 264], [960, 308], [1092, 272], [1044, 118], [854, 118]] },
  { name: 'LEGO', at: [1165, 668], r: 0, shape: [[1083, 566], [1257, 518], [1257, 796], [1180, 820], [1050, 752], [1080, 670]] },
  { name: 'Starbucks', at: [1115, 885], r: 0, shape: [[1042, 762], [1176, 830], [1257, 806], [1257, 960], [975, 960], [946, 870], [1004, 815]] },
];

export type VenueMap = {
  vol: number;
  /** Piksel denah per satuan 3D. */
  s: number;
  center: { x: number; y: number };
  /** Setengah lebar area yang harus muat di layar, dalam satuan 3D. */
  fit: number;
  view: string;
  floor: P[];
  booths: Booth[];
  pillars: P[];
  /** `guess`: letaknya belum dicatat, jadi diperkirakan dari bentuk lantai. */
  gate: { x: number; y: number; r: number; w: number; guess?: true };
  crew?: { x: number; y: number; r: number };
  fountain?: { x: number; y: number; r: number };
  escalator?: { x: number; y: number; r: number };
  ramps: { low: P; high: P; w: number }[];
  lift?: { x: number; y: number; w: number; h: number };
  entrances: { x: number; y: number; r: number }[];
  shops: typeof shops;
  /** Booth yang menyala di pemberhentian ketiga tur. */
  row: string[];
  /** Booth yang disebut di teks tur edisi ini. */
  named?: string[];
  /** Tur dan teksnya dihitung dari denah, bukan ditulis khusus. */
  auto?: true;
  /** Jalur kamera tur: [posisi scroll 0..1, jarak (x jarak penuh), kemiringan, arah, titik pandang x, y, z] */
  path: number[][];
  /** Gambar dari denah 3D ini untuk beranda, dan isi venue yang disebut di sana. */
  peek?: { src: string; w: number; h: number; sights: Text };
};

const vol4: VenueMap = {
  vol: 4, s: 28, center, fit: 12.6, view: '240 120 1015 838',
  floor: outline(plan4.floor),
  booths: plan4.booths, pillars, gate, crew, fountain, escalator, ramps: [], entrances, shops,
  row: ['J1', 'J2', 'J3', 'J4', 'J5', 'J6', 'J7'],
  named: ['J1', 'J2', 'J3', 'J4', 'J5', 'J6', 'J7'],
  path: [
    [0, 1.12, 26, -12, 0, 0, 0],
    [0.12, 1.08, 28, -6, 0, 0, 0],
    [0.28, 0.38, 78, 107.4, 3.9, 1.3, -1.3],
    [0.34, 0.36, 79, 107.4, 3.9, 1.3, -1.3],
    [0.45, 0.06, 84, 107.4, 3.9, 1.2, -1.3],
    [0.54, 0.4, 54, 14, -2.8, 0.6, -7.8],
    [0.72, 0.4, 54, -18, 4.4, 0.6, -7.2],
    [0.86, 1, 50, 28, 0, 0, 0],
    [1, 1, 50, 28, 0, 0, 0],
  ],
};

// Dijiplak dari "venue-map-vol5.jpg". Nama tenant belum ada di denah itu, jadi dikosongkan.
const line = (ids: string, from: P, step: P, front: Front): Booth[] => ids.split(' ').map((id, i) => ({ id, tenant: '', r: 0, front, x: from[0] + step[0] * i, y: from[1] + step[1] * i }));
const box = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

const plan5: Plan = {
  floor: { corners: [{ at: [275, 697], bend: [620, 610] }, { at: [1015, 716], bend: [978, 848] }, { at: [1015, 978], bend: [620, 1090] }, { at: [275, 997] }] },
  booths: inOrder([
    ...line('J1 J2 J3', [326, 733], [49.7, 0], 'down'),
    ...line('M1 J4 J5 J6 J7 J8 M2', [396, 817], [49.5, 0], 'up'),
    ...line('M3 J9 J10 J11 J12 J13 M4', [396, 865], [49.5, 0], 'down'),
    ...line('J14 J15 J16 M8', [558, 985], [49.7, 0], 'up'),
    ...line('M5 J17 J18', [801, 733], [59.7, 0], 'up'),
    ...line('J19 J20 J21', [801, 788], [0, 55], 'left'),
    ...line('M6 J22 M7', [801, 953], [59.7, 0], 'down'),
  ]),
};

const vol5: VenueMap = {
  vol: 5, s: 31, center: { x: 640, y: 848 }, fit: 13.6, view: '180 550 920 612',
  peek: { src: '/img/venue-vol5-atrium.webp', w: 1600, h: 1071, sights: { en: 'the gate, the escalators', id: 'gate, eskalator' } },
  floor: outline(plan5.floor),
  booths: plan5.booths,
  pillars: [[285, 701], [708, 667], [285, 997], [708, 1029]],
  gate: { x: 275, y: 841, r: -90, w: 72 },
  // Arah naik turunnya mengikuti panah di denah: yang bawah masuk dari kiri, yang atas keluar di kanan.
  ramps: [{ low: [708, 706], high: [470, 722], w: 34 }, { low: [325, 962], high: [530, 975], w: 34 }],
  lift: { x: 893, y: 846, w: 128, h: 160 },
  entrances: [],
  shops: [
    { name: 'CROCO', at: [387, 606], r: 0, shape: box(290, 566, 195, 79) },
    { name: 'Fore Coffee', at: [844, 606], r: 0, shape: box(738, 566, 212, 79) },
    { name: 'Bebek Tepi Sawah', at: [380, 1106], r: 0, shape: box(290, 1066, 181, 80) },
    { name: 'Sushi Hiro', at: [620, 1106], r: 0, shape: box(473, 1066, 294, 80) },
    { name: 'Remboelan', at: [860, 1106], r: 0, shape: box(769, 1066, 181, 80) },
  ],
  row: ['M3', 'J9', 'J10', 'J11', 'J12', 'J13', 'M4'],
  named: ['M1', 'M2', 'M3', 'M4', 'J4', 'J5', 'J6', 'J7', 'J8', 'J9', 'J10', 'J11', 'J12', 'J13'],
  path: [
    [0, 1.02, 24, -10, 0, 0, 0],
    [0.12, 1, 26, -8, 0, 0, 0],
    [0.28, 0.36, 79, -90, -6.8, 1.3, -0.2],
    [0.34, 0.34, 80, -90, -6.8, 1.3, -0.2],
    [0.45, 0.06, 80, -90, -6.8, 1.3, -0.2],
    [0.54, 0.38, 42, -16, -5.6, 0.6, 0.6],
    [0.72, 0.38, 42, 12, 0, 0.6, 0.6],
    [0.86, 0.94, 46, 24, 0, 0, 0],
    [1, 1, 50, 28, 0, 0, 0],
  ],
};

/** Warna meja [permukaan, taplak]. Kuning tidak dipakai karena itu tanda booth yang dipilih. */
export const mainTone: [string, string] = ['#6be3e6', '#1f5fbf'];
export const tones: [string, string][] = [['#f2643d', '#a83218'], ['#5b93ea', '#1d3f86'], ['#4db87c', '#1b6643'], ['#ff9440', '#b85312']];
export const shopTones: [string, string][] = [['#e98a5b', '#a9502a'], ['#7dbb8d', '#3f7a53'], ['#93a5b8', '#55677b'], ['#7eaae0', '#3b659c'], ['#e0b36a', '#9c7230']];

/** Booth J yang bersebelahan dan searah dapat satu warna, jadi tiap barisan gampang dikenali. */
export function boothTones({ booths, s }: VenueMap) {
  const out = new Map<string, [string, string]>();
  let n = -1, last: Booth | undefined;
  for (const b of booths) {
    if (b.id[0] === 'M') {
      out.set(b.id, mainTone);
      continue;
    }
    if (!last || last.front !== b.front || Math.hypot(b.x - last.x, b.y - last.y) > s * 2.6) n++;
    out.set(b.id, tones[n % tones.length]);
    last = b;
  }
  return out;
}

export const venues: Record<number, VenueMap | undefined> = { 4: vol4, 5: vol5 };
/** Isi denah Vol. 4 dan 5 dalam bentuk yang sama dengan CMS. */
export const plans: Record<number, Plan | undefined> = { 4: plan4, 5: plan5 };

/** Edisi yang punya denah 3D, terbaru di atas. Denah dari CMS didahulukan. */
export const mapped = (events: EvolveEvent[]) => events.flatMap((event) => {
  const map = event.plan ? buildMap(event.vol, event.plan, venues[event.vol]) : venues[event.vol];
  return map ? [{ vol: map.vol, event, map }] : [];
});
