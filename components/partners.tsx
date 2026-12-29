import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { href, type Lang } from '@/lib/i18n';
import { partners } from '@/lib/site';

type Partner = (typeof partners)[number];

const Logo = ({ p }: { p: Partner }) => <Image src={p.src} width={p.w} height={p.h} sizes="14rem" alt={p.name} />;

/** Satu deret logo untuk beranda. */
export function Partners({ lang }: { lang: Lang }) {
  const en = lang === 'en';
  return (
    <ul className="partners">
      {partners.map((p) => <li key={p.name}><Logo p={p} /><span>{p.role[lang]}{en ? ', ' : ' '}Vol. {p.vols.join(en ? ' and ' : ' dan ')}</span></li>)}
    </ul>
  );
}

/** Dikelompokkan menurut peran, dengan link ke edisinya, untuk halaman kerja sama. */
export function PartnerGroups({ lang }: { lang: Lang }) {
  const en = lang === 'en';
  const groups = [
    { kind: 'sponsor', title: en ? 'Sponsors and supporters' : 'Sponsor dan pendukung' },
    { kind: 'venue', title: 'Venue' + (en ? 's' : '') },
  ].map((g) => ({ ...g, list: partners.filter((p) => p.kind === g.kind) }));
  return (
    <div className="partner-groups">
      {groups.map((g) => (
        <div key={g.kind} style={{ '--n': g.list.length } as CSSProperties}>
          <h3>{g.title}</h3>
          <ul className="partners">
            {g.list.map((p) => (
              <li key={p.name}>
                <Logo p={p} />
                <div>
                  {p.kind === 'sponsor' && <span>{p.role[lang]}</span>}
                  <p>{p.vols.map((v) => <Link key={v} href={href(lang, `/events/vol-${v}`)} aria-label={`${p.name}, Vol. ${v}`}>Vol. {v}</Link>)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
