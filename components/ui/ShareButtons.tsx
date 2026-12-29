'use client';

import { useEffect, useState } from 'react';
import { FaFacebookF, FaLinkedinIn, FaWhatsapp, FaXTwitter } from 'react-icons/fa6';
import { Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '../i18n/LanguageProvider';

const buttonClass =
  'inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 transition-colors hover:bg-brand hover:text-white';

export default function ShareButtons({ title }: { title: string }) {
  const { t } = useI18n();
  // The address is only known in the browser
  const [url, setUrl] = useState('');
  useEffect(() => setUrl(window.location.origin + window.location.pathname), []);

  const u = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  const targets = [
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, icon: <FaFacebookF /> },
    { name: 'WhatsApp', href: `https://wa.me/?text=${text}%20${u}`, icon: <FaWhatsapp /> },
    { name: 'X', href: `https://twitter.com/intent/tweet?text=${text}&url=${u}`, icon: <FaXTwitter /> },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, icon: <FaLinkedinIn /> },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t('linkCopied'));
    } catch {
      toast.error(t('linkCopyFailed'));
    }
  };

  return (
    <div className="flex flex-wrap gap-3 print:hidden">
      {targets.map(({ name, href, icon }) => (
        <a
          key={name}
          href={url ? href : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t('shareTitle')}: ${name}`}
          title={name}
          className={buttonClass}
        >
          {icon}
        </a>
      ))}
      <button type="button" onClick={copy} aria-label={t('copyLink')} title={t('copyLink')} className={buttonClass}>
        <Link2 className="h-5 w-5" />
      </button>
    </div>
  );
}
