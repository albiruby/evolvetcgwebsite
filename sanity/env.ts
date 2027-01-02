// Project ID bukan rahasia, jadi boleh ditulis di sini atau diisi lewat NEXT_PUBLIC_SANITY_PROJECT_ID di Vercel.
// Selama kosong, situs memakai data di lib/events.ts.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '';
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
