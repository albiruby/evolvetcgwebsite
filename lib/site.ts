import type { Text } from './i18n';

// TODO: isi NEXT_PUBLIC_SITE_URL dengan domain asli sebelum online
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const contact = {
  phone: '0895-1588-3369',
  phoneIntl: '+6289515883369',
  email: 'evolvetcgeo@gmail.com',
  instagram: 'https://www.instagram.com/evolvetcg.eo/',
  handle: '@evolvetcg.eo',
};

export const wa = (text: string) => `https://wa.me/${contact.phoneIntl.slice(1)}?text=${encodeURIComponent(text)}`;

export const pages: { href: string; label: Text }[] = [
  { href: '/events', label: { en: 'Events', id: 'Event' } },
  { href: '/venue', label: { en: 'Venue', id: 'Venue' } },
  { href: '/services', label: { en: 'Services', id: 'Layanan' } },
  { href: '/about', label: { en: 'About', id: 'Tentang' } },
  { href: '/contact', label: { en: 'Contact', id: 'Kontak' } },
];

export const partners: { src: string; w: number; h: number; name: string; role: Text }[] = [
  { src: '/img/mitra-hobby-headquarter.webp', w: 420, h: 156, name: 'Hobby Headquarter Indonesia', role: { en: 'Sponsor, Vol. 2', id: 'Sponsor Vol. 2' } },
  { src: '/img/mitra-orang-tua.webp', w: 420, h: 227, name: 'Orang Tua Group', role: { en: 'Supporter, Vol. 4', id: 'Dukungan Vol. 4' } },
  { src: '/img/mitra-crystalline.webp', w: 284, h: 284, name: 'Crystalline', role: { en: 'Tenant water, Vol. 4', id: 'Air minum tenant Vol. 4' } },
  { src: '/img/mitra-living-world.webp', w: 768, h: 396, name: 'Living World Alam Sutera', role: { en: 'Venue, Vol. 1 and 2', id: 'Venue Vol. 1 dan 2' } },
  { src: '/img/mitra-summarecon-mall-serpong.webp', w: 558, h: 330, name: 'Summarecon Mall Serpong', role: { en: 'Venue, Vol. 3 and 4', id: 'Venue Vol. 3 dan 4' } },
];
