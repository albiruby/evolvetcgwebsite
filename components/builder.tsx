'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Lang, Text } from '@/lib/i18n';
import { wa } from '@/lib/site';

const rolesWith = (record: Text) => ({
  en: [
    { id: 'tenant', label: 'Tenant', text: 'A table in a mall atrium, in front of people who came for cards and collectibles.', who: 'Shop name', what: 'What you sell', ask: "I'd like a booth at your next event", detail: 'We sell' },
    { id: 'sponsor', label: 'Sponsor', text: 'Your logo on the gate, banners, and our promo content. Our Instagram went from 300 to 886 followers by the second event.', who: 'Brand name', what: 'Product you want to show', ask: "I'd like to see the sponsorship proposal", detail: 'Our product' },
    { id: 'brand', label: 'Mall or brand', text: `Bring the space or the idea. We handle it from concept to load-out, as we have done ${record.en}.`, who: 'Mall, brand, or community', what: 'The event you have in mind', ask: "I'd like to plan an event with you", detail: 'The plan' },
  ],
  id: [
    { id: 'tenant', label: 'Tenant', text: 'Satu meja di atrium mall, di depan orang yang datang buat cari kartu dan collectibles.', who: 'Nama toko', what: 'Yang mau dijual', ask: 'mau buka booth di event berikutnya', detail: 'Yang saya jual' },
    { id: 'sponsor', label: 'Sponsor', text: 'Logo tampil di gate, banner, dan konten promosi kami. Sampai event kedua, follower Instagram kami naik dari 300 ke 886.', who: 'Nama brand', what: 'Produk yang mau dikenalkan', ask: 'mau minta proposal sponsor', detail: 'Produk kami' },
    { id: 'brand', label: 'Mall atau brand', text: `Tempat atau idenya dari kamu, konsep sampai bongkarnya dari kami. Sudah kami jalankan ${record.id}.`, who: 'Nama mall, brand, atau komunitas', what: 'Acara yang dibayangkan', ask: 'mau ajak kerja sama bikin event', detail: 'Rencananya' },
  ],
});

const words = {
  en: { as: 'I am a', yours: 'Your message', send: 'Send on WhatsApp', hint: 'WhatsApp opens first. Nothing is sent until you press send there.' },
  id: { as: 'Mau ikut sebagai', yours: 'Pesan kamu', send: 'Kirim lewat WhatsApp', hint: 'WhatsApp terbuka dulu, pesannya baru terkirim setelah kamu tekan kirim.' },
};

const clean = (s: string) => s.trim().replace(/[.\s]+$/, '');

// Pesan WhatsApp disusun sambil diketik, jadi pengirim tahu persis apa yang terkirim.
export function Builder({ lang, record }: { lang: Lang; record: Text }) {
  const roles = rolesWith(record);
  const asked = useSearchParams().get('as');
  const [id, setId] = useState('tenant');
  const [who, setWho] = useState('');
  const [what, setWhat] = useState('');
  const pick = (role: string | null) => {
    if (roles.en.some((x) => x.id === role)) setId(role!);
  };
  useEffect(() => pick(asked), [asked]);
  // Link ke alamat yang sedang terbuka tidak mengubah `asked`, jadi perannya dibaca dari kliknya.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest('a');
      if (link && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) pick(new URLSearchParams(link.search).get('as'));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  const r = roles[lang].find((x) => x.id === id)!;
  const t = words[lang];
  const from = clean(who);
  const hello = lang === 'en' ? `Hi Evolve${from ? `, this is ${from}` : ''}. ${r.ask}.` : `Halo Evolve, saya${from ? ` dari ${from}` : ''} ${r.ask}.`;
  const message = `${hello}${clean(what) ? ` ${r.detail}: ${clean(what)}.` : ''}`;

  return (
    <div className="builder wrap">
      <div>
        <fieldset>
          <legend>{t.as}</legend>
          <div className="seg">
            {roles[lang].map((x) => (
              <label key={x.id}>
                <input type="radio" name="role" value={x.id} checked={x.id === id} onChange={() => setId(x.id)} />
                <span>{x.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="role" key={r.id}>{r.text}</p>
        <label className="field">{r.who}<input value={who} onChange={(e) => setWho(e.target.value)} maxLength={80} autoComplete="organization" /></label>
        <label className="field">{r.what}<input value={what} onChange={(e) => setWhat(e.target.value)} maxLength={160} autoComplete="off" /></label>
      </div>
      <div className="chat">
        <h2>{t.yours}</h2>
        <p className="bubble" aria-live="polite">{message}</p>
        <a className="btn btn-main" href={wa(message)} target="_blank" rel="noopener">{t.send}</a>
        <p className="hint">{t.hint}</p>
      </div>
    </div>
  );
}
