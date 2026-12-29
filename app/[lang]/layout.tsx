import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import localFont from 'next/font/local';
import Link from 'next/link';
import { Header } from '@/components/header';
import { asLang, href, langs, type LangProps } from '@/lib/i18n';
import { contact, pages, siteUrl } from '@/lib/site';
import '../globals.css';

// Jersey 15 (lisensi OFL), huruf piksel khusus judul. Hurufnya kecil, jadi diperbesar 130% supaya setinggi teks sekitarnya.
// Hanya ada satu ketebalan; rentang 400-900 mencegah browser menebalkannya secara paksa.
const display = localFont({ src: '../fonts/jersey-15.woff2', weight: '400 900', declarations: [{ prop: 'size-adjust', value: '130%' }], variable: '--font-display' });
const body = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-body' });

export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: lang === 'en' ? 'Evolve | Event organizer in Tangerang, Indonesia' : 'Evolve | Event organizer di Tangerang', template: '%s | Evolve' },
    openGraph: { type: 'website', locale: lang === 'en' ? 'en_US' : 'id_ID', siteName: 'Evolve TCG EO', images: [{ url: '/img/og.jpg', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image' },
    icons: { icon: '/img/favicon.png' },
  };
}

export const viewport: Viewport = { themeColor: '#F4F4F0' };

const org = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${siteUrl}/#evolve`,
  name: 'Evolve TCG EO',
  url: siteUrl,
  logo: `${siteUrl}/img/logo.webp`,
  slogan: 'Where Collectors Meet, Trade, and Communities Grow',
  foundingDate: '2026',
  email: contact.email,
  telephone: contact.phoneIntl,
  areaServed: 'Tangerang',
  sameAs: [contact.instagram],
};

export default async function RootLayout({ children, params }: LangProps & { children: React.ReactNode }) {
  const lang = asLang((await params).lang);
  return (
    <html lang={lang} className={`${display.variable} ${body.variable}`}>
      <body>
        <noscript><style>{'.menu{display:flex!important;position:static!important;flex-direction:row!important;flex-wrap:wrap;padding:0 0 1rem!important;border:0!important}.menu a{font-size:1rem!important;min-height:2.75rem!important}.fold{grid-template-rows:1fr!important}.fold>div{visibility:visible!important}.menu-btn{display:none!important}.top-in{flex-wrap:wrap}'}</style></noscript>
        <a className="skip" href="#main">{lang === 'en' ? 'Skip to content' : 'Langsung ke isi'}</a>
        <Header lang={lang} />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="foot">
          <div className="wrap">
            <p className="foot-line" lang="en">Where collectors meet, trade, and communities grow.</p>
            <div className="foot-in">
              <p>Evolve TCG EO, Tangerang. 2026.</p>
              <nav aria-label={lang === 'en' ? 'Footer menu' : 'Menu bawah'}>
                {[...pages, { href: '/partner', label: { en: 'Partner with us', id: 'Kerja sama' } }].map((p) => <Link key={p.href} href={href(lang, p.href)}>{p.label[lang]}</Link>)}
                <a href={contact.instagram} target="_blank" rel="noopener">{contact.handle}</a>
              </nav>
            </div>
          </div>
        </footer>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  );
}
