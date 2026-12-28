'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { href, type Lang } from '@/lib/i18n';
import { booths, center, crew, fountain, gate, pillars, shops } from '@/lib/venue';
import type { SceneApi } from './venue-scene';

const words = {
  en: { find: 'Find a tenant or booth', none: 'No tenant by that name on this map.', list: 'Tenants on the Vol. 4 map', d3: '3D', plan: 'Plan', left: 'Rotate left', right: 'Rotate right', in: 'Zoom in', out: 'Zoom out', reset: 'Reset view', hint: 'Drag to rotate. Pick a table to see who was there.', also: 'also', map: 'Floor plan of the Circle Atrium with 46 booths', view: 'View' },
  id: { find: 'Cari tenant atau nomor booth', none: 'Tidak ada tenant dengan nama itu di denah ini.', list: 'Tenant di denah Vol. 4', d3: '3D', plan: 'Denah', left: 'Putar ke kiri', right: 'Putar ke kanan', in: 'Perbesar', out: 'Perkecil', reset: 'Kembali ke awal', hint: 'Geser buat memutar. Pilih meja buat lihat siapa yang di sana.', also: 'juga', map: 'Denah Circle Atrium berisi 46 booth', view: 'Tampilan' },
};

// Tur scroll: di atas titik ini kamera dilepas dan denah bisa dipakai bebas.
const FREE = 0.875;
const ROW = ['J1', 'J2', 'J3', 'J4', 'J5', 'J6', 'J7'];
const rowNames = ROW.map((id) => booths.find((b) => b.id === id)!.tenant).join(', ');
const stops = {
  en: [
    ['Circle Atrium, from above', 'Summarecon Mall Serpong, 17 to 20 December 2026. Evolve Collectiverse Vol. 4, set for 46 booths.'],
    ['Through the gate', 'Entry was free, with doors open from 10:00 to 22:00.'],
    ['Along booths J1 to J7', `${rowNames}.`],
    ['Your table could be here', 'Turn the plan, or search a tenant in the list.'],
  ],
  id: [
    ['Circle Atrium dari atas', 'Summarecon Mall Serpong, 17 sampai 20 Desember 2026. Evolve Collectiverse Vol. 4, disiapkan untuk 46 booth.'],
    ['Lewat gate', 'Masuk gratis, buka dari jam 10.00 sampai 22.00.'],
    ['Menyusuri booth J1 sampai J7', `${rowNames}.`],
    ['Mejamu bisa ada di sini', 'Putar denahnya, atau cari tenant di daftar.'],
  ],
};

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

