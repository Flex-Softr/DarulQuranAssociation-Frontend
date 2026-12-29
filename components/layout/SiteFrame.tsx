'use client';

import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import Container from '../../components/layout/Container';
import { usePathname } from 'next/navigation';
import TokenMonitor from '../../components/auth/TokenMonitor';

export default function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // The dashboard has its own sidebar and header (which mounts TokenMonitor)
  if (pathname === '/dashboard' || pathname?.startsWith('/dashboard/')) {
    return <>{children}</>;
  }

  if (pathname?.startsWith('/admin')) {
    return (
      <>
        <TokenMonitor />
        {children}
      </>
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr_auto]">
      <TokenMonitor />
      <Header />
      <main className="w-full">
    
          {children}
   
      </main>
      <Footer />
    </div>
  );
}


