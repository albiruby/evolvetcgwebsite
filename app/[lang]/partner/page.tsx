import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { Builder } from '@/components/builder';
import { Page, PageHead } from '@/components/page';
import { PartnerGroups } from '@/components/partners';
import { getContent } from '@/lib/content';
import { editions } from '@/lib/editions';
import { getLang, href, meta, type LangProps } from '@/lib/i18n';

export async function generateMetadata({ params }: LangProps) {
  const lang = await getLang(params);
  return meta(lang, '/partner', lang === 'en' ? 'Partner with us' : 'Kerja sama', lang === 'en' ? 'Book a booth, sponsor an edition, or plan an event with Evolve in Tangerang.' : 'Buka booth, jadi sponsor, atau bikin event bareng Evolve di Tangerang.');
}

export default async function PartnerPage({ params }: LangProps) {
  const lang = await getLang(params);
  const en = lang === 'en';
  const { record } = editions((await getContent()).events);
  const stories = [
    {
      vol: 2,
      src: '/img/vol2-sponsor.webp', w: 464, h: 832,
      alt: en ? 'The Hobby Headquarter banner in front of its card table at Vol. 2, with visitors around it' : 'Banner Hobby Headquarter di depan meja kartunya di Vol. 2, dikelilingi pengunjung',
      title: en ? 'Hobby Headquarter sponsored Vol.\u00a02' : 'Hobby Headquarter jadi sponsor Vol.\u00a02',
      text: en ? 'They ran a card table on the floor of the West Atrium. The banner next to it told visitors about their learn-to-play sessions and weekly tournament.' : 'Mereka buka meja kartu di tengah West Atrium. Banner di sebelahnya mengenalkan sesi belajar main dan turnamen mingguan mereka ke pengunjung.',
    },
    {
      vol: 4,
      src: '/img/poster-vol4.webp', w: 900, h: 1125,
      alt: en ? 'Vol. 4 poster with two cats in the snow in front of Summarecon Mall Serpong' : 'Poster Vol. 4 dengan dua kucing di salju di depan Summarecon Mall Serpong',
      title: en ? 'Orang Tua Group supported Vol.\u00a04' : 'Orang Tua Group mendukung Vol.\u00a04',
      text: en ? 'Their support came through two of their brands, Crystalline and Vita Jelly. Crystalline supplied the drinking water for tenants during our four-day edition.' : 'Dukungannya lewat dua brand mereka, Crystalline dan Vita Jelly. Crystalline menyediakan air minum buat para tenant selama edisi empat hari itu.',
    },
  ];
  return (
    <Page>
      <PageHead title={en ? 'Take a spot at the next one' : 'Ambil tempat di event berikutnya'}>{en ? 'Pick your role and add a name. We write the WhatsApp message, you press send.' : 'Pilih peran dan isi nama. Pesan WhatsApp-nya kami susun, kamu tinggal kirim.'}</PageHead>
      <Suspense><Builder lang={lang} record={record} /></Suspense>
      <section className="scale light"><div className="wrap">
        <h2>{en ? 'Brands and venues we have worked with' : 'Brand dan venue yang pernah bareng kami'}</h2>
        <PartnerGroups lang={lang} />
        <h2 className="stories-title">{en ? 'What they did with us' : 'Yang mereka lakukan bareng kami'}</h2>
        <div className="stories">
          {stories.map((s) => (
            <article key={s.vol}>
              <Image src={s.src} width={s.w} height={s.h} sizes="(min-width: 36rem) 16rem, 100vw" alt={s.alt} />
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <Link className="btn" href={href(lang, `/events/vol-${s.vol}`)}>{en ? `See Vol.\u00a0${s.vol}` : `Lihat Vol.\u00a0${s.vol}`}</Link>
              </div>
            </article>
          ))}
        </div>
      </div></section>
    </Page>
  );
}
