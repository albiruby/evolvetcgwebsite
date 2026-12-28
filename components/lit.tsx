import type { CSSProperties } from 'react';

// Kalimat yang menyala kata demi kata mengikuti scroll, supaya dibaca pelan.
export function Lit({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <p className="lit">
      {words.map((w, i) => (
        <span key={i} style={{ '--k': i / words.length } as CSSProperties}>{w} </span>
      ))}
    </p>
  );
}
