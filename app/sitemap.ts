import type { MetadataRoute } from 'next';
import { events } from '@/lib/events';
import { href, langs } from '@/lib/i18n';
import { pages, siteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', ...pages.map((p) => p.href), '/partner', ...events.map((e) => `/events/${e.slug}`)];
  return paths.flatMap((path) => langs.map((lang) => ({ url: siteUrl + href(lang, path), alternates: { languages: { en: siteUrl + path, id: siteUrl + href('id', path) } } })));
}
