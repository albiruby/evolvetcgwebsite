import type { Text } from './i18n';

// Kalau nanti pakai domain sendiri, isi NEXT_PUBLIC_SITE_URL di Vercel.
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NODE_ENV === 'production' ? 'https://evolvetcgwebsite.vercel.app' : 'http://localhost:3000');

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
  { href: '/partner', label: { en: 'Partners', id: 'Partner' } },
  { href: '/about', label: { en: 'About', id: 'Tentang' } },
  { href: '/contact', label: { en: 'Contact', id: 'Kontak' } },
];

export const partners: { src: string; w: number; h: number; name: string; kind: 'sponsor' | 'venue'; role: Text; vols: number[] }[] = [
  { src: '/img/mitra-hobby-headquarter.webp', w: 420, h: 156, name: 'Hobby Headquarter Indonesia', kind: 'sponsor', role: { en: 'Sponsor', id: 'Sponsor' }, vols: [2] },
  { src: '/img/mitra-orang-tua.webp', w: 420, h: 227, name: 'Orang Tua Group', kind: 'sponsor', role: { en: 'Supporter', id: 'Dukungan' }, vols: [4] },
  { src: '/img/mitra-crystalline.webp', w: 284, h: 284, name: 'Crystalline', kind: 'sponsor', role: { en: 'Tenant water', id: 'Air minum tenant' }, vols: [4] },
  { src: '/img/mitra-living-world.webp', w: 768, h: 396, name: 'Living World Alam Sutera', kind: 'venue', role: { en: 'Venue', id: 'Venue' }, vols: [1, 2] },
  { src: '/img/mitra-summarecon-mall-serpong.webp', w: 558, h: 330, name: 'Summarecon Mall Serpong', kind: 'venue', role: { en: 'Venue', id: 'Venue' }, vols: [3, 4] },
];
