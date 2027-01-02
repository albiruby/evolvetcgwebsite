import { events, type EvolveEvent } from './events';
import type { Lang, Text } from './i18n';

// Semua hitungan dan kalimat tentang edisi diambil dari lib/events.ts, jadi edisi baru cukup ditulis di sana.
const months: Record<Lang, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
};
const numbers: Record<Lang, string[]> = {
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
  id: ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'],
};

const parts = (date: string) => date.split('-').map(Number);

export const count = (n: number, lang: Lang) => numbers[lang][n] ?? String(n);
export const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
export const join = (items: string[], lang: Lang) => {
  const and = lang === 'en' ? 'and' : 'dan';
  return items.length < 3 ? items.join(` ${and} `) : `${items.slice(0, -1).join(', ')}, ${and} ${items.at(-1)}`;
};

/** "January 2027" */
export const monthOf = (date: string, lang: Lang) => {
  const [y, m] = parts(date);
  return `${months[lang][m - 1]} ${y}`;
};

/** "15 to 17 January 2027" */
export const range = ({ start, end }: EvolveEvent, lang: Lang) => {
  const [y, m, d] = parts(start), [y2, m2, d2] = parts(end);
  const from = y !== y2 ? `${d} ${monthOf(start, lang)}` : m !== m2 ? `${d} ${months[lang][m - 1]}` : d;
  return `${from} ${lang === 'en' ? 'to' : 'sampai'} ${d2} ${monthOf(end, lang)}`;
};

/** "East Atrium, Living World Alam Sutera" dipecah jadi atrium dan mall. */
export const mallOf = (e: EvolveEvent) => e.venue.split(', ').at(-1)!;
export const hallOf = (e: EvolveEvent) => e.venue.split(', ').slice(0, -1).join(', ');
export const placeOf = (e: EvolveEvent, lang: Lang) => {
  const hall = hallOf(e), mall = mallOf(e);
  return !hall ? mall : lang === 'en' ? `${hall} at ${mall}` : `${hall} ${mall}`;
};

const oldest = [...events].reverse();
export const done = oldest.filter((e) => e.status === 'completed');
/** Edisi terdekat yang belum selesai. Kosong kalau semuanya sudah selesai. */
export const next = oldest.find((e) => e.status !== 'completed');
export const malls = [...new Set(oldest.map(mallOf))];
export const doneMalls = [...new Set(done.map(mallOf))];

const day = 86400000;
export const openDays = done.reduce((sum, e) => sum + (Date.parse(e.end) - Date.parse(e.start)) / day + 1, 0);

/** Lama dari edisi pertama sampai edisi selesai terakhir, dibulatkan ke atas. */
export const spanMonths = (() => {
  const [y, m, d] = parts(done[0].start), [y2, m2, d2] = parts(done.at(-1)!.end);
  return (y2 - y) * 12 + m2 - m + (d2 > d ? 1 : 0);
})();

/** Jumlah edisi per mall kalau semuanya sama rata. */
export const perMall = (() => {
  const each = doneMalls.map((name) => done.filter((e) => mallOf(e) === name).length);
  return each.every((n) => n === each[0]) ? each[0] : undefined;
})();

const sized = done.filter((e) => e.booths);
export const firstSized = sized[0];
export const largest = sized.reduce((a, b) => (b.booths! >= a.booths! ? b : a));
export const growing = sized.every((e, i) => !i || e.booths! > sized[i - 1].booths!);

/** "four times in two malls" */
export const record: Text = {
  en: `${count(done.length, 'en')} times in ${count(doneMalls.length, 'en')} malls`,
  id: `${count(done.length, 'id')} kali di ${count(doneMalls.length, 'id')} mall`,
};
