import Image from 'next/image';
import Link from 'next/link';
import { Bento } from '@/components/bento';
import { HeroPhoto } from '@/components/hero-photo';
import { HeroTitle } from '@/components/hero-title';
import { Page } from '@/components/page';
import { Partners } from '@/components/partners';
import { getContent } from '@/lib/content';
import { capital, count, editions, monthOf, placeOf } from '@/lib/editions';
import { statusLabel } from '@/lib/events';
import { getLang, href, meta, type LangProps } from '@/lib/i18n';
import { mapped } from '@/lib/venue';

export async function generateMetadata({ params }: LangProps) {
  const lang = await getLang(params);
  const { done, doneMalls } = editions((await getContent()).events);
  return meta(lang, '/', undefined, lang === 'en' ? `Evolve is an event organizer from Tangerang. We run Evolve Collectiverse, a trading card and hobby bazaar held in ${count(doneMalls.length, lang)} malls, ${count(done.length, lang)} times so far.` : `Evolve adalah event organizer dari Tangerang. Kami penyelenggara Evolve Collectiverse, bazaar kartu dan hobi yang sudah ${count(done.length, lang)} kali digelar di ${count(doneMalls.length, lang)} mall.`);
}

export default async function Home({ params }: LangProps) {
  const lang = await getLang(params);
  const en = lang === 'en';
  const { events, gallery, galleryNote } = await getContent();
  const { done, doneMalls, firstSized, growing, largest, openDays, perMall, spanMonths } = editions(events);
  const latest = events[0];
  const n = (x: number) => count(x, lang);
  const floor = mapped(events).find((m) => m.map.peek);
  const peek = floor?.map.peek;
  const paths = [
    { id: 'visit', title: en ? 'I want to visit' : 'Mau datang', text: en ? 'See what each edition had on the floor. New dates go up on Instagram first.' : 'Lihat isi tiap edisi. Jadwal baru muncul duluan di Instagram.', cta: en ? 'Explore events' : 'Lihat semua event', to: '/events' },
    { id: 'sell', title: en ? 'I want to sell' : 'Mau jualan', text: en ? 'Cards, diecast, blind boxes, or figures. One table in the middle of the mall.' : 'Kartu, diecast, blind box, atau figure. Satu meja di tengah mall.', cta: en ? 'Get a booth' : 'Buka booth', to: '/partner?as=tenant' },
    { id: 'host', title: en ? 'I have a space or a brand' : 'Punya tempat atau brand', text: en ? 'Tell us the date and the place. We bring the concept, the tenants, and the crew.' : 'Kasih tahu tanggal dan tempatnya. Konsep, tenant, dan kru dari kami.', cta: en ? 'Collaborate' : 'Ajak kerja sama', to: '/partner?as=brand' },
  ];
  return (
    <Page>
      <section className="hero">
        <HeroPhoto alt={en ? 'Visitors packed around the card tables in a mall atrium at Evolve Collectiverse Vol. 1' : 'Pengunjung memadati meja-meja kartu di atrium mall saat Evolve Collectiverse Vol. 1'} />
        <div className="hero-in">
          <HeroTitle lines={en ? ['We fill', 'the atrium'] : ['Kami bikin', 'atrium ramai']} />
          <div className="hero-low">
            <p>{en ? `Evolve is an event organizer from Tangerang. Since ${monthOf(done[0].start, lang)} we have run ${n(done.length)} editions of Evolve Collectiverse in ${n(doneMalls.length)} malls.` : `Evolve adalah event organizer dari Tangerang. Sejak ${monthOf(done[0].start, lang)}, kami sudah menggelar ${n(done.length)} edisi Evolve Collectiverse di ${n(doneMalls.length)} mall.`}</p>
            <p className="acts">
              <Link className="btn btn-main" href={href(lang, '/partner?as=brand')}>{en ? 'Partner with us' : 'Kerja sama dengan kami'}</Link>
              <Link className="btn btn-ghost" href={href(lang, '/events')}>{en ? 'Explore events' : 'Lihat event'}</Link>
            </p>
          </div>
          <Link className="latest" href={href(lang, `/events/${latest.slug}`)} transitionTypes={['nav-forward']}>
            <Image src={latest.cover.src} width={latest.cover.w} height={latest.cover.h} sizes="9rem" loading="eager" fetchPriority="low" alt="" />
            <span>
              <span className="mono">{latest.status === 'completed' ? (en ? 'Latest edition' : 'Edisi terbaru') : en ? 'Up next' : 'Berikutnya'}</span>
              <strong>{latest.title}</strong>
              <span>{latest.days[lang]} {latest.month[lang]}, {latest.venue}</span>
              <span className="pill status">{statusLabel[latest.status][lang]}</span>
            </span>
          </Link>
        </div>
      </section>

      <section className="block wrap">
        <div className="agenda-head">
          <h2>{en ? 'What’s on' : 'Agenda event'}</h2>
          <Link href={href(lang, '/events')}>{en ? 'See all events' : 'Lihat semua event'}</Link>
        </div>
        <ul className="agenda">
          {events.map((e) => (
            <li key={e.slug}>
              <Link href={href(lang, `/events/${e.slug}`)} transitionTypes={['nav-forward']}>
                <p className="when">{e.days[lang]} {e.month[lang]}</p>
                <h3>{e.title}</h3>
                <p className="where">{e.venue}</p>
                {e.status !== 'completed' && <span className="pill status">{statusLabel[e.status][lang]}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {floor && peek && (
        <section className="venue-band">
          <div className="wrap floor-peek">
            <Link href={href(lang, '/venue')} tabIndex={-1} aria-hidden="true">
              <Image src={peek.src} width={peek.w} height={peek.h} sizes="(min-width: 60rem) 62vw, 100vw" alt="" />
            </Link>
            <div>
              <h2>{en ? `Walk the Vol.\u00a0${floor.vol} floor` : `Keliling lantai Vol.\u00a0${floor.vol}`}</h2>
              <p>
                {en ? `The ${placeOf(floor.event, lang)} in 3D: ${peek.sights.en}, and all ${floor.event.booths ?? floor.map.booths.length} booths.` : `${placeOf(floor.event, lang)} dalam 3D: ${peek.sights.id}, dan ke-${floor.event.booths ?? floor.map.booths.length} booth-nya.`}{' '}
                {floor.event.status === 'completed' ? (en ? 'Walk in any time.' : 'Bisa dijelajahi kapan saja.') : en ? 'Walk in before the doors open.' : 'Bisa dijelajahi sebelum acaranya buka.'}
              </p>
              <Link className="btn" href={href(lang, '/venue')}>{en ? 'Walk the floor' : 'Keliling venue'}</Link>
            </div>
          </div>
        </section>
      )}

      <section className="scale">
        <div className="wrap">
          <h2>{en ? `${capital(n(done.length))} editions in ${n(spanMonths)} months${growing ? ', and the floor kept growing' : ''}` : `${capital(n(done.length))} edisi dalam ${n(spanMonths)} bulan${growing ? ', dan lantainya makin penuh' : ''}`}</h2>
          {/* Dihitung di lib/editions.ts dari tanggal, lokasi, dan kapasitas di lib/events.ts */}
          <dl>
            <div><dt>{en ? 'editions completed' : 'edisi selesai digelar'}</dt><dd>{done.length}</dd></div>
            <div><dt>{en ? 'days open to the public' : 'hari buka untuk umum'}</dt><dd>{openDays}</dd></div>
            <div><dt>{en ? 'malls' : 'mall'}{perMall && (en ? `, ${n(perMall)} editions each` : `, masing-masing ${n(perMall)} edisi`)}</dt><dd>{doneMalls.length}</dd></div>
            <div><dt>{en ? `booths planned at Vol. ${largest.vol}, up from ${firstSized.booths} at Vol. ${firstSized.vol}` : `booth di denah Vol. ${largest.vol}, naik dari ${firstSized.booths} di Vol. ${firstSized.vol}`}</dt><dd>{largest.booths}</dd></div>
          </dl>
          <h3>{en ? 'Brands and venues we have worked with' : 'Brand dan venue yang pernah bareng kami'}</h3>
          <Partners lang={lang} />
        </div>
      </section>

      <section className="block wrap">
        <div className="split-head">
          <h2>{en ? 'On the ground' : 'Di lokasi'}</h2>
          <p>{galleryNote[lang]}</p>
        </div>
        <Bento photos={gallery} lang={lang} label={en ? 'Event photos' : 'Foto event'} />
      </section>

      <section className="paths" aria-labelledby="paths-title">
        <h2 className="sr" id="paths-title">{en ? 'Choose your way in' : 'Pilih jalurmu'}</h2>
        {paths.map((p) => (
          <Link key={p.id} className={`path ${p.id}`} href={href(lang, p.to)}>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
            <span className="btn">{p.cta}</span>
          </Link>
        ))}
      </section>
    </Page>
  );
}
