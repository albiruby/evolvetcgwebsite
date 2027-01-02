import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/content';
import { href, langs } from '@/lib/i18n';
import { pages, siteUrl } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { events } = await getContent();
  const paths = ['/', ...pages.map((p) => p.href), ...events.map((e) => `/events/${e.slug}`)];
  return paths.flatMap((path) => langs.map((lang) => ({ url: siteUrl + href(lang, path), alternates: { languages: { en: siteUrl + path, id: siteUrl + href('id', path) } } })));
}
