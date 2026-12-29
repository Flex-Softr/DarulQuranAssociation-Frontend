'use client';

import CardCarousel from '../ui/CardCarousel';
import BlogCard, { type BlogPost } from '../blog/BlogCard';
import { useI18n } from '../i18n/LanguageProvider';

export default function BlogList({ posts }: { posts: ReadonlyArray<BlogPost> }) {
  const { t } = useI18n();
  return <CardCarousel title={t('blog')} items={posts} moreHref="/blog" renderItem={(post) => <BlogCard post={post} />} />;
}
