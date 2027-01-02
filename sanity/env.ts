// Project ID bukan rahasia, jadi boleh ditulis di sini atau diisi lewat NEXT_PUBLIC_SANITY_PROJECT_ID di Vercel.
// Selama CMS belum berisi event yang lengkap, situs memakai data di lib/events.ts.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'ppdud4xt';
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
