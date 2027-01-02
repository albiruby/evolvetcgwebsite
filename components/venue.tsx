'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { hallOf, mallOf, placeOf, range } from '@/lib/editions';
import { statusLabel, type EvolveEvent } from '@/lib/events';
import { href, type Lang } from '@/lib/i18n';
import { rowText } from '@/lib/plan';
import { boothTones, mapped, shopTones, type VenueMap } from '@/lib/venue';
import type { SceneApi } from './venue-scene';

const words = {
  en: { find: 'Find a tenant or booth', none: 'No tenant by that name on this map.', list: 'Booths on the map', d3: '3D', plan: 'Plan', left: 'Rotate left', right: 'Rotate right', in: 'Zoom in', out: 'Zoom out', reset: 'Reset view', walk: 'Walk around', leave: 'Stop walking', keys: 'Walk with WASD or the arrow keys. Drag to look around.', stick: 'Walk with the stick. Drag to look around.', hint: 'Drag to rotate. Pick a table to see its tenant.', also: 'also', tba: 'Tenant not announced yet', map: 'Floor plan', view: 'View' },
  id: { find: 'Cari tenant atau nomor booth', none: 'Tidak ada tenant dengan nama itu di denah ini.', list: 'Booth di denah', d3: '3D', plan: 'Denah', left: 'Putar ke kiri', right: 'Putar ke kanan', in: 'Perbesar', out: 'Perkecil', reset: 'Kembali ke awal', walk: 'Keliling langsung', leave: 'Selesai keliling', keys: 'Jalan pakai WASD atau tombol panah. Geser buat menengok.', stick: 'Jalan pakai stik. Geser buat menengok.', hint: 'Geser buat memutar. Pilih meja buat lihat tenant-nya.', also: 'juga', tba: 'Tenant belum diumumkan', map: 'Denah venue', view: 'Tampilan' },
};

// Tur scroll: di atas titik ini kamera dilepas dan denah bisa dipakai bebas.
const FREE = 0.875;
const last = { en: ['Your table could be here', 'Turn the plan, walk around it yourself, or search the list.'], id: ['Mejamu bisa ada di sini', 'Putar denahnya, keliling langsung, atau cari di daftar.'] };
// Pemberhentian pertama disusun dari data event, sisanya khusus untuk denah masing-masing.
const stops: Record<number, (map: VenueMap) => Record<Lang, string[][]>> = {
  4: (map) => ({
    en: [
      ['Through the gate', 'Entry was free, with doors open from 10:00 to 22:00.'],
      ['Along booths J1 to J7', rowText(map, 'en')],
      last.en,
    ],
    id: [
      ['Lewat gate', 'Masuk gratis, buka dari jam 10.00 sampai 22.00.'],
      ['Menyusuri booth J1 sampai J7', rowText(map, 'id')],
      last.id,
    ],
  }),
  5: () => ({
    en: [
      ['Through the gate', 'It opens straight onto the centre rows.'],
      ['Along the centre rows', 'M1 to M4 and J4 to J13 stand back to back: 14 tables in the middle of the atrium.'],
      last.en,
    ],
    id: [
      ['Lewat gate', 'Dari sini langsung ketemu barisan tengah.'],
      ['Menyusuri barisan tengah', 'M1 sampai M4 dan J4 sampai J13 berdiri saling membelakangi: 14 meja di tengah atrium.'],
      last.id,
    ],
  }),
};

// Denah baru dari CMS belum punya teks sendiri, jadi disusun dari isinya.
const plainStops = (map: VenueMap): Record<Lang, string[][]> => {
  const a = map.row[0], b = map.row.at(-1)!;
  return {
    en: [['Through the gate', 'From here the whole floor opens up.'], [a === b ? `At booth ${a}` : `From booth ${a} to ${b}`, rowText(map, 'en')], last.en],
    id: [['Lewat gate', 'Dari sini seluruh lantainya kelihatan.'], [a === b ? `Di booth ${a}` : `Dari booth ${a} sampai ${b}`, rowText(map, 'id')], last.id],
  };
};

const boothsOf = (e: EvolveEvent, map: VenueMap) => e.booths ?? map.booths.length;
const above = (e: EvolveEvent, map: VenueMap, lang: Lang) => {
  const where = `${mallOf(e)}, ${range(e, lang)}. Evolve Collectiverse Vol. ${e.vol}`, n = boothsOf(e, map);
  return lang === 'en' ? [`${hallOf(e)}, from above`, `${where}, ${e.status === 'completed' ? 'set' : 'planned'} for ${n} booths.`] : [`${hallOf(e)} dari atas`, `${where}, disiapkan untuk ${n} booth.`];
};

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

