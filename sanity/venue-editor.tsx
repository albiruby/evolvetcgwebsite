'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { insert, set, setIfMissing, unset, useFormValue, type FormPatch, type ObjectInputProps } from 'sanity';
import { SCALE, facing, inOrder, middle, outline, problem, toPlan, type P } from '@/lib/plan';
import { mainTone, tones, venues } from '@/lib/venue';
import { dataset, projectId } from './env';
import css from './venue-editor.module.css';

type Place = { x: number; y: number; w: number };
type Corner = { _key: string; _type: 'corner'; x: number; y: number; bendX?: number; bendY?: number };
type Booth = { _key: string; _type: 'booth'; id: string; tenant?: string; x: number; y: number; r?: number; front?: string };
export type PlanValue = {
  place?: Place;
  floor?: { shape?: 'round' | 'free'; x?: number; y?: number; r?: number; corners?: Corner[] };
  booths?: Booth[];
};
type Mode = 'image' | 'floor' | 'booth';
type Props = { value?: PlanValue; picture?: { src: string; ratio: number }; vol?: number; readOnly?: boolean; onPatch: (patches: FormPatch[]) => void };

const key = () => crypto.randomUUID().slice(0, 12);
const round = (n: number) => Math.round(n * 10) / 10;
const corner = (x: number, y: number, bend?: P): Corner => ({ _key: key(), _type: 'corner', x: round(x), y: round(y), ...(bend && { bendX: round(bend[0]), bendY: round(bend[1]) }) });
const fronts = { '': 'Ke tengah lantai', up: 'Atas', right: 'Kanan', down: 'Bawah', left: 'Kiri' };
const modes: [Mode, string][] = [['image', '1. Gambar'], ['floor', '2. Lantai'], ['booth', '3. Booth']];
const START: Place = { x: 0, y: 0, w: 1000 };

/** Isi awal denah baru: lantai kotak yang tinggal ditarik sudutnya. */
export const blankPlan = (): PlanValue => ({ floor: { shape: 'free', corners: [corner(200, 250), corner(800, 250), corner(800, 650), corner(200, 650)] }, booths: [] });

