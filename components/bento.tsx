'use client';

import Image from 'next/image';
import type { Photo } from '@/lib/events';
import type { Lang } from '@/lib/i18n';
import { useViewer } from './viewer';

export function Bento({ photos, lang, label }: { photos: Photo[]; lang: Lang; label: string }) {
  const { open, element } = useViewer(photos, lang);
  return (
    <>
      <ul className={`bento of-${photos.length}`} aria-label={label}>
        {photos.map((p, i) => (
          <li key={p.src}>
            <button type="button" onClick={() => open(i)}>
              <Image src={p.src} width={p.w} height={p.h} sizes="(min-width: 60rem) 50vw, 100vw" alt={p.alt[lang]} />
              <span aria-hidden="true">{p.caption[lang]}</span>
            </button>
          </li>
        ))}
      </ul>
      {element}
    </>
  );
}
