import Link from 'next/link';
import { Jobs } from '@/components/jobs';
import { Page, PageHead } from '@/components/page';
import { getLang, href, meta, type LangProps } from '@/lib/i18n';

export async function generateMetadata({ params }: LangProps) {
  const lang = await getLang(params);
  return meta(lang, '/services', lang === 'en' ? 'Services' : 'Layanan', lang === 'en' ? 'Venue, tenants, design, programme, and promotion: what Evolve takes care of when running a bazaar or community event.' : 'Venue, tenant, desain, isi acara, dan promosi. Yang diurus Evolve saat menggelar bazaar dan event komunitas.');
}

export default async function ServicesPage({ params }: LangProps) {
  const lang = await getLang(params);
  const en = lang === 'en';
  return (
    <Page>
      <PageHead title={en ? 'One team, from floor plan to load-out' : 'Satu tim, dari denah sampai bongkar'}>{en ? 'We started with trading cards. The same crew and process work for bazaars, festivals, and brand activations.' : 'Kami mulai dari trading card. Tim dan cara kerja yang sama bisa dipakai buat bazaar, festival, dan aktivasi brand.'}</PageHead>
      <Jobs lang={lang} />
      <div className="closer"><div className="wrap">
        <h2>{en ? 'Have a date and a space?' : 'Sudah punya tanggal dan tempat?'}</h2>
        <Link className="btn btn-main" href={href(lang, '/partner?as=brand')}>{en ? 'Plan an event with us' : 'Bikin event bareng kami'}</Link>
      </div></div>
    </Page>
  );
}
