import { projectId } from '@/sanity/env';
import { Studio } from './studio';

export const dynamic = 'force-static';

export default function StudioPage() {
  return projectId ? <Studio /> : <p style={{ margin: '2rem', fontFamily: 'sans-serif' }}>CMS belum tersambung. Isi Project ID Sanity di sanity/env.ts dulu.</p>;
}
