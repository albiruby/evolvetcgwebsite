'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ViewTransition, useEffect, useRef, useState } from 'react';
import { href, type Lang } from '@/lib/i18n';
import { pages } from '@/lib/site';

export function Header({ lang }: { lang: Lang }) {
  // Saat build alamatnya /en/events, di browser /events. Keduanya disamakan dulu.
  const path = usePathname().replace(/^\/(en|id)(?=\/|$)/, '') || '/';
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const w = lang === 'en' ? { home: 'Evolve TCG, home', close: 'Close', nav: 'Main menu', booth: 'Get a booth', collab: 'Collaborate', swap: 'Baca dalam bahasa Indonesia' } : { home: 'Evolve TCG, ke beranda', close: 'Tutup', nav: 'Menu utama', booth: 'Buka booth', collab: 'Kerja sama', swap: 'Read in English' };

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const current = (to: string) => (path === to ? 'page' : path.startsWith(`${to}/`) ? 'true' : undefined);
  const shut = () => setOpen(false);

  return (
    <header className="top">
      <div className="wrap top-in">
        <Link className="brand" href={href(lang, '/')} aria-label={w.home}>
          <Image src="/img/logo.webp" width={900} height={682} sizes="96px" alt="" loading="eager" />
        </Link>
        <button ref={button} className="menu-btn" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? w.close : 'Menu'}
        </button>
        <nav id="menu" className={open ? 'menu open' : 'menu'} aria-label={w.nav}>
          <div className="menu-links">
            {pages.map((p) => (
              <Link key={p.href} href={href(lang, p.href)} aria-current={current(p.href)} onClick={shut}>
                {p.label[lang]}
                {current(p.href) && <ViewTransition name="nav-mark" share="mark" default="none"><i /></ViewTransition>}
              </Link>
            ))}
          </div>
          <div className="menu-side">
            <p className="swap">
              {(['id', 'en'] as const).map((l) => (l === lang
                ? <span key={l} aria-current="true">{l.toUpperCase()}</span>
                : <a key={l} href={href(l, path)} hrefLang={l} lang={l} aria-label={`${l.toUpperCase()}, ${w.swap}`}>{l.toUpperCase()}</a>))}
            </p>
            <Link className="btn btn-ghost" href={href(lang, '/partner?as=tenant')} onClick={shut}>{w.booth}</Link>
            <Link className="btn btn-main" href={href(lang, '/partner?as=brand')} onClick={shut}>{w.collab}</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
