import Link from 'next/link';
import { Page, PageHead } from '@/components/page';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <Page>
      <PageHead title="This page is not here">The address may be mistyped, or the page has moved. Halaman ini tidak ada.</PageHead>
      <div className="wrap lost"><Link className="btn btn-main" href="/">Back to home</Link><Link className="btn" href="/events">See the events</Link></div>
    </Page>
  );
}
