import Link from 'next/link';
import { Page } from '@/components/page';
import { VenueSection } from '@/components/venue';
import { getLang, href, meta, type LangProps } from '@/lib/i18n';

export async function generateMetadata({ params }: LangProps) {
  const lang = await getLang(params);
  return meta(lang, '/venue', 'Venue', lang === 'en' ? 'Walk the Evolve Collectiverse floor in 3D: the East Atrium at Living World Alam Sutera for Vol. 5 and the Circle Atrium at Summarecon Mall Serpong for Vol. 4.' : 'Keliling lantai Evolve Collectiverse dalam 3D: East Atrium Living World Alam Sutera untuk Vol. 5 dan Circle Atrium Summarecon Mall Serpong untuk Vol. 4.');
}

export default async function VenuePage({ params }: LangProps) {
  const lang = await getLang(params);
  const en = lang === 'en';
  return (
    <Page>
      <VenueSection lang={lang} page />
      <div className="closer"><div className="wrap">
        <h2>{en ? 'Want a table at Vol.\u00a05?' : 'Mau buka meja di Vol.\u00a05?'}</h2>
        <Link className="btn btn-main" href={href(lang, '/partner?as=tenant')}>{en ? 'Get a booth' : 'Buka booth'}</Link>
      </div></div>
    </Page>
  );
}
