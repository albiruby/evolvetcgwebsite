'use client';

import { useEffect, useState, type CSSProperties } from 'react';

// Hanya sekali per kunjungan: balik ke beranda lewat menu tidak mengulang animasinya.
let seen = false;

/** Judul hero yang diketik huruf demi huruf. Pembaca layar mendapat teks utuhnya. */
export function HeroTitle({ lines }: { lines: string[] }) {
  const [still] = useState(() => seen);
  useEffect(() => {
    seen = true;
  }, []);
  const total = lines.join('').length;
  let k = 0;
  return (
    <h1 className={still ? undefined : 'typing'}>
      <span className="sr">{lines.join(' ')}</span>
      {lines.map((line) => (
        <span key={line} className="line" aria-hidden="true">
          {[...line].map((ch, i) => {
            const n = k++;
            return <span key={i} className={n === total - 1 ? 'last' : undefined} style={{ '--n': n } as CSSProperties}><span>{ch}</span></span>;
          })}
        </span>
      ))}
    </h1>
  );
}