/** Disimpan saat pindah kolom atau tekan Enter, supaya riwayatnya tidak penuh satu huruf satu baris. */
function Field({ label, value, hidden, ...rest }: { label: string; value: string | number; hidden?: boolean; readOnly?: boolean; type?: string; placeholder?: string; onSave: (v: string) => void; onFocus?: () => void }) {
  const { onSave, ...input } = rest;
  return (
    <label className={css.field}>
      <span className={hidden ? css.sr : undefined}>{label}</span>
      <input key={value} defaultValue={value} {...input} onBlur={(e) => e.target.value !== String(value) && onSave(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
    </label>
  );
}

export function VenueEditor({ value: saved, picture, vol, readOnly, onPatch }: Props) {
  // Selama ditarik, perubahan hanya ada di sini. Baru disimpan saat dilepas.
  const [live, setLive] = useState<PlanValue | null>(null);
  const value = live ?? saved ?? {};
  const booths = (value.booths ?? []).map((b) => (b.id ? b : { ...b, id: '' })), corners = value.floor?.corners ?? [], isRound = value.floor?.shape === 'round';
  const place = value.place ?? START;
  const base = vol ? venues[vol] : undefined, s = base?.s ?? SCALE, size = s * 1.5;
  const plan = toPlan(value), wrong = problem(plan), edge = outline(plan.floor).filter((p) => p.every(Number.isFinite));
  const center = base?.center ?? (edge.length ? middle(plan.floor) : { x: 500, y: 450 });

  const [mode, setMode] = useState<Mode>(saved?.booths?.length ? 'booth' : 'image');
  const [picked, setPicked] = useState<string | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ from: P; start: PlanValue; move: (d: P, start: PlanValue) => PlanValue; changed: boolean } | null>(null);
  const pan = useRef<{ x: number; y: number; view: Place } | null>(null);

  const whole = (): Place => {
    const points: P[] = [...edge, ...booths.map((b): P => [b.x, b.y]), ...(booths.length || !picture ? [] : [[place.x, place.y], [place.x + place.w, place.y + place.w * picture.ratio]] as P[])];
    if (!points.length) return { x: 100, y: 100, w: 800 };
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]), pad = s * 2;
    const x = Math.min(...xs) - pad, y = Math.min(...ys) - pad, w = Math.max(...xs) + pad - x, h = Math.max(...ys) + pad - y;
    const wide = Math.max(w, h * 1.5);
    return { x: x - (wide - w) / 2, y: y - (wide / 1.5 - h) / 2, w: wide };
  };
  const [view, setView] = useState(whole);
  const dot = view.w * 0.011;
  const zoom = (k: number) => setView((v) => ({ x: v.x + (v.w * (1 - k)) / 2, y: v.y + (v.w * (1 - k)) / 3, w: v.w * k }));

  useEffect(() => {
    if (!drag.current) setLive(null);
  }, [saved]);
  // Gambar baru langsung kelihatan utuh selama booth-nya belum ada.
  useEffect(() => {
    if (picture && !booths.length) setView(whole());
  }, [picture?.src]);

  const save = (patches: FormPatch[]) => !readOnly && onPatch([setIfMissing({ _type: 'venuePlan' }), ...patches]);
  const saveFloor = (floor: PlanValue['floor']) => save([set(floor, ['floor'])]);
  const saveCorners = (list: Corner[]) => save([setIfMissing({ shape: 'free' }, ['floor']), set(list, ['floor', 'corners'])]);

  const point = (e: PointerEvent): P => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    return [p.x, p.y];
  };
  const grab = (e: PointerEvent, move: (d: P, start: PlanValue) => PlanValue) => {
    if (readOnly || e.button) return;
    e.stopPropagation();
    svg.current!.setPointerCapture(e.pointerId);
    drag.current = { from: point(e), start: value, move, changed: false };
  };
  const onMove = (e: PointerEvent) => {
    if (pan.current) {
      const k = pan.current.view.w / svg.current!.clientWidth;
      return setView({ ...pan.current.view, x: pan.current.view.x - (e.clientX - pan.current.x) * k, y: pan.current.view.y - (e.clientY - pan.current.y) * k });
    }
    const d = drag.current;
    if (!d) return;
    const [x, y] = point(e), by: P = [x - d.from[0], y - d.from[1]];
    // Goyangan kecil saat memilih tidak dihitung sebagai geseran.
    if (!d.changed && Math.hypot(...by) < dot / 2) return;
    d.changed = true;
    setLive(d.move(by, d.start));
  };
  /** Simpan hanya bagian yang berubah, jadi riwayatnya jelas. */
  const keep = (before: PlanValue, after: PlanValue) => {
    const patches: FormPatch[] = [];
    if (after.place !== before.place) patches.push(set({ ...after.place }, ['place']));
    if (after.floor !== before.floor) patches.push(set(after.floor, ['floor']));
    if (after.booths !== before.booths) after.booths?.forEach((b, i) => {
      const old = before.booths?.[i];
      if (old && b !== old) patches.push(set(b.x, ['booths', { _key: b._key }, 'x']), set(b.y, ['booths', { _key: b._key }, 'y']));
    });
    if (patches.length) save(patches);
  };
  const onUp = (e: PointerEvent) => {
    pan.current = null;
    const d = drag.current;
    drag.current = null;
    if (!d?.changed) return setLive(null);
    const after = d.move([point(e)[0] - d.from[0], point(e)[1] - d.from[1]], d.start);
    setLive(after);
    keep(d.start, after);
  };
  const onCancel = () => {
    pan.current = drag.current = null;
    setLive(null);
  };

  const moveBooth = (id: string) => ([dx, dy]: P, v: PlanValue): PlanValue => ({ ...v, booths: v.booths!.map((b) => (b._key === id ? { ...b, x: round(b.x + dx), y: round(b.y + dy) } : b)) });
  const moveCorner = (i: number) => ([dx, dy]: P, v: PlanValue): PlanValue => {
    const list = v.floor!.corners!, prev = (i + list.length - 1) % list.length;
    return {
      ...v,
      floor: {
        ...v.floor,
        corners: list.map((c, n) => ({
          ...c,
          ...(n === i && { x: round(c.x + dx), y: round(c.y + dy) }),
          ...((n === i || n === prev) && c.bendX != null && { bendX: round(c.bendX + dx / 2), bendY: round(c.bendY! + dy / 2) }),
        })),
      },
    };
  };
  const ends = (i: number) => {
    const a = corners[i], b = corners[(i + 1) % corners.length];
    const straight: P = [(a.x + b.x) / 2, (a.y + b.y) / 2], bend: P = a.bendX != null ? [a.bendX, a.bendY!] : straight;
    return { a, b, bend, mid: [(straight[0] + bend[0]) / 2, (straight[1] + bend[1]) / 2] as P };
  };
  const bendEdge = (i: number) => {
    const { bend } = ends(i);
    return ([dx, dy]: P, v: PlanValue): PlanValue => ({ ...v, floor: { ...v.floor, corners: v.floor!.corners!.map((c, n) => (n === i ? { ...c, bendX: round(bend[0] + dx * 2), bendY: round(bend[1] + dy * 2) } : c)) } });
  };

  const booth = mode === 'booth' ? booths.find((b) => b._key === picked) : undefined;
  const edit = (b: Booth, field: 'id' | 'tenant' | 'r' | 'front', v: string | number) => save([v === '' ? unset(['booths', { _key: b._key }, field]) : set(v, ['booths', { _key: b._key }, field])]);
  const addBooth = () => {
    const from = booth ?? booths.at(-1);
    const letter = from?.id.match(/^[A-Z]+/)?.[0] ?? 'J';
    const no = Math.max(0, ...booths.filter((b) => b.id.replace(/\d/g, '') === letter).map((b) => +b.id.replace(/\D/g, ''))) + 1;
    // Ditaruh di samping booth yang dipilih, jadi satu barisan cukup beberapa klik.
    const a = from ? facing(from, center) : 0;
    const way = Math.cos(a) + 0.01 < 0 || (Math.abs(Math.cos(a)) < 0.01 && Math.sin(a) > 0) ? -1 : 1, side: P = [Math.cos(a) * way, -Math.sin(a) * way]; // selalu ke kanan atau ke bawah
    let [x, y] = from ? [from.x, from.y] : [view.x + view.w / 2, view.y + view.w / 3];
    while (booths.some((b) => Math.hypot(b.x - x, b.y - y) < s)) [x, y] = [x + side[0] * s * 1.6, y + side[1] * s * 1.6];
    const next: Booth = { _key: key(), _type: 'booth', id: `${letter}${no}`, x: round(x), y: round(y), r: from?.r ?? 0, ...(from ? from.front && { front: from.front } : { front: 'down' }) };
    save([setIfMissing([], ['booths']), insert([next], 'after', ['booths', -1])]);
    setPicked(next._key);
  };
  const removeBooth = (b: Booth) => {
    save([unset(['booths', { _key: b._key }])]);
    setPicked(null);
  };

  const cornerAt = mode === 'floor' && !isRound ? corners.findIndex((c) => c._key === picked) : -1;
  const edgeAt = mode === 'floor' && !isRound ? corners.findIndex((c) => `edge-${c._key}` === picked) : -1;
  const removeCorner = (i: number) => {
    saveCorners(corners.filter((_, n) => n !== i));
    setPicked(null);
  };
  const splitEdge = (i: number) => {
    const { a, b, bend, mid } = ends(i), bent = a.bendX != null;
    const half = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const fresh = corner(...mid, bent ? half(bend, [b.x, b.y]) : undefined);
    const first = bent ? half([a.x, a.y], bend) : undefined;
    saveCorners(corners.flatMap((c, n) => (n === i ? [{ ...c, ...(first && { bendX: round(first[0]), bendY: round(first[1]) }) }, fresh] : [c])));
    setPicked(fresh._key);
  };
  const straighten = (i: number) => saveCorners(corners.map((c, n) => (n === i ? { _key: c._key, _type: c._type, x: c.x, y: c.y } : c)));
  const reshape = (shape: 'round' | 'free') => {
    const xs = edge.map((p) => p[0]), ys = edge.map((p) => p[1]), x1 = Math.min(...xs), x2 = Math.max(...xs), y1 = Math.min(...ys), y2 = Math.max(...ys);
    const floor = { ...value.floor, shape };
    if (shape === 'round' && edge.length) saveFloor({ x: center.x, y: center.y, r: round(Math.min(x2 - x1, y2 - y1) / 2), ...floor });
    else if (shape === 'free' && edge.length && corners.length < 3) saveFloor({ ...floor, corners: [corner(x1, y1), corner(x2, y1), corner(x2, y2), corner(x1, y2)] });
    else saveFloor(shape === 'free' && corners.length < 3 ? blankPlan().floor : { x: 500, y: 450, r: 250, ...floor });
    setPicked(null);
  };
  const resize = (k: number) => {
    const cx = view.x + view.w / 2, cy = view.y + view.w / 3;
    save([set({ x: round(cx + (place.x - cx) * k), y: round(cy + (place.y - cy) * k), w: round(place.w * k) }, ['place'])]);
  };

  // Panah menggeser yang dipilih, Shift untuk langkah besar. Disimpan saat tombolnya dilepas.
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1;
    const by = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] } as Record<string, P>)[e.key];
    if (e.key === 'Escape') setPicked(null);
    if (readOnly) return;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (booth) removeBooth(booth);
      else if (cornerAt >= 0 && corners.length > 3) removeCorner(cornerAt);
      else return;
      e.preventDefault();
    }
    const move = booth ? moveBooth(booth._key) : cornerAt >= 0 ? moveCorner(cornerAt) : null;
    if (!by || !move) return;
    e.preventDefault();
    setLive(move(by, value));
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (live && !drag.current && e.key.startsWith('Arrow')) keep(saved ?? {}, live);
  };

  const button = (label: ReactNode, act: () => void, on?: boolean, off = readOnly) => <button type="button" className={css.button} aria-pressed={on} disabled={off} onClick={act}>{label}</button>;
  const help = {
    image: picture ? 'Besarkan atau kecilkan gambarnya sampai kotak booth di gambar sama besar dengan kotak contoh kuning. Geser gambarnya kalau perlu.' : 'Upload gambar denahnya di kolom di atas dulu. Gambar ini cuma buat menjiplak, tidak tampil di situs.',
    floor: isRound ? 'Geser titik tengahnya, atau tarik titik di tepi buat mengubah ukuran.' : 'Tarik titik besar buat memindah sudut. Tarik titik kecil di tengah garis buat melengkungkannya.',
    booth: 'Geser booth ke tempatnya. Garis tebal adalah sisi depan meja. Nomor M untuk booth utama, selain itu booth biasa.',
  }[mode];

  return (
    <div className={css.editor}>
      <div className={css.bar} role="group" aria-label="Yang diatur">
        {modes.map(([m, label]) => <span key={m}>{button(label, () => { setMode(m); setPicked(null); }, mode === m, false)}</span>)}
        <span className={css.gap} />
        {button('Perkecil', () => zoom(1.25), undefined, false)}
        {button('Perbesar', () => zoom(0.8), undefined, false)}
        {button('Lihat semua', () => setView(whole()), undefined, false)}
      </div>
      <p className={css.help}>{help}</p>

      <svg
        ref={svg} className={css.map} viewBox={`${view.x} ${view.y} ${view.w} ${view.w / 1.5}`} tabIndex={0} role="application" aria-label="Denah"
        onPointerDown={(e) => {
          if (e.button) return;
          setPicked(null);
          pan.current = { x: e.clientX, y: e.clientY, view };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel} onKeyDown={onKey} onKeyUp={onKeyUp}
      >
        {picture && (
          <image
            href={picture.src} x={place.x} y={place.y} width={place.w} height={place.w * picture.ratio} preserveAspectRatio="none" className={mode === 'image' && !readOnly ? css.grab : undefined}
            onPointerDown={mode === 'image' ? (e) => grab(e, ([dx, dy], v) => ({ ...v, place: { ...(v.place ?? START), x: round(place.x + dx), y: round(place.y + dy) } })) : undefined}
          />
        )}
        {edge.length > 2 && <polygon className={css.floor} points={edge.map((p) => p.map((n) => n.toFixed(1)).join()).join(' ')} />}
        {base?.pillars.map(([x, y]) => <circle key={`${x} ${y}`} className={css.fixed} cx={x} cy={y} r="10" />)}
        {base && <rect className={css.fixed} x={base.gate.x - base.gate.w / 2} y={base.gate.y - 12} width={base.gate.w} height="24" transform={`rotate(${base.gate.r} ${base.gate.x} ${base.gate.y})`} />}

        <g className={mode === 'booth' ? undefined : css.still}>
          {inOrder(booths).map((b) => {
            const on = b._key === picked, [light, dark] = b.id[0] === 'M' ? mainTone : tones[0];
            return (
              <g key={b._key} transform={`translate(${b.x} ${b.y})`} className={readOnly ? undefined : css.grab} onPointerDown={(e) => { setPicked(b._key); svg.current!.focus({ preventScroll: true }); grab(e, moveBooth(b._key)); if (readOnly) e.stopPropagation(); }}>
                <g transform={`rotate(${(-facing(b, center) * 180) / Math.PI})`}>
                  <rect x={-size / 2} y={-size / 2} width={size} height={size} rx="3" fill={on ? '#ffc21f' : light} stroke="#0f1012" strokeWidth={on ? 3 : 1} />
                  <rect x={-size / 2} y={size / 2 - 7} width={size} height="7" fill={on ? '#0f1012' : dark} />
                </g>
                <text fontSize={size * 0.34}>{b.id}</text>
              </g>
            );
          })}
        </g>

        {mode === 'image' && picture && !booths.length && <rect className={css.sample} x={view.x + view.w / 2 - size / 2} y={view.y + view.w / 3 - size / 2} width={size} height={size} />}
        {mode === 'floor' && !readOnly && (isRound ? (
          <>
            <circle className={css.handle} cx={value.floor?.x} cy={value.floor?.y} r={dot} onPointerDown={(e) => grab(e, ([dx, dy], v) => ({ ...v, floor: { ...v.floor, x: round(v.floor!.x! + dx), y: round(v.floor!.y! + dy) } }))} />
            <circle className={css.handle} cx={(value.floor?.x ?? 0) + (value.floor?.r ?? 0)} cy={value.floor?.y} r={dot} onPointerDown={(e) => grab(e, ([dx], v) => ({ ...v, floor: { ...v.floor, r: round(Math.max(s * 2, v.floor!.r! + dx)) } }))} />
          </>
        ) : (
          <>
            {corners.map((c, i) => {
              const [x, y] = ends(i).mid, id = `edge-${c._key}`;
              return <circle key={id} className={css.bend} data-on={picked === id || undefined} cx={x} cy={y} r={dot * 0.75} onPointerDown={(e) => { setPicked(id); grab(e, bendEdge(i)); }} />;
            })}
            {corners.map((c, i) => <circle key={c._key} className={css.handle} data-on={picked === c._key || undefined} cx={c.x} cy={c.y} r={dot * 1.2} onPointerDown={(e) => { setPicked(c._key); svg.current!.focus({ preventScroll: true }); grab(e, moveCorner(i)); }} />)}
          </>
        ))}
      </svg>

      {mode === 'image' && picture && (
        <div className={css.bar}>
          {button('Gambar −10%', () => resize(0.9))}
          {button('−1%', () => resize(0.99))}
          {button('+1%', () => resize(1.01))}
          {button('Gambar +10%', () => resize(1.1))}
        </div>
      )}

      {mode === 'floor' && (
        <div className={css.bar}>
          {button('Bersudut', () => reshape('free'), !isRound)}
          {button('Lingkaran', () => reshape('round'), isRound)}
          <span className={css.gap} />
          {cornerAt >= 0 && button('Hapus sudut ini', () => removeCorner(cornerAt), undefined, readOnly || corners.length < 4)}
          {edgeAt >= 0 && button('Tambah sudut di garis ini', () => splitEdge(edgeAt))}
          {edgeAt >= 0 && corners[edgeAt].bendX != null && button('Luruskan garis ini', () => straighten(edgeAt))}
        </div>
      )}

      {mode === 'booth' && (
        <>
          <div className={css.bar}>
            {button('Tambah booth', addBooth)}
            {booth && (
              <>
                <Field label="Nomor" value={booth.id} readOnly={readOnly} onSave={(v) => edit(booth, 'id', v.trim().toUpperCase())} />
                <Field label="Putaran (derajat)" type="number" value={booth.r ?? 0} readOnly={readOnly} onSave={(v) => edit(booth, 'r', Number(v) || 0)} />
                {button('Putar 15°', () => edit(booth, 'r', round(((booth.r ?? 0) + 15) % 360)))}
                <label className={css.field}>
                  <span>Menghadap</span>
                  <select value={booth.front ?? ''} disabled={readOnly} onChange={(e) => edit(booth, 'front', e.target.value)}>
                    {Object.entries(fronts).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
                  </select>
                </label>
                {button(`Hapus ${booth.id}`, () => removeBooth(booth))}
              </>
            )}
          </div>
          <ul className={css.list} aria-label="Tenant per booth">
            {inOrder(booths).map((b) => (
              <li key={b._key}>
                {button(b.id || '?', () => setPicked(b._key), b._key === picked, false)}
                <Field hidden label={`Tenant ${b.id}`} placeholder="Nama tenant" value={b.tenant ?? ''} readOnly={readOnly} onFocus={() => setPicked(b._key)} onSave={(v) => edit(b, 'tenant', v.trim())} />
              </li>
            ))}
          </ul>
        </>
      )}
      <p className={css.help} role="status">{wrong ? `Belum bisa dipublish: ${wrong}.` : `Denah siap, ${booths.length} booth.`}</p>
    </div>
  );
}

/** Alamat gambar dari referensi Sanity, misalnya image-abc-1279x1600-webp. */
const pictureOf = (ref?: string) => {
  const [, id, w, h, ext] = ref?.match(/^image-(\w+)-(\d+)x(\d+)-(\w+)$/) ?? [];
  return id ? { src: `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${w}x${h}.${ext}?w=2000&fit=max&auto=format`, ratio: +h / +w } : undefined;
};

export function VenueInput({ value, readOnly, onChange }: ObjectInputProps) {
  const image = useFormValue(['image']) as { asset?: { _ref?: string } } | undefined;
  const vol = useFormValue(['vol']) as number | undefined;
  return <VenueEditor value={value as PlanValue | undefined} picture={pictureOf(image?.asset?._ref)} vol={vol} readOnly={readOnly} onPatch={onChange} />;
}
