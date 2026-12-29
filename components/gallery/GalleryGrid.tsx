'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Expand, Play, X } from 'lucide-react';
import { useI18n } from '../i18n/LanguageProvider';
import { Translated } from '../i18n/T';
import { getYouTubeId, youTubeEmbedUrl, youTubeThumbnail } from '../../lib/youtube';

export type GalleryMedia = {
  id: string;
  type: 'image' | 'video';
  src: string;
  title: string;
  category: string;
  year?: number;
};

function thumbnailOf(item: GalleryMedia): string {
  if (item.type === 'image') return item.src;
  const id = getYouTubeId(item.src);
  return id ? youTubeThumbnail(id) : '';
}

function Media({ item }: { item: GalleryMedia }) {
  if (item.type === 'image') {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={item.src} alt={item.title} className="mx-auto max-h-[78vh] max-w-full rounded-lg object-contain" />;
  }
  const id = getYouTubeId(item.src);
  if (!id) {
    return (
      <a href={item.src} target="_blank" rel="noopener noreferrer" className="block break-all text-center text-white underline">
        {item.src}
      </a>
    );
  }
  return (
    <iframe
      key={item.id}
      src={youTubeEmbedUrl(id, true)}
      title={item.title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      className="aspect-video w-full rounded-lg bg-black"
    />
  );
}

type LightboxProps = {
  items: ReadonlyArray<GalleryMedia>;
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
};

/** Full-screen viewer. Keys: Escape closes, arrows move. On touch screens a swipe moves. */
function Lightbox({ items, index, onChange, onClose }: LightboxProps) {
  const { t, lang } = useI18n();
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const touchStart = React.useRef<number | null>(null);
  const item = items[index];
  // In a right-to-left layout the next picture is on the left
  const forward = lang === 'ar' ? -1 : 1;

  const move = React.useCallback(
    (step: number) => onChange((index + step + items.length) % items.length),
    [index, items.length, onChange]
  );

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (items.length > 1 && event.key === 'ArrowRight') move(forward);
      if (items.length > 1 && event.key === 'ArrowLeft') move(-forward);
      if (event.key === 'Tab') {
        // Keep the focus inside the dialog
        const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button, a[href], iframe') ?? []);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [forward, items.length, move, onClose]);

  React.useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, []);

  const button = 'flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-gray-800 shadow hover:bg-white';

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={item.title || t('gallery')}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 sm:px-20"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onTouchStart={(event) => {
        touchStart.current = event.touches[0].clientX;
      }}
      onTouchEnd={(event) => {
        if (touchStart.current === null || items.length < 2) return;
        const distance = event.changedTouches[0].clientX - touchStart.current;
        touchStart.current = null;
        if (Math.abs(distance) > 50) move(distance < 0 ? forward : -forward);
      }}
    >
      <figure className="w-full max-w-5xl">
        <Media item={item} />
        {item.title ? (
          <figcaption className="mt-3 text-center text-white">
            <Translated>{item.title}</Translated>
          </figcaption>
        ) : null}
      </figure>
      <button ref={closeRef} type="button" onClick={onClose} aria-label={t('closeLabel')} className={`${button} absolute end-4 top-4`}>
        <X className="h-5 w-5" />
      </button>
      {items.length > 1 ? (
        <>
          <button type="button" onClick={() => move(-1)} aria-label={t('previous')} className={`${button} absolute bottom-4 start-4 sm:bottom-auto`}>
            <ChevronLeft className="h-6 w-6 rtl:rotate-180" />
          </button>
          <button type="button" onClick={() => move(1)} aria-label={t('next')} className={`${button} absolute bottom-4 end-4 sm:bottom-auto`}>
            <ChevronRight className="h-6 w-6 rtl:rotate-180" />
          </button>
        </>
      ) : null}
    </div>,
    document.body
  );
}

/** Picture and video tiles that open in a full-screen viewer */
export default function GalleryGrid({ items }: { items: ReadonlyArray<GalleryMedia> }) {
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);
  const close = React.useCallback(() => setOpenIndex(null), []);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-3">
        {items.map((item, index) => {
          const thumbnail = thumbnailOf(item);
          const Icon = item.type === 'video' ? Play : Expand;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={item.title}
              className="group relative block h-40 overflow-hidden rounded-2xl border border-gray-200 bg-gray-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand/50 sm:h-56 md:h-60"
            >
              {thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={thumbnail}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : null}
              <span
                className={`absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/40 group-focus-visible:bg-black/40 ${
                  item.type === 'video' ? '' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                }`}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-gray-800 shadow-lg">
                  <Icon className="h-5 w-5" />
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {openIndex !== null && items[openIndex] ? (
        <Lightbox items={items} index={openIndex} onChange={setOpenIndex} onClose={close} />
      ) : null}
    </>
  );
}
