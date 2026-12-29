import type { ReactNode } from 'react';
import { pageMetadata } from '../../lib/seo';

export const metadata = pageMetadata({ title: 'গোপনীয়তা নীতি', path: '/privacy-policy' });

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
