import type { Metadata } from 'next';

export const langs = ['en', 'id'] as const;
export type Lang = (typeof langs)[number];
export type Text = Record<Lang, string>;
export type LangProps = { params: Promise<{ lang: string }> };

export const asLang = (s: string): Lang => (s === 'id' ? 'id' : 'en');
export const getLang = async (params: LangProps['params']) => asLang((await params).lang);
export const href = (lang: Lang, path: string) => (lang === 'en' ? path : path === '/' ? '/id' : `/id${path}`);

export function meta(lang: Lang, path: string, title: string | undefined, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: href(lang, path), languages: { en: href('en', path), id: href('id', path), 'x-default': href('en', path) } },
  };
}
