'use client';

import { type FormEvent, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import logo from '../../public/img/logo-foundation.png';
import Container from '../../components/layout/Container';
import { useI18n } from '../../components/i18n/LanguageProvider';
import { FaFacebookF, FaLinkedinIn, FaYoutube } from "react-icons/fa6";
import { sendContactMessage } from '../../services/contact';
import { formatFoundationName } from '../../lib/formatFoundationName';

// Add the address of each page here. A network without an address is not shown.
const SOCIAL_LINKS = [
  { label: 'Facebook', href: '', icon: <FaFacebookF /> },
  { label: 'YouTube', href: '', icon: <FaYoutube /> },
  { label: 'LinkedIn', href: '', icon: <FaLinkedinIn /> },
].filter(({ href }) => href);

export default function Footer() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<'success' | 'failed' | null>(null);
  const year = new Date().getFullYear();

  // There is no newsletter service yet, so a request reaches the staff as a contact message
  const handleSubscribe = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const address = email.trim();
    if (!address || sending) return;
    setSending(true);
    setResult(null);
    const { success } = await sendContactMessage({
      name: 'Newsletter',
      email: address,
      subject: 'Newsletter subscription',
      message: `Please add ${address} to the newsletter.`,
    });
    setSending(false);
    setResult(success ? 'success' : 'failed');
    if (success) setEmail('');
  };

  return (
    <footer className="relative text-gray-100 mt-44 print:hidden">
      <div className="absolute inset-0 bg-emerald-950" />
      {/* footer background image */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <Image
          src="/img/bg-large.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <Container className="relative py-12 ">
        <div className="relative mb-12 -mt-40">
          <div className="relative mx-auto max-w-5xl rounded-[10px] bg-brand px-6 py-10 text-center text-white shadow-[0_25px_80px_rgba(8,70,36,0.35)]">
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[10px]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.08),transparent_55%),radial-gradient(circle_at_80%_30%,rgba(255,255,255,0.09),transparent_60%),radial-gradient(circle_at_30%_80%,rgba(255,255,255,0.06),transparent_65%)]" />
            </div>
            <div className="relative z-10">
              <h3 className="text-2xl font-semibold sm:text-3xl">{t('newsletterTitle')}</h3>
              <form onSubmit={handleSubscribe} className="mt-8 flex w-full flex-col items-center gap-4">
                <div className="relative w-full max-w-2xl">
                  <label htmlFor="footer-newsletter" className="sr-only">
                    {t('yourEmail')}
                  </label>
                  <input
                    id="footer-newsletter"
                    type="email"
                    required
                    maxLength={200}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={t('newsletterPlaceholder')}
                    className="h-14 w-full rounded-full border border-gray-300/40 bg-white px-6 pr-10 lg:pr-40 text-base text-emerald-900 placeholder:text-emerald-400 shadow-[0_18px_35px_rgba(9,67,35,0.18)] focus:border-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="absolute top-1/2 right-2 hidden -translate-y-1/2 rounded-full border-2 border-white bg-[#f2c233] px-8 py-2 text-base font-semibold text-emerald-900 shadow-[0_20px_40px_rgba(242,194,51,0.45)] transition hover:bg-[#ffd65c] sm:inline-flex"
                  >
                    {t('newsletterButton')}
                  </button>
                </div>
                <button
                  type="submit"
                    disabled={sending}
                  className="inline-flex w-full max-w-2xl items-center justify-center rounded-full border-4 border-white bg-[#f2c233] px-8 py-3 text-base font-semibold text-emerald-900 shadow-[0_18px_35px_rgba(242,194,51,0.4)] transition hover:bg-[#ffd65c] sm:hidden"
                >
                  {t('newsletterButton')}
                </button>
              </form>
              <p className="mt-4 min-h-[1.25rem] text-sm text-emerald-50" aria-live="polite">
                {result === 'success' ? t('newsletterSuccess') : null}
                {result === 'failed' ? t('newsletterFailed') : null}
              </p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 w-full ">
          <div className="space-y-4 ">
            <div className="inline-flex items-center gap-1">
              <Image src={logo} alt="logo" width={80} height={80} />
              <div className="text-3xl font-semibold">{formatFoundationName(t('foundationName'))}</div>
            </div>
            <p className="text-lg text-emerald-100/90 leading-7">
              {t('footerDescription')}
            </p>
            {SOCIAL_LINKS.length > 0 ? (
              <div className="flex items-center gap-3">
                {SOCIAL_LINKS.map(({ label, href, icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
                  >
                    {icon}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          <div className='pl-0 md:pl-16'>
            <h4 className="text-2xl font-semibold mb-4">{t('menu')}</h4>
            <ul className="space-y-2 text-emerald-100/90 text-lg">
              <li><Link href="/about" className="hover:underline">{t('about')}</Link></li>
              <li><Link href="/programs" className="hover:underline">{t('programs')}</Link></li>
              <li><Link href="/blog" className="hover:underline">{t('blog')}</Link></li>
              <li><Link href="/notice" className="hover:underline">{t('noticeBoard')}</Link></li>
              <li><Link href="/gallery" className="hover:underline">{t('gallery')}</Link></li>
            </ul>
          </div>
          <div className='pl-0 md:pl-10'>
            <h4 className="text-2xl font-semibold mb-4">{t('joinUs')}</h4>
            <ul className="space-y-2 text-lg text-emerald-100/90">
              <li><Link href="/get-involved?tab=regular" className="hover:underline">{t('regularDonor')}</Link></li>
              <li><Link href="/get-involved?tab=member" className="hover:underline">{t('lifetimeMember')}</Link></li>
              <li><Link href="/get-involved?tab=volunteer" className="hover:underline">{t('volunteer')}</Link></li>
            </ul>
          </div>
          <div className=' pl-0 md:pl-15'>
            <h4 className="text-2xl font-semibold mb-4">{t('others')}</h4>
            <ul className="space-y-2  text-lg text-emerald-100/90">
              <li><Link href="/contact" className="hover:underline">{t('contact')}</Link></li>
              <li><Link href="/term-and-condition" className="hover:underline">{t('termsConditions')}</Link></li>
              <li><Link href="/privacy-policy" className="hover:underline">{t('privacyPolicy')}</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-emerald-800/60 pt-4 text-center text-lg text-emerald-200">
          {t('copyright')} © {year} {t('foundationName')} - {t('allRightsReserved')}
        </div>
        <div className=" pt-4 text-center text-lg text-emerald-200">
          Developed by <a href="https://flexsoftr.com" className="hover:underline text-blue-400 text-xl pl-1" target="_blank" rel="noopener noreferrer">FlexSoftr</a>
        </div>
      </Container>
    </footer>
  );
}


