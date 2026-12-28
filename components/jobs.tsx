'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Lang, Text } from '@/lib/i18n';

const jobs: { title: Text; text: Text; src: string; w: number; h: number; alt: Text }[] = [
  { title: { en: 'Venue and mall liaison', id: 'Venue dan koordinasi mall' }, text: { en: 'Power, security, cleaning, and the load-in schedule. We settle them with the mall so tenants only have to set up.', id: 'Listrik, keamanan, kebersihan, sampai jadwal loading kami koordinasikan dengan pihak mall.' }, src: '/img/vol2-atrium.webp', w: 543, h: 960, alt: { en: 'Living World Alam Sutera atrium full of visitors at Vol. 2', id: 'Atrium Living World Alam Sutera penuh pengunjung saat Vol. 2' } },
  { title: { en: 'Tenant curation', id: 'Tenant' }, text: { en: 'We invite brands that fit, draw the floor plan, and prepare a sign for every table.', id: 'Kami ajak brand yang cocok, atur denahnya, dan siapkan signage di tiap meja.' }, src: '/img/vol2-booth.webp', w: 545, h: 960, alt: { en: 'Visitors looking at cards on a tenant table, Vol. 2', id: 'Pengunjung melihat kartu di meja tenant, Vol. 2' } },
  { title: { en: 'Event design', id: 'Desain acara' }, text: { en: 'Poster, gate, banners, and videotron share one theme, so people can spot the event from across the mall.', id: 'Poster, gate, banner, dan videotron dibuat satu tema, supaya event-nya dikenali dari jauh.' }, src: '/img/vol2-gate.webp', w: 504, h: 896, alt: { en: 'Evolve Collectiverse Vol. 2 gate', id: 'Gate Evolve Collectiverse Vol. 2' } },
  { title: { en: 'Programme', id: 'Isi acara' }, text: { en: 'Live auctions, stamp rallies, and learn-to-play sessions give visitors a reason to stay longer.', id: 'Live auction, stamp rally, dan sesi belajar main, supaya pengunjung punya alasan buat tinggal lebih lama.' }, src: '/img/poster-vol3.webp', w: 530, h: 665, alt: { en: "Collector's Auction poster, the main event of Vol. 3", id: "Poster Collector's Auction, acara utama Vol. 3" } },
  { title: { en: 'Promotion', id: 'Promosi' }, text: { en: 'We promote on Instagram, with TCG creators, and through local accounts such as @alsut.update and @bsdupdate.', id: 'Kami promosi lewat Instagram, kreator TCG, dan akun info lokal seperti @alsut.update dan @bsdupdate.' }, src: '/img/vol2-videotron.webp', w: 464, h: 832, alt: { en: 'The Vol. 2 poster on the atrium videotron', id: 'Poster Vol. 2 tampil di videotron atrium' } },
];

export function Jobs({ lang }: { lang: Lang }) {
  const [on, setOn] = useState(0);
  return (
    <div className="jobs wrap">
      <ul>
        {jobs.map((j, i) => (
          <li key={j.src} className={i === on ? 'on' : ''}>
            <h2>
              <button type="button" aria-expanded={i === on} aria-controls={`job-${i}`} onClick={() => setOn(i)}>{j.title[lang]}</button>
            </h2>
            <div className="fold" id={`job-${i}`}>
              <div>
                <p>{j.text[lang]}</p>
                <Image src={j.src} width={j.w} height={j.h} sizes="90vw" alt={j.alt[lang]} />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="jobs-pic">
        {jobs.map((j, i) => (
          <Image key={j.src} className={i === on ? 'on' : ''} src={j.src} width={j.w} height={j.h} sizes="32rem" alt={i === on ? j.alt[lang] : ''} />
        ))}
      </div>
    </div>
  );
}
