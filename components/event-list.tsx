'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ViewTransition, startTransition, useEffect, useRef, useState, type PointerEvent } from 'react';
import { categories, statusLabel, type Category, type EvolveEvent } from '@/lib/events';
import { href, type Lang } from '@/lib/i18n';

export const Tag = ({ id, lang }: { id: Category; lang: Lang }) => <span className={`pill cat-${id}`}>{categories.find((c) => c.id === id)!.label[lang]}</span>;

export function EventList({ events, lang, heading: H = 'h3', detailed }: { events: EvolveEvent[]; lang: Lang; heading?: 'h2' | 'h3'; detailed?: boolean }) {
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const peek = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState<string | null>(null);
  const has = (id: Category | 'all') => events.filter((e) => id === 'all' || e.categories.includes(id));
  const shown = has(filter);
  const label = categories.find((c) => c.id === filter)?.label[lang];

  // Saat halaman digulung kursor tidak bergerak, jadi poster yang mengambang harus ditutup sendiri.
  useEffect(() => {
    if (!over) return;
    const hide = () => setOver(null);
    addEventListener('scroll', hide, { passive: true, once: true });
    return () => removeEventListener('scroll', hide);
  }, [over]);

  const follow = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    peek.current?.style.setProperty('translate', `${e.clientX}px ${e.clientY}px`);
  };

  return (
    <div className="whats-on">
      <div className="filters" role="group" aria-label={lang === 'en' ? 'Filter events by type' : 'Saring event menurut jenis'}>
        {[{ id: 'all' as const, label: { en: 'All', id: 'Semua' } }, ...categories].map((c) => (
          <button key={c.id} className={`pill cat-${c.id}`} type="button" aria-pressed={filter === c.id} onClick={() => startTransition(() => setFilter(c.id))}>
            {c.label[lang]} <span>{has(c.id).length}</span>
          </button>
        ))}
      </div>
      <p className="sr" aria-live="polite">{shown.length} {lang === 'en' ? 'events shown' : 'event tampil'}</p>
      <ul className={detailed ? 'rows detailed' : 'rows'} onPointerMove={follow} onPointerLeave={() => setOver(null)}>
        {shown.map((e) => (
          <ViewTransition key={e.slug} name={`row-${e.slug}`} share="none" default="row">
            <li>
              <Link href={href(lang, `/events/${e.slug}`)} transitionTypes={['nav-forward']} onPointerEnter={() => setOver(e.slug)}>
                <p className="date"><b>{e.days[lang]}</b> {e.month[lang]}</p>
                <div>
                  <H>{e.title}</H>
                  <p>Evolve Collectiverse Vol.&nbsp;{e.vol}, {e.venue}</p>
                  {detailed && <p className="sum">{e.summary[lang]}</p>}
                </div>
                <p className="tags">{e.categories.map((c) => <Tag key={c} id={c} lang={lang} />)}<span className="pill status">{statusLabel[e.status][lang]}</span></p>
                <Image className="thumb" src={e.cover.src} width={e.cover.w} height={e.cover.h} sizes="6rem" alt="" />
              </Link>
            </li>
          </ViewTransition>
        ))}
      </ul>
      {!shown.length && (
        <p className="empty">
          {lang === 'en' ? `We have not run a ${label!.toLowerCase()} yet. The team, vendors, and mall process are the same.` : `Kami belum pernah menggelar ${label!.toLowerCase()}. Tim, vendor, dan alur ke pihak mall-nya sama.`}{' '}
          <Link href={href(lang, '/partner?as=brand')}>{lang === 'en' ? 'Plan the first one with us' : 'Bikin yang pertama bareng kami'}</Link>
        </p>
      )}
      <div ref={peek} className={over ? 'peek on' : 'peek'} aria-hidden="true">
        {events.map((e) => <Image key={e.slug} className={over === e.slug ? 'on' : ''} src={e.cover.src} width={e.cover.w} height={e.cover.h} sizes="16rem" alt="" />)}
      </div>
    </div>
  );
}
