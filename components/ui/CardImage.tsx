'use client';

import { useState } from 'react';

/** Card picture. Keeps the grey box when the file is missing instead of a broken-image icon. */
export default function CardImage({ src, alt }: { src: string; alt: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  return (
    <div className="aspect-[16/10] w-full overflow-hidden bg-gray-200">
      {src && src !== failedSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : null}
    </div>
  );
}
