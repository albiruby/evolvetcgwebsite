'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import type { Lang } from '@/lib/i18n';

const lines = { en: ['Meow!', 'Hi, collector!', 'Got a booth yet?'], id: ['Meong!', 'Halo, kolektor!', 'Udah punya booth?'] };

// Mata kucing digambar terpisah supaya bisa melirik ke kursor atau ke elemen yang sedang difokus.
export function Cat({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLButtonElement>(null);
  const uid = useId();
  const [taps, setTaps] = useState(0);
  const [talk, setTalk] = useState(false);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const look = (x: number, y: number) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = x - (r.left + r.width / 2);
        const dy = y - (r.top + r.height * 0.58);
        const d = Math.hypot(dx, dy) || 1;
        const pull = Math.min(1, d / 220);
        el.style.setProperty('--ex', `${(dx / d) * pull * 20}px`);
        el.style.setProperty('--ey', `${(dy / d) * pull * 12}px`);
      });
    };
    const onMove = (e: PointerEvent) => look(e.clientX, e.clientY);
    const onFocus = (e: FocusEvent) => {
      const r = (e.target as Element).getBoundingClientRect();
      look(r.left + r.width / 2, r.top + r.height / 2);
    };
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerdown', onMove, { passive: true });
    addEventListener('focusin', onFocus);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerdown', onMove);
      removeEventListener('focusin', onFocus);
    };
  }, []);

  useEffect(() => {
    if (!talk) return;
    const t = setTimeout(() => setTalk(false), 1800);
    return () => clearTimeout(t);
  }, [talk, taps]);

  return (
    <div className="cat">
      <button
        ref={ref}
        type="button"
        aria-label={lang === 'en' ? 'Say hi to the Evolve cat' : 'Sapa kucing Evolve'}
        onClick={() => {
          setTaps(taps + 1);
          setTalk(true);
        }}
      >
        <span key={taps} className={taps ? 'cat-body hop' : 'cat-body'}>
          <Image src="/img/maskot-tanpa-mata.webp" width={760} height={687} sizes="15rem" alt="" loading="eager" />
          <svg viewBox="0 0 760 687" aria-hidden="true">
            <clipPath id={`${uid}l`}><ellipse cx="230" cy="395" rx="80" ry="72" /></clipPath>
            <clipPath id={`${uid}r`}><ellipse cx="537" cy="394" rx="72" ry="67" /></clipPath>
            <g className="eyes">
              <g clipPath={`url(#${uid}l)`}><g className="pupil"><ellipse cx="238" cy="395" rx="62" ry="68" /><circle cx="232" cy="370" r="13" fill="#fff" /></g></g>
              <g clipPath={`url(#${uid}r)`}><g className="pupil"><ellipse cx="529" cy="394" rx="58" ry="64" /><circle cx="510" cy="372" r="12" fill="#fff" /></g></g>
              <ellipse className="rim" cx="230" cy="395" rx="80" ry="72" />
              <ellipse className="rim" cx="537" cy="394" rx="72" ry="67" />
            </g>
          </svg>
        </span>
      </button>
      <span className={talk ? 'say on' : 'say'} role="status">{talk ? lines[lang][(taps - 1) % 3] : ''}</span>
    </div>
  );
}
