import Image from 'next/image';
import { Lit } from '@/components/lit';
import { Page, PageHead } from '@/components/page';
import { getLang, meta, type LangProps } from '@/lib/i18n';

export async function generateMetadata({ params }: LangProps) {
  const lang = await getLang(params);
  return meta(lang, '/about', lang === 'en' ? 'About' : 'Tentang', lang === 'en' ? 'Evolve was founded in 2026 by collectors and active TCG players in Tangerang. Meet the team and what we stand for.' : 'Evolve didirikan pada 2026 oleh kolektor dan pemain aktif TCG di Tangerang. Kenalan dengan tim dan tujuan kami.');
}

const team = [
  ['jovan', 'Jovan Niclaus Kusuma'],
  ['felix', 'Felix Nolanda'],
  ['ibra', 'Ibra Ilman Maulana'],
  ['joven', 'Joven'],
  ['giulio', 'Giulio Redia Wirawardhana'],
];

const values = {
  en: ['Events are safe, comfortable, and tidy.', 'Collectors, players, vendors, and partners meet face to face.', 'Small businesses and local tenants get room to sell.', 'People new to the hobby can learn on the spot.'],
  id: ['Acaranya aman, nyaman, dan rapi.', 'Kolektor, pemain, vendor, dan mitra bisa ketemu langsung.', 'UMKM dan tenant lokal dapat ruang jualan.', 'Orang yang baru kenal hobinya bisa ikut belajar.'],
};

export default async function AboutPage({ params }: LangProps) {
  const lang = await getLang(params);
  const en = lang === 'en';
  return (
    <Page>
      <PageHead title={en ? 'Made by collectors' : 'Dibuat oleh kolektor'}>{en ? 'Evolve was founded in 2026 by collectors and active TCG players in Tangerang. We know what visitors look for because we look for it too.' : 'Evolve didirikan pada 2026 oleh kolektor dan pemain aktif TCG di Tangerang. Kami paham apa yang dicari pengunjung karena kami juga mencarinya.'}</PageHead>
      <ul className="people wrap">
        {team.map(([id, name]) => (
          <li key={id}>
            <div><Image src={`/img/tim-${id}.webp`} width={480} height={600} sizes="(min-width: 60rem) 18rem, 50vw" alt={en ? `Portrait of ${name}` : `Foto ${name}`} /></div>
            <p>{name}</p>
          </li>
        ))}
      </ul>
      <section className="statement"><div className="wrap">
        <Lit text={en ? 'Our goal is a healthy, lasting collectibles scene that anyone in Indonesia can join, starting in Tangerang. Cards came first. Diecast, blind boxes, and action figures belong here too.' : 'Tujuan kami: ekosistem collectibles yang sehat, berkelanjutan, dan mudah diakses semua kalangan di Indonesia, dimulai dari Tangerang. Awalnya kartu. Diecast, blind box, dan action figure juga punya tempat di sini.'} />
      </div></section>
      <section className="values wrap">
        <h2>{en ? 'What we hold every event to' : 'Pegangan kami di tiap event'}</h2>
        <ul>{values[lang].map((v) => <li key={v}>{v}</li>)}</ul>
      </section>
    </Page>
  );
}
