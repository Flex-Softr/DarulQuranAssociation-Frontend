'use client';

import { useCallback, useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useLoad } from '../../../hooks/useLoad';
import { getImageUrl } from '../../../lib/imageUtils';
import { getMemberPaymentDocument } from '../../../services/memberApplication';
import { Skeleton, buttonClass } from '../ui';

/** The bank slip of a member application, shown in place when it is a picture. */
export default function PaymentSlip({ url }: { url: string }) {
  // New slips are private and need the admin's token; old ones are ordinary uploads
  const isPrivate = url.includes('/members/documents/');
  const isPdf = /\.pdf$/i.test(url);
  const [broken, setBroken] = useState(false);

  const { data: src, failed, loading, reload } = useLoad(
    useCallback(
      async () => (isPrivate ? URL.createObjectURL(await getMemberPaymentDocument(url.split('/').pop() ?? '')) : getImageUrl(url)),
      [isPrivate, url]
    )
  );
  useEffect(() => () => { if (src?.startsWith('blob:')) URL.revokeObjectURL(src); }, [src]);

  if (failed) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dash-line bg-dash-ground p-4">
        <p className="flex-[1_1_200px] text-dash-muted">The slip could not be loaded. The file may be missing on the server.</p>
        <button type="button" className={buttonClass()} onClick={reload}>Try again</button>
      </div>
    );
  }
  if (loading || !src) return <Skeleton className="h-40" />;

  const picture = !isPdf && !broken;
  return (
    <div className="flex flex-col items-start gap-3">
      {picture && (
        <a href={src} target="_blank" rel="noopener noreferrer" aria-label="Open the slip in a new tab">
          {/* A private blob or an old upload of unknown size, so next/image cannot help here */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="Bank slip" onError={() => setBroken(true)} className="max-h-80 max-w-full rounded-lg border border-dash-line object-contain" />
        </a>
      )}
      <a href={src} target="_blank" rel="noopener noreferrer" className={buttonClass()}>
        <ExternalLink aria-hidden className="h-4 w-4" /> {isPdf ? 'Open PDF slip' : 'Open slip'}
      </a>
    </div>
  );
}
