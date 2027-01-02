import { createClient } from 'next-sanity';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { cache } from 'react';
import { dataset, projectId } from '@/sanity/env';
import { shortDate } from './editions';
import { categories, events, gallery, galleryNote, statusLabel, type Category, type EvolveEvent, type Photo, type Status } from './events';
import type { Text } from './i18n';
import { problem, toPlan, type Plan, type RawPlan } from './plan';
import { mapped } from './venue';

export type Content = { events: EvolveEvent[]; gallery: Photo[]; galleryNote: Text };

/** Dipakai selama CMS belum tersambung, kosong, atau tidak bisa dihubungi saat build. */
const builtIn: Content = { events, gallery, galleryNote };

/** Perubahan di CMS dicek ulang paling sering tiap sekian detik. */
const FRESH = 60;

type RawText = Partial<Text> | null;
type RawPhoto = { src?: string; w?: number; h?: number; alt?: RawText; caption?: RawText };
type RawEvent = {
  vol?: number; title?: string; status?: string; categories?: string[] | null; start?: string; end?: string;
  hours?: RawText; hall?: string | null; mall?: string; city?: string; booths?: number | null;
  summary?: RawText; body?: RawText[] | null; facts?: { label?: RawText; value?: RawText }[] | null; cover?: RawPhoto | null; photos?: RawPhoto[] | null;
};
type RawMap = { vol?: number; plan?: RawPlan | null };
type Raw = { events: RawEvent[]; maps?: RawMap[] | null; home: { note?: RawText; photos?: RawPhoto[] | null } | null };

const photo = '{ alt, caption, "src": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height }';
const query = `{
  "events": *[_type == "event"] | order(start desc, vol desc) {
    vol, title, status, categories, start, end, hours, hall, mall, city, booths, summary, body, facts, cover ${photo}, photos[] ${photo}
  },
  "maps": *[_type == "venueMap"] | order(_id) { vol, plan { floor { shape, x, y, r, corners[] { x, y, bendX, bendY } }, booths[] { id, tenant, x, y, r, front } } },
  "home": *[_id == "homePhotos"][0] { note, photos[] ${photo} }
}`;

const client = projectId ? createClient({ projectId, dataset, apiVersion: '2026-12-01', useCdn: false, perspective: 'published', maxRetries: 1 }) : undefined;

// Bahasa yang belum diisi memakai bahasa satunya.
const toText = (t?: RawText): Text => ({ en: t?.en || t?.id || '', id: t?.id || t?.en || '' });
const some = <T,>(list: (T | undefined)[]) => list.filter((x): x is T => x !== undefined);

// Foto dari kamera diperkecil dulu di Sanity, lalu dioptimalkan Next.js seperti foto lain.
const toPhoto = (p?: RawPhoto | null): Photo | undefined => (p?.src && p.w && p.h ? { src: `${p.src}?w=2000&fit=max`, w: p.w, h: p.h, alt: toText(p.alt), caption: toText(p.caption) } : undefined);

const toEvent = (e: RawEvent): EvolveEvent | undefined => {
  const cover = toPhoto(e.cover);
  if (!e.vol || !e.title || !e.start || !e.end || !e.mall || !cover) return;
  return {
    slug: `vol-${e.vol}`,
    vol: e.vol,
    status: e.status && e.status in statusLabel ? (e.status as Status) : 'upcoming',
    categories: (e.categories ?? []).filter((c): c is Category => categories.some(({ id }) => id === c)),
    title: e.title,
    ...shortDate(e.start, e.end),
    start: e.start,
    end: e.end,
    venue: e.hall ? `${e.hall}, ${e.mall}` : e.mall,
    city: e.city ?? '',
    ...(e.hours?.en || e.hours?.id ? { hours: toText(e.hours) } : {}),
    ...(e.booths ? { booths: e.booths } : {}),
    summary: toText(e.summary),
    body: (e.body ?? []).map(toText),
    facts: (e.facts ?? []).map(({ label, value }): [Text, Text] => [toText(label), toText(value)]),
    cover,
    photos: some((e.photos ?? []).map(toPhoto)),
  };
};

/** Denah dari CMS per edisi. Yang belum lengkap dilewati, jadi edisi itu memakai denah di kode atau tampil tanpa denah. */
const toPlans = (maps: RawMap[]) => {
  const plans = new Map<number, Plan>();
  for (const { vol, plan: raw } of maps) {
    if (!vol || !raw || plans.has(vol)) continue;
    const plan = toPlan(raw), wrong = problem(plan);
    if (wrong) console.warn(`Denah Vol. ${vol} di CMS dilewati. ${wrong}.`);
    else plans.set(vol, plan);
  }
  return plans;
};

function toContent({ events: list, maps, home }: Raw): Content {
  const plans = toPlans(maps ?? []);
  const withPlan = (e: EvolveEvent): EvolveEvent => (plans.has(e.vol) ? { ...e, plan: plans.get(e.vol) } : e);
  const found = some(list.map(toEvent)).filter((e, i, all) => all.findIndex((x) => x.vol === e.vol) === i).map(withPlan);
  // Halaman menghitung dari edisi yang sudah selesai dan membuka denah 3D, jadi keduanya harus ada.
  const ready = found.some((e) => e.status === 'completed' && e.booths) && mapped(found).length > 0;
  const photos = some((home?.photos ?? []).map(toPhoto));
  return { ...builtIn, events: ready ? found : events.map(withPlan), ...(photos.length === gallery.length && { gallery: photos, galleryNote: toText(home?.note) }) };
}

/** Event, denah, dan foto beranda untuk semua halaman: dari CMS kalau ada, kalau tidak dari kode. */
export const getContent = cache(async (): Promise<Content> => {
  if (!client) return builtIn;
  try {
    return toContent(await client.fetch<Raw>(query, {}, { next: { revalidate: FRESH }, signal: AbortSignal.timeout(10_000) }));
  } catch (error) {
    // Di situs yang sudah jalan, error ini membuat Next.js tetap menampilkan halaman terakhir yang berhasil, bukan data lama.
    if (process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;
    console.error('CMS tidak bisa dibaca, memakai data di lib/events.ts.', error);
    return builtIn;
  }
});
