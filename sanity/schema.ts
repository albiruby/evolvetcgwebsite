import { defineArrayMember, defineField, defineType } from 'sanity';
import { categories, statusLabel } from '@/lib/events';

const required = 'Wajib diisi';

/** Satu isian dalam dua bahasa. */
const text = (name: string, title: string, type: 'string' | 'text', optional = false) =>
  defineType({
    name,
    title,
    type: 'object',
    options: { columns: type === 'string' ? 2 : 1 },
    fields: (['en', 'id'] as const).map((lang) => defineField({ name: lang, title: lang === 'en' ? 'Inggris' : 'Indonesia', type, validation: (r) => (optional ? r : r.required().error(required)) })),
    validation: (r) => r.custom((v?: { en?: string; id?: string }) => !v || !v.en === !v.id || 'Isi dua-duanya, Inggris dan Indonesia'),
  });

const photo = defineType({
  name: 'photo',
  title: 'Foto',
  type: 'image',
  options: { accept: 'image/*' },
  validation: (r) => r.required().assetRequired().error('Gambarnya belum dipilih'),
  fields: [
    defineField({ name: 'alt', title: 'Isi gambar', description: 'Dibaca oleh pembaca layar.', type: 'shortText', validation: (r) => r.required().error(required) }),
    defineField({ name: 'caption', title: 'Keterangan', description: 'Tampil di bawah foto.', type: 'shortText', validation: (r) => r.required().error(required) }),
  ],
});

const event = defineType({
  name: 'event',
  title: 'Event',
  type: 'document',
  orderings: [{ title: 'Terbaru', name: 'newest', by: [{ field: 'start', direction: 'desc' }] }],
  fields: [
    defineField({
      name: 'vol',
      title: 'Nomor edisi (Vol.)',
      description: 'Dipakai di alamat halamannya: 6 jadi /events/vol-6.',
      type: 'number',
      validation: (r) => [
        r.required().integer().positive().error('Isi dengan angka bulat, mulai dari 1'),
        r.custom(async (vol, { document, getClient }) => {
          if (!vol || !document) return true;
          const id = document._id.replace(/^drafts\./, '');
          const taken = await getClient({ apiVersion: '2026-12-01' }).fetch<number>('count(*[_type == "event" && vol == $vol && !(_id in [$id, "drafts." + $id])])', { vol, id });
          return taken ? `Vol. ${vol} sudah ada` : true;
        }),
      ],
    }),
    defineField({ name: 'title', title: 'Judul', type: 'string', validation: (r) => r.required().error(required) }),
    defineField({
      name: 'status',
      title: 'Status',
      description: 'Ganti ke Selesai setelah acaranya lewat.',
      type: 'string',
      options: { list: Object.entries(statusLabel).map(([value, label]) => ({ value, title: label.id })), layout: 'radio' },
      initialValue: 'upcoming',
      validation: (r) => r.required().error(required),
    }),
    defineField({
      name: 'categories',
      title: 'Jenis',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: { list: categories.map(({ id, label }) => ({ value: id, title: label.id })) },
      initialValue: ['tcg'],
      validation: (r) => r.required().min(1).error('Pilih minimal satu'),
    }),
    defineField({ name: 'start', title: 'Hari pertama', type: 'date', validation: (r) => r.required().error(required) }),
    defineField({ name: 'end', title: 'Hari terakhir', type: 'date', validation: (r) => r.required().min(r.valueOfField('start')).error('Isi dengan tanggal yang sama atau setelah hari pertama') }),
    defineField({ name: 'hours', title: 'Jam buka', description: 'Boleh kosong. Contoh: 10:00 to 22:00 dan 10.00 sampai 22.00.', type: 'optionalText' }),
    defineField({ name: 'hall', title: 'Atrium', description: 'Boleh kosong. Contoh: East Atrium.', type: 'string' }),
    defineField({
      name: 'mall',
      title: 'Mall',
      description: 'Tulis sama persis dengan edisi lain di mall yang sama, karena jumlah mall dihitung dari sini.',
      type: 'string',
      validation: (r) => r.required().regex(/^[^,]+$/).error('Wajib diisi, tanpa koma'),
    }),
    defineField({ name: 'city', title: 'Kota dan provinsi', description: 'Contoh: Tangerang Selatan, Banten.', type: 'string', validation: (r) => r.required().error(required) }),
    defineField({ name: 'booths', title: 'Jumlah booth', description: 'Kapasitas di denah. Boleh kosong.', type: 'number', validation: (r) => r.integer().positive().error('Isi dengan angka bulat, mulai dari 1') }),
    defineField({ name: 'summary', title: 'Ringkasan', description: 'Satu kalimat untuk daftar event.', type: 'longText', validation: (r) => r.required().error(required) }),
    defineField({ name: 'body', title: 'Cerita', description: 'Satu kotak untuk satu paragraf.', type: 'array', of: [defineArrayMember({ type: 'longText' })], validation: (r) => r.required().min(1).error('Isi minimal satu paragraf') }),
    defineField({
      name: 'facts',
      title: 'Info tambahan',
      description: 'Contoh: Sponsor, Hobby Headquarter Indonesia. Jangan isi kontak pribadi, karena isi CMS ini bisa dibaca publik.',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'fact',
          title: 'Info',
          type: 'object',
          fields: [
            defineField({ name: 'label', title: 'Nama info', type: 'shortText', validation: (r) => r.required().error(required) }),
            defineField({ name: 'value', title: 'Isi', type: 'shortText', validation: (r) => r.required().error(required) }),
          ],
          preview: { select: { title: 'label.id', subtitle: 'value.id' } },
        }),
      ],
    }),
    defineField({ name: 'cover', title: 'Poster', type: 'photo', validation: (r) => r.required().error(required) }),
    defineField({ name: 'photos', title: 'Foto', description: 'Boleh kosong. Urutannya sama dengan di situs.', type: 'array', of: [defineArrayMember({ type: 'photo' })] }),
  ],
  preview: {
    select: { vol: 'vol', title: 'title', start: 'start', media: 'cover' },
    prepare: ({ vol, title, start, media }) => ({ title, subtitle: [vol && `Vol. ${vol}`, start].filter(Boolean).join(', '), media }),
  },
});

/** Lima foto "Di lokasi" di beranda. Dokumennya cuma satu. */
const homePhotos = defineType({
  name: 'homePhotos',
  title: 'Foto beranda',
  type: 'document',
  fields: [
    defineField({ name: 'note', title: 'Kalimat di samping judul', type: 'longText', validation: (r) => r.required().error(required) }),
    defineField({ name: 'photos', title: 'Foto', description: 'Lima foto. Nomor 2 paling pas foto mendatar, sisanya foto tegak.', type: 'array', of: [defineArrayMember({ type: 'photo' })], validation: (r) => r.required().length(5).error('Harus lima foto') }),
  ],
  preview: { prepare: () => ({ title: 'Foto beranda' }) },
});

export const types = [text('shortText', 'Teks', 'string'), text('longText', 'Teks', 'text'), text('optionalText', 'Teks', 'string', true), photo, event, homePhotos];
