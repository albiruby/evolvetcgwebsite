import Image from 'next/image';
import type { Lang } from '@/lib/i18n';
import { partners } from '@/lib/site';

export function Partners({ lang }: { lang: Lang }) {
  return (
    <ul className="partners">
      {partners.map((p) => <li key={p.name}><Image src={p.src} width={p.w} height={p.h} sizes="14rem" alt={p.name} /><span>{p.role[lang]}</span></li>)}
      <li><strong>Living World Alam Sutera</strong><span>{lang === 'en' ? 'Venue, Vol. 1 and 2' : 'Venue Vol. 1 dan 2'}</span></li>
      <li><strong>Summarecon Mall Serpong</strong><span>{lang === 'en' ? 'Venue, Vol. 3 and 4' : 'Venue Vol. 3 dan 4'}</span></li>
    </ul>
  );
}
