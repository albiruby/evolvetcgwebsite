'use client';

import { useEffect, useState } from 'react';
import type { Lang } from '@/lib/i18n';

const words = { en: { idle: 'Copy', ok: 'Copied', fail: 'Failed, copy by hand' }, id: { idle: 'Salin', ok: 'Tersalin', fail: 'Gagal, salin manual' } };

export function Copy({ text, what, lang }: { text: string; what: string; lang: Lang }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const t = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(t);
  }, [state]);
  return (
    <button
      className="copy"
      type="button"
      onClick={() => navigator.clipboard.writeText(text).then(() => setState('ok'), () => setState('fail'))}
    >
      <span aria-live="polite">{words[lang][state]}</span>
      <span className="sr"> {what}</span>
    </button>
  );
}
