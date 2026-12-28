'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';

// Foto bergeser tipis mengikuti kursor supaya keramaiannya terasa dekat.
export function HeroPhoto({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hero = ref.current?.parentElement;
    if (!hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      hero.style.setProperty('--px', `${e.clientX / innerWidth - 0.5}`);
      hero.style.setProperty('--py', `${e.clientY / innerHeight - 0.5}`);
    };
    hero.addEventListener('pointermove', move, { passive: true });
    return () => hero.removeEventListener('pointermove', move);
  }, []);
  return (
    <div ref={ref} className="hero-photo">
      <Image src="/img/hero-1600.webp" width={1600} height={1067} sizes="100vw" quality={60} loading="eager" fetchPriority="high" alt={alt} />
    </div>
  );
}
