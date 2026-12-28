// Dijiplak dari Venue Map Vol. 4 di "PPT Event.pdf". Koordinat dalam piksel denah itu, putaran dalam derajat.
export type Booth = { id: string; tenant: string; x: number; y: number; r: number; row?: 1 | -1 };

export const center = { x: 712, y: 585, r: 280 };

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
const rows: { from: [number, number]; to: [number, number]; row: 1 | -1; booths: [string, string][] }[] = [
  { from: [585, 541], to: [800, 473], row: -1, booths: [['M3', 'Card Sanctuary'], ['J8', 'MythCard'], ['J9', 'NEFS28Poke.Art'], ['J10', 'NEFS28Poke.Art'], ['J11', 'Tisiji'], ['M4', 'Fairyclouds']] },
  { from: [598, 584], to: [813, 516], row: 1, booths: [['M6', 'Pokejo x Pokecyn'], ['J12', 'Bricktalk'], ['J13', 'Bricktalk'], ['J14', 'Bricktalk'], ['J15', 'Pokeiko TCG'], ['M7', 'High Voltage']] },
  { from: [618, 650], to: [832, 582], row: -1, booths: [['M8', 'Pokedex Indonesia'], ['J16', 'Archaos TCG x Peternak Pokemon'], ['J17', 'Ojajan Kartu'], ['J18', 'Ogre Neverland'], ['J19', 'Gameopoly'], ['M9', 'PokeChoice x Lunaria']] },
  { from: [631, 692], to: [846, 624], row: 1, booths: [['M10', 'Uta Duckards x Lillipupz'], ['J20', 'AlcaryxVault'], ['J21', 'Pokevault'], ['J22', 'Pokevault'], ['J23', 'Pokevault'], ['M11', 'Palda TCG']] },
];

export const booths: Booth[] = [
  ...ring.map(([id, tenant, x, y, r]) => ({ id, tenant, x, y, r })),
  ...rows.flatMap(({ from, to, row, booths }) =>
    booths.map(([id, tenant], i) => ({ id, tenant, row, r: -17.5, x: from[0] + ((to[0] - from[0]) * i) / 5, y: from[1] + ((to[1] - from[1]) * i) / 5 })),
  ),
].sort((a, b) => a.id[0].localeCompare(b.id[0]) || +a.id.slice(1) - +b.id.slice(1));

export const pillars: [number, number][] = [[715, 306], [931, 415], [991, 593], [877, 807], [697, 863], [481, 752], [424, 576], [536, 363]];
export const gate = { x: 975, y: 500, r: 72.6, w: 112 };
export const crew = { x: 911, y: 461, r: -22 };
export const fountain = { x: 413, y: 676, r: 55 };
export const escalator = { x: 1200, y: 390, r: -8 };
export const entrances = [{ x: 480, y: 445, r: 38 }, { x: 790, y: 852, r: -101 }];

export const shops: { name: string; at: [number, number]; r: number; shape: [number, number][] }[] = [
  { name: 'Kimukatsu', at: [530, 190], r: -8, shape: [[330, 223], [512, 272], [600, 236], [676, 216], [646, 118], [300, 118]] },
  { name: 'Sushi Go!', at: [768, 168], r: 0, shape: [[684, 214], [742, 213], [810, 224], [892, 260], [846, 118], [654, 118]] },
  { name: 'Tous les Jours', at: [975, 200], r: 0, shape: [[900, 264], [960, 308], [1092, 272], [1044, 118], [854, 118]] },
  { name: 'LEGO', at: [1165, 668], r: 0, shape: [[1083, 566], [1257, 518], [1257, 796], [1180, 820], [1050, 752], [1080, 670]] },
  { name: 'Starbucks', at: [1115, 885], r: 0, shape: [[1042, 762], [1176, 830], [1257, 806], [1257, 960], [975, 960], [946, 870], [1004, 815]] },
];
