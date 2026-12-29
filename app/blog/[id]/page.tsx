import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogDetail from '../../../components/blog/BlogDetail';
import { getImageUrl } from '../../../lib/imageUtils';
import { pageMetadata } from '../../../lib/seo';
import { blogDate, getBlog, getBlogs, toBlogPost } from '../../../services/public';

const OTHER_POSTS = 4;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const blog = await getBlog((await params).id);
  if (!blog) return {};
  return pageMetadata({
    title: blog.title,
    description: blog.excerpt,
    path: `/blog/${blog.id}`,
    image: getImageUrl(blog.thumbnail || blog.images?.[0]),
    type: 'article',
    publishedTime: blogDate(blog),
  });
}

export default async function BlogDetailPage({ params }: Props) {
  const { id } = await params;
  const [blog, all] = await Promise.all([getBlog(id), getBlogs()]);
  if (!blog) notFound();

  const images = (blog.images ?? []).map(getImageUrl).filter(Boolean);
  return (
    <BlogDetail
      blog={{
        id: blog.id,
        title: blog.title,
        excerpt: blog.excerpt ?? '',
        date: blogDate(blog),
        thumbnail: getImageUrl(blog.thumbnail) || images[0] || '',
        images,
        fullContent: blog.fullContent ?? '',
      }}
      otherBlogs={all
        .filter((other) => other.id !== blog.id)
        .slice(0, OTHER_POSTS)
        .map(toBlogPost)}
    />
  );
}
