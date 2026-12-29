import type { ReactNode } from 'react';
import { pageMetadata } from '../../lib/seo';

export const metadata = pageMetadata({ title: 'শর্তাবলি', path: '/term-and-condition' });

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
