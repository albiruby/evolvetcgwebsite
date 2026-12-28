'use client';

import Image from 'next/image';
import { ViewTransition, useCallback, useRef, useState } from 'react';
import type { Photo } from '@/lib/events';
import type { Lang } from '@/lib/i18n';
import { Tilt } from './tilt';

const Chevron = ({ left }: { left?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={left ? 'M15 4 7 12l8 8' : 'm9 4 8 8-8 8'} /></svg>
);

export function useViewer(photos: Photo[], lang: Lang) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const many = photos.length > 1;
  const go = (d: number) => setI((n) => (n + d + photos.length) % photos.length);
  const open = useCallback((n: number) => {
    setI(n);
    dialog.current?.showModal();
  }, []);
  const p = photos[i];

  const element = (
    <dialog
      ref={dialog}
      className="view"
      aria-label={p.caption[lang]}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      onKeyDown={(e) => {
        if (many && e.key === 'ArrowRight') go(1);
        if (many && e.key === 'ArrowLeft') go(-1);
      }}
    >
      <figure key={p.src}>
        <Image src={p.src} width={p.w} height={p.h} sizes="(min-width: 60rem) 56rem, 100vw" alt={p.alt[lang]} />
        <figcaption aria-live="polite">{p.caption[lang]}{many && <span> {i + 1} {lang === 'en' ? 'of' : 'dari'} {photos.length}</span>}</figcaption>
      </figure>
      <div className="view-bar">
        {many && <button className="round" type="button" aria-label={lang === 'en' ? 'Previous photo' : 'Foto sebelumnya'} onClick={() => go(-1)}><Chevron left /></button>}
        <button className="btn" type="button" onClick={() => dialog.current?.close()}>{lang === 'en' ? 'Close' : 'Tutup'}</button>
        {many && <button className="round" type="button" aria-label={lang === 'en' ? 'Next photo' : 'Foto berikutnya'} onClick={() => go(1)}><Chevron /></button>}
      </div>
    </dialog>
  );
  return { open, element };
}

export function Poster({ photo, sizes, name, lang }: { photo: Photo; sizes: string; name: string; lang: Lang }) {
  const { open, element } = useViewer([photo], lang);
  return (
    <>
      <Tilt>
        <button className="poster" type="button" onClick={() => open(0)}>
          <ViewTransition name={name} share="morph" default="none">
            <Image className="card" src={photo.src} width={photo.w} height={photo.h} sizes={sizes} loading="eager" fetchPriority="high" alt={photo.alt[lang]} />
          </ViewTransition>
          <span className="tag">{lang === 'en' ? 'Enlarge' : 'Perbesar'}</span>
        </button>
      </Tilt>
      {element}
    </>
  );
}
