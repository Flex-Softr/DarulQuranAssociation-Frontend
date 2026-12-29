'use client';

import * as React from 'react';
import Link from 'next/link';
import DonationForm from '../donation/DonationForm';
import Container from '../layout/Container';
import { useI18n } from '../i18n/LanguageProvider';
import { useTranslated } from '../../hooks/useTranslated';
import { formatFoundationName } from '../../lib/formatFoundationName';

const FALLBACK_IMAGE = '/img/hero.webp';
const SLIDE_DURATION_MS = 6000;

export type Slide = { id: string; image: string; title?: string; description?: string };

export default function Hero({ slides }: { slides: ReadonlyArray<Slide> }) {
  const { t } = useI18n();
  const [current, setCurrent] = React.useState(0);
  const shown = slides.length > 0 ? slides : [{ id: 'default', image: FALLBACK_IMAGE }];
  const slide: Slide = shown[current] ?? shown[0];
  const { text } = useTranslated({ title: slide.title, description: slide.description });

  React.useEffect(() => {
    if (shown.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Restarts after a manual choice, so a chosen slide stays for the full time
    const timer = setTimeout(() => setCurrent((index) => (index + 1) % shown.length), SLIDE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [current, shown.length]);

  return (
    <section>
      <div className="relative bg-emerald-950 pb-44 pt-16 md:pb-52 md:pt-28 lg:pt-36">
        {shown.map((item, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={item.id}
            src={item.image || FALLBACK_IMAGE}
            alt=""
            fetchPriority={index === 0 ? 'high' : 'low'}
            loading={index === 0 ? 'eager' : 'lazy'}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              item.id === slide.id ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-black/50" />

        <Container className="relative">
          <div className="text-white lg:px-24">
            <h1 className="mb-4 text-4xl font-bold leading-tight drop-shadow-lg sm:text-5xl lg:text-6xl">
              {formatFoundationName(text.title || t('heroTitle'))}
            </h1>
            <p className="max-w-3xl leading-relaxed text-gray-100 drop-shadow-md sm:text-lg lg:text-xl">
              {text.description || `${t('heroSubtitle')} ${t('regNoLabel')}: ${t('regNo')}`}
            </p>
            <div className="mt-8 flex flex-wrap gap-4 font-semibold md:text-xl">
              <Link href="/about" className="rounded-lg bg-brand px-6 py-3 transition hover:bg-brand-dark hover:shadow-lg">
                {t('learnMore')}
              </Link>
              <Link href="/programs" className="rounded-lg border border-white/30 bg-white/10 px-6 py-3 transition hover:bg-white/20">
                {t('programs')}
              </Link>
            </div>
            {shown.length > 1 ? (
              <div className="mt-8 flex gap-1">
                {shown.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrent(index)}
                    aria-label={`${index + 1} / ${shown.length}`}
                    aria-current={index === current ? 'true' : undefined}
                    className="group p-2"
                  >
                    <span
                      className={`block h-2 rounded-full transition-all ${
                        index === current ? 'w-8 bg-white' : 'w-2 bg-white/50 group-hover:bg-white/70'
                      }`}
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </Container>
      </div>

      {/* The form overlaps the picture but stays in the page flow, so nothing below has to guess its height */}
      <div id="donate" className="relative z-10 -mt-32 flex scroll-mt-24 justify-center px-4">
        <DonationForm />
      </div>
    </section>
  );
}
