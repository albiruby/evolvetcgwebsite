import { Suspense } from 'react';
import { Builder } from '@/components/builder';
import { Page, PageHead } from '@/components/page';
import { Partners } from '@/components/partners';
import { getLang, meta, type LangProps } from '@/lib/i18n';

export async function generateMetadata({ params }: LangProps) {
  const lang = await getLang(params);
  return meta(lang, '/partner', lang === 'en' ? 'Partner with us' : 'Kerja sama', lang === 'en' ? 'Book a booth, sponsor an edition, or plan an event with Evolve in Tangerang.' : 'Buka booth, jadi sponsor, atau bikin event bareng Evolve di Tangerang.');
}

export default async function PartnerPage({ params }: LangProps) {
  const lang = await getLang(params);
  const en = lang === 'en';
  return (
    <Page>
      <PageHead title={en ? 'Take a spot at the next one' : 'Ambil tempat di event berikutnya'}>{en ? 'Pick your role and add a name. We write the WhatsApp message, you press send.' : 'Pilih peran dan isi nama. Pesan WhatsApp-nya kami susun, kamu tinggal kirim.'}</PageHead>
      <Suspense><Builder lang={lang} /></Suspense>
      <section className="scale light"><div className="wrap">
        <h2>{en ? 'Brands and venues we have worked with' : 'Brand dan venue yang pernah bareng kami'}</h2>
        <Partners lang={lang} />
      </div></section>
    </Page>
  );
}
