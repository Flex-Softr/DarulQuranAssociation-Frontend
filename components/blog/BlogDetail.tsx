'use client';

import Link from 'next/link';
import Container from '../layout/Container';
import RichText from '../ui/RichText';
import ShareButtons from '../ui/ShareButtons';
import BlogCard, { type BlogPost } from './BlogCard';
import { useI18n } from '../i18n/LanguageProvider';
import { useTranslated } from '../../hooks/useTranslated';
import { formatDate } from '../../lib/format';

export type BlogDetailData = {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  thumbnail: string;
  images: string[];
  fullContent: string;
};

function ImageGrid({ images, title }: { images: string[]; title: string }) {
  if (images.length === 0) return null;
  return (
    <div className={`my-8 grid grid-cols-1 gap-4 ${images.length > 1 ? 'sm:grid-cols-2' : ''}`}>
      {images.map((src) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          src={src}
          alt={title}
          loading="lazy"
          className="aspect-[16/10] h-full w-full rounded-xl border border-gray-200 object-cover"
        />
      ))}
    </div>
  );
}

export default function BlogDetail({ blog, otherBlogs }: { blog: BlogDetailData; otherBlogs: BlogPost[] }) {
  const { lang, t } = useI18n();
  const { text, pending } = useTranslated({ title: blog.title, excerpt: blog.excerpt });

  return (
    <article>
      <header className="relative flex min-h-[320px] items-center overflow-hidden bg-emerald-950 md:min-h-[420px]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: blog.thumbnail ? `url('${blog.thumbnail}')` : undefined }}
        >
          <div className="absolute inset-0 bg-black/70" />
        </div>
        <Container className="relative z-10 py-14 text-center md:py-20">
          <h1 className={`mb-4 text-3xl font-bold leading-tight text-white md:text-4xl ${pending ? 'animate-pulse' : ''}`}>
            {text.title}
          </h1>
          <time dateTime={blog.date} className="text-white/90">
            {formatDate(blog.date, lang)}
          </time>
        </Container>
      </header>

      <Container className="py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[3fr_2fr]">
          <div className="min-w-0">
            <p className={`text-lg font-medium leading-8 text-gray-800 md:text-xl ${pending ? 'animate-pulse' : ''}`}>{text.excerpt}</p>
            <ImageGrid images={blog.images.slice(0, 2)} title={text.title} />
            <RichText value={blog.fullContent} />
            <ImageGrid images={blog.images.slice(2)} title={text.title} />
          </div>

          <aside className="space-y-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="mb-4 text-xl font-bold">{t('shareTitle')}</h2>
              <ShareButtons title={text.title} />
            </section>

            <section className="rounded-3xl bg-brand px-6 py-8 text-center text-white shadow-lg">
              <p className="mb-6 text-2xl font-bold leading-relaxed">{t('ctaChangeTogether')}</p>
              <div className="flex flex-col gap-4 text-lg font-semibold">
                <Link href="/donation" className="rounded-xl bg-[#E9B454] px-5 py-3 text-[#0F2F10] transition hover:brightness-110">
                  {t('donate')}
                </Link>
                <Link href="/get-involved" className="rounded-xl border-2 border-white px-5 py-3 transition hover:bg-white hover:text-brand">
                  {t('becomeVolunteer')}
                </Link>
              </div>
            </section>

            {otherBlogs.length > 0 ? (
              <section className="rounded-2xl border border-gray-200 bg-white p-5">
                <h2 className="mb-4 text-xl font-bold">{t('relatedBlogs')}</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                  {otherBlogs.map((post) => (
                    <BlogCard key={post.id} post={post} />
                  ))}
                </div>
              </section>
            ) : null}
          </aside>
        </div>
      </Container>
    </article>
  );
}