// Denah datar ini tampil lebih dulu, dan tetap dipakai kalau browser tidak punya WebGL.
function Plan({ map, label }: { map: VenueMap; label: string }) {
  const { booths, crew, floor, fountain, gate, lift, pillars, ramps, shops } = map;
  const tone = boothTones(map);
  return (
    <svg className="plan" viewBox={map.view} role="img" aria-label={label}>
      {shops.map((s, i) => (
        <g key={s.name}>
          <polygon fill={shopTones[i % shopTones.length][0]} points={s.shape.map((p) => p.join()).join(' ')} />
          <text x={s.at[0]} y={s.at[1]}>{s.name}</text>
        </g>
      ))}
      <polygon className="floor" points={floor.map((p) => p.map((n) => n.toFixed(1)).join()).join(' ')} />
      {ramps.map(({ low, high, w }) => <line className="ramp" key={low[0]} x1={low[0]} y1={low[1]} x2={high[0]} y2={high[1]} strokeWidth={w} />)}
      {lift && <><rect className="lift" x={lift.x - lift.w / 2} y={lift.y - lift.h / 2} width={lift.w} height={lift.h} /><text x={lift.x} y={lift.y}>Lift</text></>}
      {fountain && <circle className="water" cx={fountain.x} cy={fountain.y} r={fountain.r} />}
      {pillars.map(([x, y]) => <circle className="dark" key={`${x} ${y}`} cx={x} cy={y} r="10" />)}
      <rect className="gate" x={gate.x - gate.w / 2} y={gate.y - 12} width={gate.w} height="24" transform={`rotate(${gate.r} ${gate.x} ${gate.y})`} />
      {crew && <text x={crew.x} y={crew.y}>Crew</text>}
      {booths.map((b) => (
        <g key={b.id} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`}>
          <rect className="unit" fill={tone.get(b.id)![0]} x="-20" y="-20" width="40" height="40" />
          <text>{b.id}</text>
        </g>
      ))}
    </svg>
  );
}

// Stik sentuh untuk HP. Di komputer jalannya pakai keyboard.
function Stick({ onMove }: { onMove: (x: number, y: number) => void }) {
  const knob = useRef<HTMLSpanElement>(null);
  const set = (x: number, y: number) => {
    knob.current?.style.setProperty('translate', `${x * 36}px ${y * 36}px`);
    onMove(x, -y);
  };
  const drag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) / 44, y = (e.clientY - r.top - r.height / 2) / 44, n = Math.max(1, Math.hypot(x, y));
    set(x / n, y / n);
  };
  return (
    <div className="stick" aria-hidden="true" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e); }} onPointerMove={drag} onPointerUp={() => set(0, 0)} onPointerCancel={() => set(0, 0)}>
      <span ref={knob} />
    </div>
  );
}

export function Venue({ lang, event, map }: { lang: Lang; event: EvolveEvent; map: VenueMap }) {
  const { vol } = map;
  const { booths } = map;
  const t = words[lang];
  const cards = [above(event, map, lang), ...(map.auto ? plainStops : stops[vol])(map)[lang]];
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
  const [walk, setWalk] = useState(false);
  const [touch, setTouch] = useState(false);
  const [near, setNear] = useState<string | null>(null);
  const walkRef = useRef(false);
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

  const roam = (go: boolean) => {
    if (go && !api.current) return;
    if (go) {
      toEnd();
      setOn(null);
      setMode('3d');
      setTouch(matchMedia('(pointer: coarse)').matches);
    }
    walkRef.current = go;
    setWalk(go);
    api.current?.walk(go);
  };

  // Esc atau menggulung sampai denah lewat akan mengakhiri mode keliling.
  useEffect(() => {
    const el = box.current;
    if (!walk || !el) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && roam(false);
    const io = new IntersectionObserver((seen) => !seen[seen.length - 1].isIntersecting && roam(false), { threshold: 0.3 });
    io.observe(el);
    addEventListener('keydown', esc);
    return () => {
      io.disconnect();
      removeEventListener('keydown', esc);
    };
  }, [walk]);

  const toEnd = () => {
    const tr = track.current, st = stage.current;
    if (!tourRef.current || freeRef.current || !tr || !st) return;
    scrollTo({ top: tr.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(st).top) || 0) + (tr.offsetHeight - st.offsetHeight) * 0.93 });
    release();
  };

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
        if (walkRef.current) roam(false);
        setOn(null);
        setMode('3d');
        api.current?.pick(null);
      }
      api.current?.tour(p);
      api.current?.mark(next === 2 ? map.row : []);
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
    scrollTo({ top: tr.getBoundingClientRect().bottom + scrollY - (parseFloat(getComputedStyle(stage.current!).top) || 0) });
    (tr.nextElementSibling as HTMLElement | null)?.focus({ preventScroll: true });
  };

  // Three.js baru dimuat saat denah hampir terlihat, supaya halaman awal tetap ringan.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let gone = false;
    const io = new IntersectionObserver(async (seen) => {
      if (!seen[seen.length - 1].isIntersecting) return;
      io.disconnect();
      try {
        const [{ mountVenue }] = await Promise.all([import('./venue-scene'), document.fonts.ready]);
        await new Promise((next) => setTimeout(next)); // beri giliran ke sentuhan dan scroll
        if (gone) return;
        api.current = mountVenue(el, map, { booths: boothsOf(event, map), mall: mallOf(event) }, {
          onHover: (id, x, y) => {
            setOver(id);
            tip.current?.style.setProperty('translate', `${x}px ${y}px`);
          },
          onPick: (id) => choose(id, true),
          onNear: setNear,
          onLost: (lost) => setReady(!lost), // denah datar tampil selama 3D terputus
        });
        await api.current.ready;
        if (!gone) setReady(true);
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
    if (id) toEnd();
    if (walkRef.current) return void api.current?.pick(id);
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
  const active = booths.find((b) => b.id === (walk ? near : on));
  const twins = active?.tenant ? booths.filter((b) => b.tenant === active.tenant && b.id !== active.id).map((b) => b.id) : [];
  const tipped = booths.find((b) => b.id === over);

  return (
    <div ref={track} className={tour ? (free ? 'venue-tour touring free' : 'venue-tour touring') : 'venue-tour'} data-walk={walk || undefined}>
    <div ref={stage} className={tour ? 'venue-stage' : 'venue-stage wrap'}>
    <div className="venue">
      <div className="venue-view">
        <div ref={box} className={ready ? 'canvas ready' : 'canvas'}>
          <Plan map={map} label={`${t.map}, Vol. ${vol}`} />
        </div>
        <p ref={tip} className={tipped ? 'tip on' : 'tip'} aria-hidden="true">{tipped && <><b>{tipped.id}</b> {tipped.tenant || t.tba}</>}</p>
        <p className="venue-now" aria-live="polite">
          {active ? <><b>{active.id}</b> {active.tenant || t.tba}{twins.length > 0 && <span> ({t.also} {twins.join(', ')})</span>}</> : walk ? (touch ? t.stick : t.keys) : t.hint}
        </p>
        {walk && touch && <Stick onMove={(x, y) => api.current?.steer(x, y)} />}
        {walk && <button type="button" className="btn walk-exit" autoFocus onClick={() => roam(false)}>{t.leave}</button>}
        {ready && !walk && (
          <div className="venue-tools" role="group" aria-label={t.view}>
            <button className="go" type="button" onClick={() => roam(true)}>{t.walk}</button>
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
                <b>{b.id}</b>{b.tenant || <span className="tba">{t.tba}</span>}
              </button>
            </li>
          ))}
        </ul>
        {!shown.length && <p className="none">{t.none}</p>}
      </div>
    </div>
      {tour && !walk && (
        <div className="tour-card" key={step}>
          <p className="mono">{step + 1} / 4</p>
          <h3>{cards[step][0]}</h3>
          <p>{cards[step][1]}</p>
          {step === 3 && <Link className="btn btn-main" href={href(lang, '/partner?as=tenant')}>{lang === 'en' ? 'Get a booth' : 'Buka booth'}</Link>}
        </div>
      )}
      {tour && !free && (
        <div className="tour-skip">
          {ready && <button type="button" className="btn" onClick={() => roam(true)}>{t.walk}</button>}
          <button type="button" className="btn" onClick={skip}>{lang === 'en' ? 'Skip the tour' : 'Lewati tur'}</button>
        </div>
      )}
    </div>
    </div>
  );
}

const head = (e: EvolveEvent, map: VenueMap, lang: Lang) => {
  const place = placeOf(e, lang), n = boothsOf(e, map);
  if (e.status === 'completed') return lang === 'en' ? `The ${place}, set for ${n} booths. Rebuilt in 3D from the venue map we published for the event.` : `${place} dengan ${n} booth. Dibangun ulang dalam 3D dari venue map yang kami sebar untuk event itu.`;
  return lang === 'en' ? `The ${place}, planned for ${n} booths on ${range(e, lang)}. Built in 3D from the Vol. ${e.vol} venue map.` : `${place}, disiapkan untuk ${n} booth pada ${range(e, lang)}. Dibangun dalam 3D dari venue map Vol. ${e.vol}.`;
};

function Places({ events, lang, vol, onPick }: { events: EvolveEvent[]; lang: Lang; vol: number; onPick: (vol: number) => void }) {
  const en = lang === 'en';
  // Mall yang punya denah 3D, dibuka di denah terbarunya.
  const floors = mapped(events);
  const places = [...new Set(floors.map((m) => mallOf(m.event)))].map((name) => {
    const here = events.filter((e) => mallOf(e) === name);
    return { name, vol: floors.find((m) => mallOf(m.event) === name)!.vol, latest: here[0], vols: here.map((e) => e.vol).reverse() };
  });
  return (
    <ol className="places" aria-label={en ? 'Venue locations' : 'Lokasi venue'}>
      {places.map((p, i) => (
        <li key={p.name}>
          <button type="button" className="place" aria-pressed={vol === p.vol} onClick={() => onPick(p.vol)}>
            <span className="place-no" aria-hidden="true">{i + 1}</span>
            <span className="pill status">{statusLabel[p.latest.status][lang]}</span>
            <strong>{p.name}</strong>
            <span>{p.latest.venue.split(',')[0]}, {p.latest.days[lang]} {p.latest.month[lang]}</span>
            <span>{en ? 'Editions here' : 'Edisi di sini'}: Vol. {p.vols.join(', ')}</span>
          </button>
        </li>
      ))}
      <li>
        <Link className="place" href={href(lang, '/partner?as=brand')}>
          <span className="place-no" aria-hidden="true">{places.length + 1}</span>
          <span className="pill status">{en ? 'To be announced' : 'Segera diumumkan'}</span>
          <strong>{en ? 'The next venue' : 'Venue berikutnya'}</strong>
          <span>{en ? 'The location is still open.' : 'Lokasinya masih terbuka.'}</span>
          <span className="place-go">{en ? 'Offer your space' : 'Tawarkan tempatmu'}</span>
        </Link>
      </li>
    </ol>
  );
}

// `page` untuk halaman Venue (judulnya h1). Tanpa `only`, pengunjung bisa berpindah antar denah, mulai dari yang terbaru.
export function VenueSection({ events, lang, only, page }: { events: EvolveEvent[]; lang: Lang; only?: number; page?: boolean }) {
  const floors = mapped(events);
  const [vol, setVol] = useState(only ?? floors[0].vol);
  const { event, map } = floors.find((m) => m.vol === vol) ?? floors[0];
  const en = lang === 'en';
  return (
    <section className={page ? 'venue-band venue-page' : 'venue-band'} id="floor-plan">
      <div className="wrap">
        <div className={page ? 'page-head' : 'split-head'}>
          {page ? <h1>{en ? 'Walk the floor' : 'Keliling venue'}</h1> : <h2>{en ? `Walk the Vol.\u00a0${vol} floor` : `Keliling lantai Vol.\u00a0${vol}`}</h2>}
          <div>
            <p>{head(event, map, lang)}</p>
          </div>
        </div>
        {!only && <Places events={events} lang={lang} vol={vol} onPick={setVol} />}
      </div>
      {page && <h2 className="sr">{en ? `Vol. ${vol} floor plan` : `Denah Vol. ${vol}`}</h2>}
      <Venue key={vol} lang={lang} event={event} map={map} />
      <div className="wrap venue-foot" tabIndex={-1}>
        <p>{map.gate.guess
          ? en ? 'Booth positions follow the published map. The gate and where it stands, heights, and visitors are illustrative.' : 'Posisi booth mengikuti venue map. Gate dan letaknya, tinggi bangunan, dan pengunjung hanya ilustrasi.'
          : en ? 'Booth positions follow the published map. The gate design, heights, shops, and visitors are illustrative.' : 'Posisi booth mengikuti venue map. Desain gate, tinggi bangunan, toko, dan pengunjung hanya ilustrasi.'}</p>
      </div>
    </section>
  );
}
