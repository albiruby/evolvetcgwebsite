import { EventList } from '@/components/event-list';
import { Page, PageHead } from '@/components/page';
import { getLang, meta, type LangProps } from '@/lib/i18n';
import { contact } from '@/lib/site';

export async function generateMetadata({ params }: LangProps) {
  const lang = await getLang(params);
  return meta(lang, '/events', lang === 'en' ? 'Events' : 'Event', lang === 'en' ? 'Every edition of Evolve Collectiverse at Living World Alam Sutera and Summarecon Mall Serpong, including Vol. 5 in January 2027.' : 'Semua edisi Evolve Collectiverse di Living World Alam Sutera dan Summarecon Mall Serpong, termasuk Vol. 5 di Januari 2027.');
}

export default async function EventsPage({ params }: LangProps) {
  const lang = await getLang(params);
  const en = lang === 'en';
  return (
    <Page>
      <PageHead title={en ? 'Four events done, Vol.\u00a05 is next' : 'Empat event selesai, berikutnya Vol.\u00a05'}>{en ? 'Vol. 5 runs 15 to 17 January 2027 at Living World Alam Sutera. Open any edition for the details.' : 'Vol. 5 digelar 15 sampai 17 Januari 2027 di Living World Alam Sutera. Buka tiap edisi buat lihat detailnya.'}</PageHead>
      <div className="wrap list-page">
        <EventList lang={lang} heading="h2" detailed />
        <p className="next">{en ? 'New dates are announced on Instagram, ' : 'Jadwal baru diumumkan di Instagram, '}<a href={contact.instagram} target="_blank" rel="noopener">{contact.handle}</a>.</p>
      </div>
    </Page>
  );
}
