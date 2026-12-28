import { notFound } from 'next/navigation';

// Alamat yang tidak dikenal diteruskan ke not-found.tsx supaya tetap punya header dan footer.
export const dynamicParams = true;
export const generateStaticParams = () => [];
export default function Missing() {
  notFound();
}
