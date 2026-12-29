import Link from 'next/link';
import Button from '../ui/Button';
import Container from '../layout/Container';
import GalleryGrid, { type GalleryMedia } from '../gallery/GalleryGrid';
import { T } from '../i18n/T';

/** Home page section with the newest pictures */
export default function Gallery({ items }: { items: ReadonlyArray<GalleryMedia> }) {
  if (items.length === 0) return null;
  return (
    <section className="py-10">
      <Container>
        <h2 className="mb-10 text-center text-4xl font-extrabold text-emerald-900 sm:text-5xl">
          <T k="gallery" />
        </h2>
        <GalleryGrid items={items} />
        <div className="mt-8 flex justify-center">
          <Button asChild className="px-6">
            <Link href="/gallery">
              <T k="readMore" />
            </Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
