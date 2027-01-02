import Link from 'next/link';
import { Page } from '@/components/page';
import { VenueSection } from '@/components/venue';
import { getContent } from '@/lib/content';
import { editions, join, placeOf } from '@/lib/editions';
import { getLang, href, meta, type LangProps } from '@/lib/i18n';
import { mapped } from '@/lib/venue';

export async function generateMetadata({ params }: LangProps) {
  const lang = await getLang(params);
  const floors = join(mapped((await getContent()).events).map(({ vol, event }) => (lang === 'en' ? `the ${placeOf(event, lang)} for Vol. ${vol}` : `${placeOf(event, lang)} untuk Vol. ${vol}`)), lang);
  return meta(lang, '/venue', 'Venue', lang === 'en' ? `Walk the Evolve Collectiverse floor in 3D: ${floors}.` : `Keliling lantai Evolve Collectiverse dalam 3D: ${floors}.`);
}

export default async function VenuePage({ params }: LangProps) {
  const lang = await getLang(params);
  const en = lang === 'en';
  const { events } = await getContent();
  const { next } = editions(events);
  const at = next ? `Vol.\u00a0${next.vol}` : en ? 'the next one' : 'event berikutnya';
  return (
    <Page>
      <VenueSection events={events} lang={lang} page />
      <div className="closer"><div className="wrap">
        <h2>{en ? `Want a table at ${at}?` : `Mau buka meja di ${at}?`}</h2>
        <Link className="btn btn-main" href={href(lang, '/partner?as=tenant')}>{en ? 'Get a booth' : 'Buka booth'}</Link>
      </div></div>
    </Page>
  );
}
