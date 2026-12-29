'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Container from '../components/layout/Container';
import Button from '../components/ui/Button';
import { useI18n } from '../components/i18n/LanguageProvider';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useI18n();
  useEffect(() => console.error(error), [error]);

  return (
    <Container className="py-24 text-center">
      <h1 className="text-3xl font-bold text-gray-900">{t('pageErrorTitle')}</h1>
      <p className="mx-auto mt-3 max-w-md text-gray-600">{t('pageErrorBody')}</p>
      <div className="mt-8 flex justify-center gap-3">
        <Button onClick={reset}>{t('tryAgain')}</Button>
        <Button asChild variant="outline">
          <Link href="/">{t('backToHome')}</Link>
        </Button>
      </div>
    </Container>
  );
}
