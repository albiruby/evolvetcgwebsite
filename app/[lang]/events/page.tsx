import { EventList } from '@/components/event-list';
import { Page, PageHead } from '@/components/page';
import { getLang, meta, type LangProps } from '@/lib/i18n';
import { contact } from '@/lib/site';

export async function generateMetadata({ params }: LangProps) {
  const lang = await getLang(params);
  return meta(lang, '/events', lang === 'en' ? 'Events' : 'Event', lang === 'en' ? 'All four editions of Evolve Collectiverse at Living World Alam Sutera and Summarecon Mall Serpong in 2026.' : 'Empat edisi Evolve Collectiverse di Living World Alam Sutera dan Summarecon Mall Serpong sepanjang 2026.');
}

export default async function EventsPage({ params }: LangProps) {
  const lang = await getLang(params);
  const en = lang === 'en';
  return (
    <Page>
      <PageHead title={en ? 'Four events in five months' : 'Empat event dalam lima bulan'}>{en ? 'Two at Living World Alam Sutera, two at Summarecon Mall Serpong. Open any edition for the details.' : 'Dua di Living World Alam Sutera, dua di Summarecon Mall Serpong. Buka tiap edisi buat lihat detailnya.'}</PageHead>
      <div className="wrap list-page">
        <EventList lang={lang} heading="h2" detailed />
        <p className="next">{en ? 'New dates are announced on Instagram, ' : 'Jadwal baru diumumkan di Instagram, '}<a href={contact.instagram} target="_blank" rel="noopener">{contact.handle}</a>.</p>
      </div>
    </Page>
  );
}
