import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
import 'react-phone-input-2/lib/style.css';
import LanguageProvider from '../components/i18n/LanguageProvider';
import SiteFrame from '../components/layout/SiteFrame';
import { AppToaster } from '../components/ui/toaster';
import { parseLang } from '../lib/lang';
import { SITE_DESCRIPTION, SITE_NAME, SITE_NAME_EN, SITE_URL } from '../lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | ${SITE_NAME_EN}`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  authors: [{ name: SITE_NAME_EN, url: SITE_URL }],
  creator: SITE_NAME_EN,
  publisher: SITE_NAME_EN,
  openGraph: {
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    locale: 'bn_BD',
    type: 'website',
    images: ['/img/hero.webp'],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#096f40' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Rendering in the visitor's language on the server avoids a flash of Bengali
  const lang = parseLang((await cookies()).get('lang')?.value);
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} className="h-full" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 font-sans text-gray-900" suppressHydrationWarning>
        <LanguageProvider initialLang={lang}>
          <SiteFrame>{children}</SiteFrame>
        </LanguageProvider>
        <AppToaster />
      </body>
    </html>
  );
}
