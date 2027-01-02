import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { dataset, projectId } from '@/sanity/env';
import { types } from '@/sanity/schema';

// Halaman edit di /studio. Isinya dibaca situs lewat lib/content.ts.
export default defineConfig({
  name: 'default',
  title: 'Evolve TCG',
  basePath: '/studio',
  projectId,
  dataset,
  schema: { types, templates: (all) => all.filter((t) => t.schemaType !== 'homePhotos') },
  // "Foto beranda" cuma satu, jadi tidak bisa dihapus atau digandakan.
  document: { actions: (all, { schemaType }) => (schemaType === 'homePhotos' ? all.filter(({ action }) => action !== 'delete' && action !== 'duplicate') : all) },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Isi situs')
          .items([
            S.documentTypeListItem('event').title('Event').child(S.documentTypeList('event').title('Event').defaultOrdering([{ field: 'start', direction: 'desc' }])),
            S.documentTypeListItem('venueMap').title('Denah 3D').child(S.documentTypeList('venueMap').title('Denah 3D').defaultOrdering([{ field: 'vol', direction: 'desc' }])),
            S.listItem().title('Foto beranda').id('homePhotos').child(S.document().schemaType('homePhotos').documentId('homePhotos')),
          ]),
    }),
  ],
});
