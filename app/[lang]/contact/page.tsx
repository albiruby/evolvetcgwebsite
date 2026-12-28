import { Cat } from '@/components/cat';
import { Copy } from '@/components/copy';
import { Page } from '@/components/page';
import { getLang, meta, type LangProps } from '@/lib/i18n';
import { contact, wa } from '@/lib/site';

export async function generateMetadata({ params }: LangProps) {
  const lang = await getLang(params);
  return meta(lang, '/contact', lang === 'en' ? 'Contact' : 'Kontak', lang === 'en' ? 'Reach Evolve on WhatsApp, Instagram, or email about events, booths, and sponsorship.' : 'Hubungi Evolve lewat WhatsApp, Instagram, atau email untuk diskusi event, booth, dan sponsor.');
}

export default async function ContactPage({ params }: LangProps) {
  const lang = await getLang(params);
  const en = lang === 'en';
  return (
    <Page>
      <section className="contact wrap">
        <div>
          <h1>{en ? 'Got a space, a brand, or an idea?' : 'Punya tempat, brand, atau ide?'}</h1>
          <p>{en ? 'Send the date and the location. Jovan replies, and we work out the concept together.' : 'Kirim tanggal dan lokasinya. Jovan yang balas, lalu konsepnya kita susun bareng.'}</p>
          <a className="btn btn-main" href={wa(en ? "Hi Jovan, I'd like to talk about an event." : 'Halo Jovan, saya mau cerita rencana event.')} target="_blank" rel="noopener">{en ? 'Message Jovan on WhatsApp' : 'Chat Jovan di WhatsApp'}</a>
        </div>
        <div className="contact-side">
          <Cat lang={lang} />
          <address>
            <p><span>WhatsApp</span><a href={`tel:${contact.phoneIntl}`}>{contact.phone}</a><Copy lang={lang} text={contact.phone} what={en ? 'WhatsApp number' : 'nomor WhatsApp'} /></p>
            <p><span>Email</span><a href={`mailto:${contact.email}`}>{contact.email}</a><Copy lang={lang} text={contact.email} what={en ? 'email address' : 'alamat email'} /></p>
            <p><span>Instagram</span><a href={contact.instagram} target="_blank" rel="noopener">{contact.handle}</a></p>
          </address>
        </div>
      </section>
    </Page>
  );
}
