'use client';

import * as React from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, Autoplay, Navigation } from 'swiper/modules';
import 'swiper/css';
import Button from './Button';
import Container from '../layout/Container';
import { useI18n } from '../i18n/LanguageProvider';

type Props<T> = {
  title: string;
  items: ReadonlyArray<T>;
  moreHref: string;
  renderItem: (item: T) => React.ReactNode;
};

const arrowClass =
  'absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-emerald-600 shadow ring-1 ring-gray-200 hover:bg-emerald-50 disabled:opacity-40 [&.swiper-button-lock]:hidden';

/** Home page section: a heading, a row of cards that slides, and a link to the full list */
export default function CardCarousel<T extends { id: string }>({ title, items, moreHref, renderItem }: Props<T>) {
  const { t, lang } = useI18n();
  const [prevEl, setPrevEl] = React.useState<HTMLButtonElement | null>(null);
  const [nextEl, setNextEl] = React.useState<HTMLButtonElement | null>(null);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  if (items.length === 0) return null;

  return (
    <section className="py-10" dir={dir}>
      <Container>
        <h2 className="mb-10 text-center text-4xl font-extrabold text-emerald-900 sm:text-5xl">{title}</h2>
        <div className="relative">
          <button ref={setPrevEl} type="button" aria-label={t('previous')} className={`${arrowClass} -start-3 sm:-start-5`}>
            <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
          </button>
          <button ref={setNextEl} type="button" aria-label={t('next')} className={`${arrowClass} -end-3 sm:-end-5`}>
            <ChevronRight className="h-5 w-5 rtl:rotate-180" />
          </button>
          <Swiper
            // Swiper reads the direction only when it starts
            key={dir}
            dir={dir}
            modules={[Navigation, Autoplay, A11y]}
            navigation={{ prevEl, nextEl }}
            autoplay={{ delay: 5000, pauseOnMouseEnter: true, disableOnInteraction: true }}
            rewind
            spaceBetween={20}
            breakpoints={{
              0: { slidesPerView: 1 },
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            className="!pb-3"
          >
            {items.map((item) => (
              <SwiperSlide key={item.id}>{renderItem(item)}</SwiperSlide>
            ))}
          </Swiper>
        </div>
        <div className="mt-8 flex justify-center">
          <Button asChild className="px-6">
            <Link href={moreHref as Route}>{t('readMore')}</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
