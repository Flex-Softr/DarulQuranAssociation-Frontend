import type { Metadata } from 'next';
import './globals.css';
import 'react-phone-input-2/lib/style.css';
import LanguageProvider from '../components/i18n/LanguageProvider';
import SiteFrame from '../components/layout/SiteFrame';
import { AppToaster } from '../components/ui/toaster';

export const metadata: Metadata = {
  title: 'DarulQuran Welfare Association',
  description: 'DarulQuran Welfare Association is a non-profit organization dedicated to education, da\'wah, and human welfare.',
  keywords: ['DarulQuran Welfare Association', 'DarulQuran', 'Welfare Association', 'Islam', 'Education', 'Training', 'Children', 'Adults', 'Quran', 'Hadith', 'Islamic', 'Islamic Education', 'Islamic Training', 'Human Welfare'],
  authors: [{ name: 'DarulQuran Welfare Association', url: 'https://darulquranfoundation.org' }],
  creator: 'DarulQuran Welfare Association',
  publisher: 'DarulQuran Welfare Association',
  openGraph: {
    title: 'DarulQuran Welfare Association',
    description: 'DarulQuran Welfare Association is a non-profit organization dedicated to education, da\'wah, and human welfare.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 text-gray-900 font-sans" suppressHydrationWarning>
        <LanguageProvider>
          <SiteFrame>{children}</SiteFrame>
        </LanguageProvider>
        <AppToaster />
      </body>
    </html>
  );
}


