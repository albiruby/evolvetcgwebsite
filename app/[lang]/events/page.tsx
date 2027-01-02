import { EventList } from '@/components/event-list';
import { Page, PageHead } from '@/components/page';
import { getContent } from '@/lib/content';
import { capital, count, editions, join, mallOf, monthOf, range } from '@/lib/editions';
import { getLang, meta, type LangProps } from '@/lib/i18n';
import { contact } from '@/lib/site';

export async function generateMetadata({ params }: LangProps) {
  const lang = await getLang(params);
  const { events } = await getContent();
  const newest = events[0];
  const where = join(editions(events).malls, lang);
  return meta(lang, '/events', lang === 'en' ? 'Events' : 'Event', lang === 'en' ? `Every edition of Evolve Collectiverse at ${where}, including Vol. ${newest.vol} in ${monthOf(newest.start, lang)}.` : `Semua edisi Evolve Collectiverse di ${where}, termasuk Vol. ${newest.vol} di ${monthOf(newest.start, lang)}.`);
}

export default async function EventsPage({ params }: LangProps) {
  const lang = await getLang(params);
  const en = lang === 'en';
  const { events } = await getContent();
  const { done, next } = editions(events);
  const total = capital(count(done.length, lang));
  const title = next ? (en ? `${total} events done, Vol.\u00a0${next.vol} is next` : `${total} event selesai, berikutnya Vol.\u00a0${next.vol}`) : en ? `${total} events done` : `${total} event selesai`;
  return (
    <Page>
      <PageHead title={title}>
        {next && (en ? `Vol. ${next.vol} runs ${range(next, lang)} at ${mallOf(next)}. ` : `Vol. ${next.vol} digelar ${range(next, lang)} di ${mallOf(next)}. `)}
        {en ? 'Open any edition for the details.' : 'Buka tiap edisi buat lihat detailnya.'}
      </PageHead>
      <div className="wrap list-page">
        <EventList events={events} lang={lang} heading="h2" detailed />
        <p className="next">{en ? 'New dates are announced on Instagram, ' : 'Jadwal baru diumumkan di Instagram, '}<a href={contact.instagram} target="_blank" rel="noopener">{contact.handle}</a>.</p>
      </div>
    </Page>
  );
}
