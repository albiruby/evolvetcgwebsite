import type { Text } from './i18n';
import type { Plan } from './plan';

export type Photo = { src: string; w: number; h: number; alt: Text; caption: Text };
export type Category = 'tcg' | 'bazaar' | 'festival' | 'brand';
export type Status = 'upcoming' | 'booths-open' | 'sold-out' | 'completed';

export const categories: { id: Category; label: Text }[] = [
  { id: 'tcg', label: { en: 'TCG & Hobby', id: 'TCG & Hobi' } },
  { id: 'bazaar', label: { en: 'Bazaar', id: 'Bazaar' } },
  { id: 'festival', label: { en: 'Festival', id: 'Festival' } },
  { id: 'brand', label: { en: 'Brand Activation', id: 'Aktivasi Brand' } },
];

export const statusLabel: Record<Status, Text> = {
  upcoming: { en: 'Upcoming', id: 'Segera' },
  'booths-open': { en: 'Booths open', id: 'Booth dibuka' },
  'sold-out': { en: 'Sold out', id: 'Booth habis' },
  completed: { en: 'Completed', id: 'Selesai' },
};

export type EvolveEvent = {
  slug: string;
  vol: number;
  /** Ganti manual saat jadwal baru dibuka. */
  status: Status;
  categories: Category[];
  title: string;
  days: Text;
  month: Text;
  start: string;
  end: string;
  venue: string;
  city: string;
  hours?: Text;
  /** Kapasitas dari proposal. */
  booths?: number;
  summary: Text;
  body: Text[];
  facts: [Text, Text][];
  cover: Photo;
  photos: Photo[];
  /** Denah 3D dari CMS. Tanpa ini dipakai denah di lib/venue.ts, kalau ada. */
  plan?: Plan;
};

const crowd: Photo = { src: '/img/hero-1600.webp', w: 1600, h: 1067, alt: { en: 'A crowd around the card tables at Vol. 1', id: 'Keramaian di sekitar meja kartu, Vol. 1' }, caption: { en: 'The crowd at Vol. 1', id: 'Keramaian Vol. 1' } };
const gate1: Photo = { src: '/img/vol1-gate.webp', w: 1000, h: 563, alt: { en: 'Two people in front of the blue Evolve Collectiverse gate, Vol. 1', id: 'Dua orang di depan gate biru bertuliskan Evolve Collectiverse, Vol. 1' }, caption: { en: 'Entry gate, Vol. 1', id: 'Gate Vol. 1' } };
const team1: Photo = { src: '/img/vol1-tim.webp', w: 623, h: 935, alt: { en: 'Three people standing at the Evolve Collectiverse gate, Vol. 1', id: 'Tiga orang berdiri di depan gate Evolve Collectiverse Vol. 1' }, caption: { en: 'At the gate, Vol. 1', id: 'Di depan gate Vol. 1' } };
const atrium: Photo = { src: '/img/vol2-atrium.webp', w: 543, h: 960, alt: { en: 'The atrium seen from an upper floor, full of visitors and tenant tables, Vol. 2', id: 'Atrium dari lantai atas, penuh pengunjung dan meja tenant, Vol. 2' }, caption: { en: 'West Atrium, Vol. 2', id: 'West Atrium, Vol. 2' } };
const booth: Photo = { src: '/img/vol2-booth.webp', w: 545, h: 960, alt: { en: 'Visitors looking at cards on a tenant table, Vol. 2', id: 'Pengunjung melihat kartu di meja tenant, Vol. 2' }, caption: { en: 'At a tenant table, Vol. 2', id: 'Di meja tenant, Vol. 2' } };
const sponsor: Photo = { src: '/img/vol2-sponsor.webp', w: 464, h: 832, alt: { en: 'The Hobby Headquarter sponsor booth with a banner in front, Vol. 2', id: 'Booth sponsor Hobby Headquarter dengan banner di depannya, Vol. 2' }, caption: { en: 'Hobby Headquarter booth, Vol. 2', id: 'Booth Hobby Headquarter, Vol. 2' } };
const gate2: Photo = { src: '/img/vol2-gate.webp', w: 504, h: 896, alt: { en: 'The Evolve Collectiverse Vol. 2 gate at Living World Alam Sutera', id: 'Gate Evolve Collectiverse Vol. 2 di Living World Alam Sutera' }, caption: { en: 'Entry gate, Vol. 2', id: 'Gate Vol. 2' } };
const videotron: Photo = { src: '/img/vol2-videotron.webp', w: 464, h: 832, alt: { en: 'The Vol. 2 poster on the atrium videotron', id: 'Poster Vol. 2 tampil di videotron atrium' }, caption: { en: 'Atrium videotron, Vol. 2', id: 'Videotron Vol. 2' } };

