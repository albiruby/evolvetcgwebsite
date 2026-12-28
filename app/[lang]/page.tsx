import Image from 'next/image';
import Link from 'next/link';
import { Bento } from '@/components/bento';
import { EventList } from '@/components/event-list';
import { HeroPhoto } from '@/components/hero-photo';
import { Page } from '@/components/page';
import { Partners } from '@/components/partners';
import { events, gallery, statusLabel } from '@/lib/events';
import { getLang, href, meta, type LangProps } from '@/lib/i18n';
import { contact } from '@/lib/site';

export async function generateMetadata({ params }: LangProps) {
  const lang = await getLang(params);
  return meta(lang, '/', undefined, lang === 'en' ? 'Evolve is an event organizer from Tangerang. We run Evolve Collectiverse, a trading card and hobby bazaar held in two malls, four times so far.' : 'Evolve adalah event organizer dari Tangerang. Kami penyelenggara Evolve Collectiverse, bazaar kartu dan hobi yang sudah empat kali digelar di dua mall.');
}

const names = ['Living World Alam Sutera', 'Summarecon Mall Serpong', 'Hobby Headquarter Indonesia', 'Orang Tua Group', 'Si Juki', 'DegensiOtter'];

export default async function Home({ params }: LangProps) {
  const lang = await getLang(params);
  const en = lang === 'en';
  const latest = events[0];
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
          <h1><span><span>{en ? 'We fill' : 'Kami bikin'}</span></span> <span><span>{en ? 'the atrium' : 'atrium ramai'}</span></span></h1>
          <div className="hero-low">
            <p>{en ? 'Evolve is an event organizer from Tangerang. Since July 2026 we have run four editions of Evolve Collectiverse in two malls.' : 'Evolve adalah event organizer dari Tangerang. Sejak Juli 2026, kami sudah menggelar empat edisi Evolve Collectiverse di dua mall.'}</p>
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

      <div className="ticker" aria-hidden="true"><p>{[...names, ...names].map((n, i) => <span key={i}>{n}</span>)}</p></div>

      <section className="block wrap">
        <div className="split-head">
          <h2>{en ? 'What’s on' : 'Agenda event'}</h2>
          <p>{en ? 'Vol. 5 is next: 15 to 17 January 2027 at Living World Alam Sutera. Updates go up on Instagram, ' : 'Berikutnya Vol. 5: 15 sampai 17 Januari 2027 di Living World Alam Sutera. Kabar terbarunya ada di Instagram, '}<a href={contact.instagram} target="_blank" rel="noopener">{contact.handle}</a>.</p>
        </div>
        <EventList lang={lang} />
      </section>

      <section className="venue-band">
        <div className="wrap floor-peek">
          <Link href={href(lang, '/venue')} tabIndex={-1} aria-hidden="true">
            <Image src="/img/venue-vol5-3d.webp" width={1600} height={1071} sizes="(min-width: 60rem) 62vw, 100vw" alt="" />
          </Link>
          <div>
            <h2>{en ? 'Walk the Vol.\u00a05 floor' : 'Keliling lantai Vol.\u00a05'}</h2>
            <p>{en ? 'The East Atrium at Living World Alam Sutera in 3D: the gate, the escalators, and all 30 booths. Walk in before the doors open.' : 'East Atrium Living World Alam Sutera dalam 3D: gate, eskalator, dan ke-30 booth-nya. Bisa dijelajahi sebelum acaranya buka.'}</p>
            <Link className="btn" href={href(lang, '/venue')}>{en ? 'Walk the floor' : 'Keliling venue'}</Link>
          </div>
        </div>
      </section>

      <section className="scale">
        <div className="wrap">
          <h2>{en ? 'Four editions in five months, and the floor kept growing' : 'Empat edisi dalam lima bulan, dan lantainya makin penuh'}</h2>
          {/* Dihitung dari tanggal, lokasi, dan kapasitas di lib/events.ts */}
          <dl>
            <div><dt>{en ? 'editions completed' : 'edisi selesai digelar'}</dt><dd>4</dd></div>
            <div><dt>{en ? 'days open to the public' : 'hari buka untuk umum'}</dt><dd>13</dd></div>
            <div><dt>{en ? 'malls, two editions each' : 'mall, masing-masing dua edisi'}</dt><dd>2</dd></div>
            <div><dt>{en ? 'booths planned at Vol. 4, up from 29 at Vol. 2' : 'booth di denah Vol. 4, naik dari 29 di Vol. 2'}</dt><dd>46</dd></div>
          </dl>
          <h3>{en ? 'Brands and venues we have worked with' : 'Brand dan venue yang pernah bareng kami'}</h3>
          <Partners lang={lang} />
        </div>
      </section>

      <section className="block wrap">
        <div className="split-head">
          <h2>{en ? 'On the ground' : 'Di lokasi'}</h2>
          <p>{en ? 'Photos from Vol. 1 and Vol. 2 at Living World Alam Sutera.' : 'Foto dari Vol. 1 dan Vol. 2 di Living World Alam Sutera.'}</p>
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
