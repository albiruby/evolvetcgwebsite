import Image from 'next/image';
import type { Lang } from '@/lib/i18n';
import { partners } from '@/lib/site';

export function Partners({ lang }: { lang: Lang }) {
  return (
    <ul className="partners">
      {partners.map((p) => <li key={p.name}><Image src={p.src} width={p.w} height={p.h} sizes="14rem" alt={p.name} /><span>{p.role[lang]}</span></li>)}
    </ul>
  );
}
