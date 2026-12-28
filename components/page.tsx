import { ViewTransition } from 'react';

// Isi halaman berganti halus, sedangkan header dan poster dengan nama sama tetap nyambung.
export function Page({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={{ 'nav-forward': 'from-right', 'nav-back': 'from-left', default: 'page-in' }} exit={{ 'nav-forward': 'to-left', 'nav-back': 'to-right', default: 'page-out' }} default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="page-head wrap">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