/** Urutannya mengikuti kotak bento di beranda. */
export const gallery = [atrium, gate1, booth, sponsor, videotron];
export const galleryNote: Text = { en: 'Photos from Vol. 1 and Vol. 2 at Living World Alam Sutera.', id: 'Foto dari Vol. 1 dan Vol. 2 di Living World Alam Sutera.' };

// Terbaru di atas. Angka booth adalah kapasitas dari proposal, bukan jumlah tenant yang hadir.
export const events: EvolveEvent[] = [
  {
    slug: 'vol-5',
    vol: 5,
    status: 'upcoming',
    categories: ['tcg'],
    title: 'Collectiverse Vol.\u00a05',
    days: { en: '15–17', id: '15–17' },
    month: { en: 'Jan 2027', id: 'Jan 2027' },
    start: '2027-01-15',
    end: '2027-01-17',
    venue: 'East Atrium, Living World Alam Sutera',
    city: 'Tangerang Selatan, Banten',
    summary: { en: 'We open the new year at Living World Alam Sutera, with 30 booths on the venue map.', id: 'Kami buka tahun baru di Living World Alam Sutera, dengan 30 booth di venue map.' },
    body: [
      { en: 'We open the new year back at Living World Alam Sutera, this time in the East Atrium.', id: 'Kami buka tahun baru dengan balik ke Living World Alam Sutera, kali ini di East Atrium.' },
      { en: 'The venue map has 30 booths: two rows in the centre, one group around the lift, and one beside each escalator. Tenant names will follow.', id: 'Di venue map ada 30 booth: dua baris di tengah, satu kelompok mengelilingi lift, dan satu di dekat tiap eskalator. Nama tenant menyusul.' },
    ],
    booths: 30,
    facts: [],
    cover: { src: '/img/venue-map-vol5.webp', w: 1279, h: 1600, alt: { en: 'Vol. 5 venue map: 30 booths in the East Atrium of Living World Alam Sutera, 15 to 17 January', id: 'Venue map Vol. 5: 30 booth di East Atrium Living World Alam Sutera, 15 sampai 17 Januari' }, caption: { en: 'Evolve Collectiverse Vol. 5 venue map', id: 'Venue map Evolve Collectiverse Vol. 5' } },
    photos: [],
  },
  {
    slug: 'vol-4',
    vol: 4,
    status: 'completed',
    categories: ['tcg', 'brand'],
    title: 'Calling All Collectors',
    days: { en: '17–20', id: '17–20' },
    month: { en: 'Dec 2026', id: 'Des 2026' },
    start: '2026-12-17',
    end: '2026-12-20',
    venue: 'Circle Atrium, Summarecon Mall Serpong',
    city: 'Tangerang, Banten',
    summary: { en: 'Our longest and largest edition so far: four days, 46 booths, free entry.', id: 'Edisi terpanjang dan terbesar kami sejauh ini: empat hari, 46 booth, masuk gratis.' },
    body: [
      { en: 'Our longest and largest edition so far. Four days in the Circle Atrium, a floor plan of 46 booths, and free entry.', id: 'Edisi terpanjang dan terbesar kami sejauh ini. Empat hari di Circle Atrium, denah berisi 46 booth, dan masuk gratis.' },
      { en: 'Visitors joined a stamp rally and learned to play Dark Era TCG with Si Juki, while tenants competed for the best booth. Orang Tua Group supported the event through Crystalline and Vita Jelly.', id: 'Pengunjung ikut stamp rally dan belajar main Dark Era TCG bareng Si Juki, sementara tenant adu dekorasi booth. Orang Tua Group mendukung lewat Crystalline dan Vita Jelly.' },
    ],
    hours: { en: '10:00 to 22:00', id: '10.00 sampai 22.00' },
    booths: 46,
    facts: [
      [{ en: 'Collaboration', id: 'Kolaborasi' }, { en: 'Si Juki', id: 'Si Juki' }],
      [{ en: 'Supported by', id: 'Dukungan' }, { en: 'Orang Tua Group', id: 'Orang Tua Group' }],
    ],
    cover: { src: '/img/poster-vol4.webp', w: 900, h: 1125, alt: { en: 'Vol. 4 poster: two cats in the snow in front of Summarecon Mall Serpong', id: 'Poster Vol. 4 bertema salju dengan dua kucing di depan Summarecon Mall Serpong' }, caption: { en: 'Evolve Collectiverse Vol. 4 poster', id: 'Poster Evolve Collectiverse Vol. 4' } },
    photos: [],
  },
  {
    slug: 'vol-3',
    vol: 3,
    status: 'completed',
    categories: ['tcg'],
    title: "Collector's Auction",
    days: { en: '30 Oct–1 Nov', id: '30 Okt–1 Nov' },
    month: { en: '2026', id: '2026' },
    start: '2026-10-30',
    end: '2026-11-01',
    venue: 'Circle Atrium, Summarecon Mall Serpong',
    city: 'Tangerang, Banten',
    summary: { en: 'A Halloween weekend built around a live Pokémon card auction.', id: 'Akhir pekan Halloween dengan live auction kartu Pokémon sebagai acara utama.' },
    body: [
      { en: 'The dates ran through 31 October, so Halloween set the theme.', id: 'Jadwalnya melewati 31 Oktober, jadi temanya Halloween.' },
      { en: 'The main event was a live Pokémon card auction on the floor, with games run by the tenants. Capacity went up from 29 to 42 booths.', id: 'Acara utamanya live auction kartu Pokémon langsung di venue, ditemani games dari para tenant. Kapasitasnya naik dari 29 jadi 42 booth.' },
    ],
    booths: 42,
    facts: [
      [{ en: 'Main event', id: 'Acara utama' }, { en: 'Live card auction', id: 'Live auction kartu' }],
    ],
    cover: { src: '/img/poster-vol3.webp', w: 530, h: 665, alt: { en: "Collector's Auction poster: a cat dressed as a witch holding a bid paddle", id: "Poster Collector's Auction Vol. 3 dengan kucing penyihir memegang papan lelang" }, caption: { en: "Collector's Auction poster, Vol. 3", id: "Poster Collector's Auction, Vol. 3" } },
    photos: [],
  },
  {
    slug: 'vol-2',
    vol: 2,
    status: 'completed',
    categories: ['tcg', 'bazaar'],
    title: 'Trading Card Game Bazaar',
    days: { en: '25–27', id: '25–27' },
    month: { en: 'Sep 2026', id: 'Sep 2026' },
    start: '2026-09-25',
    end: '2026-09-27',
    venue: 'West Atrium, Living World Alam Sutera',
    city: 'Tangerang Selatan, Banten',
    summary: { en: 'Sponsored by Hobby Headquarter Indonesia. Aul, Samuel Christ, hyperpotatoes, and Kevin Anggara came by.', id: 'Disponsori Hobby Headquarter Indonesia. Aul, Samuel Christ, hyperpotatoes, dan Kevin Anggara ikut datang.' },
    body: [
      { en: 'We went back to Living World Alam Sutera, this time in the West Atrium, with Hobby Headquarter Indonesia as sponsor.', id: 'Kami balik ke Living World Alam Sutera, kali ini di West Atrium, dengan Hobby Headquarter Indonesia sebagai sponsor.' },
      { en: 'Aul, Samuel Christ, hyperpotatoes, and Kevin Anggara came and walked the booths. The photos show how busy it got.', id: 'Aul, Samuel Christ, hyperpotatoes, dan Kevin Anggara datang dan keliling booth. Ramainya bisa dilihat di foto.' },
    ],
    booths: 29,
    facts: [
      [{ en: 'Sponsor', id: 'Sponsor' }, { en: 'Hobby Headquarter Indonesia', id: 'Hobby Headquarter Indonesia' }],
    ],
    cover: { src: '/img/poster-vol2.webp', w: 900, h: 1272, alt: { en: 'Vol. 2 poster listing the bazaar tenants', id: 'Poster Vol. 2 berisi daftar tenant bazaar' }, caption: { en: 'Evolve Collectiverse Vol. 2 poster', id: 'Poster Evolve Collectiverse Vol. 2' } },
    photos: [atrium, booth, gate2, sponsor, videotron],
  },
  {
    slug: 'vol-1',
    vol: 1,
    status: 'completed',
    categories: ['tcg'],
    title: 'The First Edition',
    days: { en: '31 Jul–2 Aug', id: '31 Jul–2 Agu' },
    month: { en: '2026', id: '2026' },
    start: '2026-07-31',
    end: '2026-08-02',
    venue: 'Living World Alam Sutera',
    city: 'Tangerang Selatan, Banten',
    summary: { en: 'Where it started, with DegensiOtter as guest star.', id: 'Tempat semuanya mulai, dengan DegensiOtter sebagai guest star.' },
    body: [
      { en: 'Our first event: three days at Living World Alam Sutera, with DegensiOtter as guest star.', id: 'Event pertama kami, tiga hari di Living World Alam Sutera, dengan DegensiOtter sebagai guest star.' },
      { en: 'Swan Sage and partner ran their own booth. William Gozali and Jonathan Abe dropped by too.', id: 'Swan Sage dan partnernya buka booth sendiri. William Gozali dan Jonathan Abe juga mampir.' },
    ],
    facts: [
      [{ en: 'Guest star', id: 'Guest star' }, { en: 'DegensiOtter', id: 'DegensiOtter' }],
      [{ en: 'Also came by', id: 'Ikut mampir' }, { en: 'William Gozali, Jonathan Abe', id: 'William Gozali, Jonathan Abe' }],
    ],
    cover: team1,
    photos: [crowd, gate1],
  },
];
