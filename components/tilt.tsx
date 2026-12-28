'use client';

import type { PointerEvent } from 'react';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Kartu miring mengikuti kursor, seperti kartu yang dilihat kilaunya.
export function Tilt({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || calm()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const s = e.currentTarget.style;
    s.setProperty('--rx', `${(0.5 - y) * 14}deg`);
    s.setProperty('--ry', `${(x - 0.5) * 14}deg`);
    s.setProperty('--gx', `${x * 100}%`);
    s.setProperty('--gy', `${y * 100}%`);
  };
  const reset = (e: PointerEvent<HTMLDivElement>) => {
    for (const k of ['--rx', '--ry']) e.currentTarget.style.removeProperty(k);
  };
  return (
    <div className={`tilt ${className}`} onPointerMove={move} onPointerLeave={reset}>
      <div className="tilt-in">{children}</div>
    </div>
  );
}