// Denah datar ini tampil lebih dulu, dan tetap dipakai kalau browser tidak punya WebGL.
function Plan({ label }: { label: string }) {
  return (
    <svg className="plan" viewBox="240 120 1015 838" role="img" aria-label={label}>
      {shops.map((s) => (
        <g key={s.name}>
          <polygon points={s.shape.map((p) => p.join()).join(' ')} />
          <text x={s.at[0]} y={s.at[1]}>{s.name}</text>
        </g>
      ))}
      <circle className="floor" cx={center.x} cy={center.y} r={center.r} />
      <circle className="water" cx={fountain.x} cy={fountain.y} r={fountain.r} />
      {pillars.map(([x, y]) => <circle className="dark" key={x} cx={x} cy={y} r="10" />)}
      <rect className="gate" x={gate.x - gate.w / 2} y={gate.y - 12} width={gate.w} height="24" transform={`rotate(${gate.r} ${gate.x} ${gate.y})`} />
      <text x={crew.x} y={crew.y}>Crew</text>
      {booths.map((b) => (
        <g key={b.id} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`}>
          <rect className={b.id[0] === 'M' ? 'm' : 'j'} x="-20" y="-20" width="40" height="40" />
          <text>{b.id}</text>
        </g>
      ))}
    </svg>
  );
}

export function Venue({ lang }: { lang: Lang }) {
  const t = words[lang];
  const box = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLParagraphElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const api = useRef<SceneApi | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<'3d' | 'plan'>('3d');
  const [query, setQuery] = useState('');
  const [on, setOn] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [tour, setTour] = useState(false);
  const [step, setStep] = useState(0);
  const [free, setFree] = useState(false);
  const freeRef = useRef(false);
  const tourRef = useRef(false);

  // Tur hanya untuk yang tidak mematikan animasi dan browsernya bisa 3D. Selain itu tampil denah biasa.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    tourRef.current = true;
    setTour(true);
  }, []);

  const release = () => {
    if (!freeRef.current) {
      freeRef.current = true;
      setFree(true);
    }
    api.current?.free();
  };

  useEffect(() => {
    if (!tour) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const tr = track.current, st = stage.current;
      if (!tr || !st) return;
      const top = parseFloat(getComputedStyle(st).top) || 0;
      const p = Math.min(1, Math.max(0, (top - tr.getBoundingClientRect().top) / (tr.offsetHeight - st.offsetHeight)));
      const next = p < 0.18 ? 0 : p < 0.46 ? 1 : p < 0.78 ? 2 : 3;
      setStep(next);
      if (p >= FREE) return release();
      if (freeRef.current) {
        freeRef.current = false;
        setFree(false);
        setOn(null);
        setMode('3d');
        api.current?.pick(null);
      }
      api.current?.tour(p);
      api.current?.mark(next === 2 ? ROW : []);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
    };
  }, [tour, ready]);

  const skip = () => {
    const tr = track.current;
    if (!tr) return;
    scrollTo({ top: tr.getBoundingClientRect().bottom + scrollY - 72 });
    (tr.nextElementSibling as HTMLElement | null)?.focus({ preventScroll: true });
  };

  // Three.js baru dimuat saat denah hampir terlihat, supaya halaman awal tetap ringan.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let gone = false;
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      try {
        const [{ mountVenue }] = await Promise.all([import('./venue-scene'), document.fonts.ready]);
        if (gone) return;
        api.current = mountVenue(el, {
          onHover: (id, x, y) => {
            setOver(id);
            tip.current?.style.setProperty('translate', `${x}px ${y}px`);
          },
          onPick: (id) => choose(id, true),
        });
        setReady(true);
      } catch {
        // Tanpa WebGL, denah datar dan daftar tenant tetap bisa dipakai.
        tourRef.current = false;
        setTour(false);
      }
    }, { rootMargin: '400px' });
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      api.current?.dispose();
      api.current = null;
    };
  }, []);

  const choose = (id: string | null, fromMap = false) => {
    // Memilih booth di tengah tur langsung membawa ke ujung tur, tempat kamera bebas.
    const tr = track.current, st = stage.current;
    if (id && tourRef.current && !freeRef.current && tr && st) {
      scrollTo({ top: tr.getBoundingClientRect().top + scrollY - 72 + (tr.offsetHeight - st.offsetHeight) * 0.93 });
      release();
    }
    setOn(id);
    api.current?.pick(id);
    if (!fromMap || !id) return;
    setQuery('');
    requestAnimationFrame(() => {
      const ul = list.current;
      const li = ul?.querySelector<HTMLElement>(`[data-id="${id}"]`);
      if (ul && li) ul.scrollTo({ top: li.offsetTop - ul.clientHeight / 2, behavior: 'smooth' });
    });
  };

  const q = query.trim().toLowerCase();
  const shown = booths.filter((b) => !q || b.tenant.toLowerCase().includes(q) || b.id.toLowerCase().startsWith(q));
  const active = booths.find((b) => b.id === on);
  const twins = active ? booths.filter((b) => b.tenant === active.tenant && b.id !== active.id).map((b) => b.id) : [];
  const tipped = booths.find((b) => b.id === over);

  return (
    <div ref={track} className={tour ? (free ? 'venue-tour touring free' : 'venue-tour touring') : 'venue-tour'}>
    <div ref={stage} className={tour ? 'venue-stage' : 'venue-stage wrap'}>
    <div className="venue">
      <div className="venue-view">
        <div ref={box} className={ready ? 'canvas ready' : 'canvas'}>
          <Plan label={t.map} />
        </div>
        <p ref={tip} className={tipped ? 'tip on' : 'tip'} aria-hidden="true">{tipped && <><b>{tipped.id}</b> {tipped.tenant}</>}</p>
        <p className="venue-now" aria-live="polite">
          {active ? <><b>{active.id}</b> {active.tenant}{twins.length > 0 && <span> ({t.also} {twins.join(', ')})</span>}</> : t.hint}
        </p>
        {ready && (
          <div className="venue-tools" role="group" aria-label={t.view}>
            <div className="switch">
              {(['3d', 'plan'] as const).map((m) => (
                <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); setOn(null); api.current?.pick(null); api.current?.view(m); }}>{m === '3d' ? t.d3 : t.plan}</button>
              ))}
            </div>
            <button type="button" aria-label={t.left} onClick={() => api.current?.turn(-45)}><Icon d="M4 12a8 8 0 1 0 3-6.2M7 2v4h4" /></button>
            <button type="button" aria-label={t.right} onClick={() => api.current?.turn(45)}><Icon d="M20 12a8 8 0 1 1-3-6.2M17 2v4h-4" /></button>
            <button type="button" aria-label={t.out} onClick={() => api.current?.zoom(1.3)}><Icon d="M5 12h14" /></button>
            <button type="button" aria-label={t.in} onClick={() => api.current?.zoom(0.75)}><Icon d="M5 12h14M12 5v14" /></button>
            <button className="reset" type="button" onClick={() => { setOn(null); api.current?.pick(null); api.current?.view(mode); }}>{t.reset}</button>
          </div>
        )}
      </div>
      <div className="venue-list">
        <label className="field">{t.find}<input type="search" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" /></label>
        <ul ref={list} aria-label={t.list} tabIndex={-1}>
          {shown.map((b) => (
            <li key={b.id} data-id={b.id}>
              <button type="button" aria-pressed={on === b.id} onClick={() => choose(on === b.id ? null : b.id)} onPointerEnter={() => api.current?.hover(b.id)} onPointerLeave={() => api.current?.hover(null)}>
                <b>{b.id}</b>{b.tenant}
              </button>
            </li>
          ))}
        </ul>
        {!shown.length && <p className="none">{t.none}</p>}
      </div>
    </div>
      {tour && (
        <div className="tour-card" key={step}>
          <p className="mono">{step + 1} / 4</p>
          <h3>{stops[lang][step][0]}</h3>
          <p>{stops[lang][step][1]}</p>
          {step === 3 && <Link className="btn btn-main" href={href(lang, '/partner?as=tenant')}>{lang === 'en' ? 'Get a booth' : 'Buka booth'}</Link>}
        </div>
      )}
      {tour && !free && <button type="button" className="btn tour-skip" onClick={skip}>{lang === 'en' ? 'Skip the tour' : 'Lewati tur'}</button>}
    </div>
    </div>
  );
}

export function VenueSection({ lang, children }: { lang: Lang; children?: React.ReactNode }) {
  return (
    <section className="venue-band" id="floor-plan">
      <div className="wrap">
        <div className="split-head">
          <h2>{lang === 'en' ? 'Walk the Vol. 4 floor' : 'Keliling lantai Vol. 4'}</h2>
          <p>{lang === 'en' ? 'The Circle Atrium at Summarecon Mall Serpong, set for 46 booths. Rebuilt in 3D from the venue map we published for the event.' : 'Circle Atrium Summarecon Mall Serpong dengan 46 booth. Dibangun ulang dalam 3D dari venue map yang kami sebar untuk event itu.'}</p>
        </div>
      </div>
      <Venue lang={lang} />
      <div className="wrap venue-foot" tabIndex={-1}>
          <p>{lang === 'en' ? 'Booth positions and names follow the published map. Heights, shops, and visitors are illustrative.' : 'Posisi dan nama booth mengikuti venue map. Tinggi bangunan, toko, dan pengunjung hanya ilustrasi.'}</p>
        {children}
      </div>
    </section>
  );
}
