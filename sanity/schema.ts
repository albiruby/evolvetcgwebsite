import { defineArrayMember, defineField, defineType, type CustomValidator } from 'sanity';
import { categories, statusLabel } from '@/lib/events';
import { problem, toPlan, type RawPlan } from '@/lib/plan';
import { VenueInput, blankPlan } from './venue-editor';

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

/** Satu nomor edisi hanya boleh dipakai satu dokumen per jenis. */
const freeVol = (type: string, label: string): CustomValidator<number | undefined> => async (vol, { document, getClient }) => {
  if (!vol || !document) return true;
  const id = document._id.replace(/^drafts\./, '');
  const taken = await getClient({ apiVersion: '2026-12-01' }).fetch<number>('count(*[_type == $type && vol == $vol && !(_id in [$id, "drafts." + $id])])', { type, vol, id });
  return taken ? `${label} ${vol} sudah ada` : true;
};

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
        r.custom(freeVol('event', 'Vol.')),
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

const number = (name: string) => defineField({ name, type: 'number' });

/** Isinya diatur lewat editor denah, bukan diketik satu per satu. */
const venuePlan = defineType({
  name: 'venuePlan',
  title: 'Denah',
  type: 'object',
  components: { input: VenueInput },
  validation: (r) => r.custom((v) => problem(toPlan((v ?? {}) as RawPlan)) ?? true),
  fields: [
    defineField({ name: 'place', title: 'Letak gambar', type: 'object', fields: [number('x'), number('y'), number('w')] }),
    defineField({
      name: 'floor',
      title: 'Lantai',
      type: 'object',
      fields: [
        defineField({ name: 'shape', type: 'string' }),
        number('x'), number('y'), number('r'),
        defineField({ name: 'corners', type: 'array', of: [defineArrayMember({ name: 'corner', type: 'object', fields: [number('x'), number('y'), number('bendX'), number('bendY')] })] }),
      ],
    }),
    defineField({
      name: 'booths',
      title: 'Booth',
      type: 'array',
      of: [defineArrayMember({ name: 'booth', type: 'object', fields: [defineField({ name: 'id', type: 'string' }), defineField({ name: 'tenant', type: 'string' }), number('x'), number('y'), number('r'), defineField({ name: 'front', type: 'string' })] })],
    }),
  ],
});

const venueMap = defineType({
  name: 'venueMap',
  title: 'Denah 3D',
  type: 'document',
  fields: [
    defineField({
      name: 'vol',
      title: 'Nomor edisi (Vol.)',
      description: 'Sama dengan nomor di Event. Denahnya tampil di halaman edisi itu dan di halaman Venue.',
      type: 'number',
      validation: (r) => [r.required().integer().positive().error('Isi dengan angka bulat, mulai dari 1'), r.custom(freeVol('venueMap', 'Denah Vol.'))],
    }),
    defineField({ name: 'image', title: 'Gambar denah', description: 'Buat dijiplak di editor. Tidak tampil di situs, tapi isi CMS ini bisa dibaca publik.', type: 'image', options: { accept: 'image/*' } }),
    defineField({ name: 'plan', title: 'Denah', type: 'venuePlan', initialValue: blankPlan }),
  ],
  preview: { select: { vol: 'vol', media: 'image' }, prepare: ({ vol, media }) => ({ title: vol ? `Denah Vol. ${vol}` : 'Denah baru', media }) },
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

export const types = [text('shortText', 'Teks', 'string'), text('longText', 'Teks', 'text'), text('optionalText', 'Teks', 'string', true), photo, event, venuePlan, venueMap, homePhotos];
