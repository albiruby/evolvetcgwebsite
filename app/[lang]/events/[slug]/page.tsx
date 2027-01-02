import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Bento } from '@/components/bento';
import { Tag } from '@/components/event-list';
import { Page } from '@/components/page';
import { VenueSection } from '@/components/venue';
import { Poster } from '@/components/viewer';
import { getContent } from '@/lib/content';
import { statusLabel } from '@/lib/events';
import { asLang, href, meta } from '@/lib/i18n';
import { siteUrl } from '@/lib/site';
import { mapped } from '@/lib/venue';

type Props = { params: Promise<{ lang: string; slug: string }> };

// Edisi baru dari CMS langsung punya halaman tanpa build ulang.
export const dynamicParams = true;
export const generateStaticParams = async () => (await getContent()).events.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, lang: l } = await params;
  const lang = asLang(l);
  const e = (await getContent()).events.find((x) => x.slug === slug);
  return e ? meta(lang, `/events/${slug}`, `${e.title}, Vol. ${e.vol}`, `${e.days[lang]} ${e.month[lang]}, ${e.venue}. ${e.summary[lang]}`) : {};
}

export default async function EventDetail({ params }: Props) {
  const { slug, lang: l } = await params;
  const lang = asLang(l);
  const en = lang === 'en';
  const { events } = await getContent();
  const i = events.findIndex((e) => e.slug === slug);
  const event = events[i];
  if (!event) notFound();
  const older = events[i + 1];
  const newer = events[i - 1];
  const map = mapped(events).find((m) => m.vol === event.vol);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `Evolve Collectiverse Vol. ${event.vol}: ${event.title}`,
    startDate: event.start,
    endDate: event.end,
    image: new URL(event.cover.src, siteUrl).href,
    location: { '@type': 'Place', name: event.venue, address: event.city },
    organizer: { '@id': `${siteUrl}/#evolve` },
  };

  return (
    <Page>
      <article className="detail wrap">
        <div>
          <p className="back"><Link href={href(lang, '/events')} transitionTypes={['nav-back']}>{en ? 'All events' : 'Semua event'}</Link></p>
          <p className="tags">{event.categories.map((c) => <Tag key={c} id={c} lang={lang} />)}<span className="pill status">{statusLabel[event.status][lang]}</span></p>
          <h1>{event.title}</h1>
          {event.body.map((t, n) => <p className={n ? 'para' : 'para first'} key={n}>{t[lang]}</p>)}
          <dl>
            <div><dt>{en ? 'Edition' : 'Edisi'}</dt><dd>Evolve Collectiverse Vol.&nbsp;{event.vol}</dd></div>
            <div><dt>{en ? 'Date' : 'Tanggal'}</dt><dd>{event.days[lang]} {event.month[lang]}</dd></div>
            <div><dt>{en ? 'Venue' : 'Lokasi'}</dt><dd>{event.venue}</dd></div>
            {event.hours && <div><dt>{en ? 'Hours' : 'Jam buka'}</dt><dd>{event.hours[lang]}</dd></div>}
            {event.booths && <div><dt>{en ? 'Capacity' : 'Kapasitas'}</dt><dd>{event.booths} {en ? 'booths' : 'booth'}</dd></div>}
            {event.facts.map(([k, v], n) => <div key={n}><dt>{k[lang]}</dt><dd>{v[lang]}</dd></div>)}
          </dl>
        </div>
        <div className="detail-pic"><Poster photo={event.cover} name={`poster-${slug}`} lang={lang} sizes="(min-width: 60rem) 34rem, 100vw" /></div>
      </article>
      {map && <VenueSection events={events} lang={lang} only={map.vol} />}
      {event.photos.length > 0 && (
        <section className="block wrap">
          <div className="split-head"><h2>{en ? 'Photos' : 'Foto'}</h2></div>
          <Bento photos={event.photos} lang={lang} label={en ? `Photos from Vol. ${event.vol}` : `Foto Vol. ${event.vol}`} />
        </section>
      )}
      <nav className="pager wrap" aria-label={en ? 'Other events' : 'Pindah event'}>
        {older ? <Link href={href(lang, `/events/${older.slug}`)} rel="prev" transitionTypes={['nav-back']}><span>{en ? 'Previous edition' : 'Edisi sebelumnya'}</span>{older.title}</Link> : <span />}
        {newer ? <Link className="to-newer" href={href(lang, `/events/${newer.slug}`)} rel="next" transitionTypes={['nav-forward']}><span>{en ? 'Next edition' : 'Edisi berikutnya'}</span>{newer.title}</Link> : <span />}
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </Page>
  );
}
