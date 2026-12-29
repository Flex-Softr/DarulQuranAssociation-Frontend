import type { Metadata } from 'next';
import Link from 'next/link';
import { T } from '../components/i18n/T';
import Container from '../components/layout/Container';
import Button from '../components/ui/Button';

export const metadata: Metadata = { title: 'পাতাটি পাওয়া যায়নি' };

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="text-6xl font-extrabold text-brand/30">404</p>
      <h1 className="mt-4 text-3xl font-bold text-gray-900">
        <T k="pageNotFoundTitle" />
      </h1>
      <p className="mx-auto mt-3 max-w-md text-gray-600">
        <T k="pageNotFoundBody" />
      </p>
      <Button asChild className="mt-8">
        <Link href="/">
          <T k="backToHome" />
        </Link>
      </Button>
    </Container>
  );
}
