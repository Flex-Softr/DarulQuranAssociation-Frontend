import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/seo';
import { getBlogs, getDonationCategories, getNotices, getPrograms } from '../services/public';

// Built on request: the API is not reachable while the image is built
export const dynamic = 'force-dynamic';

const STATIC_PATHS = [
  '',
  '/about',
  '/programs',
  '/gallery',
  '/get-involved',
  '/blog',
  '/notice',
  '/donation',
  '/contact',
  '/privacy-policy',
  '/term-and-condition',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [programs, blogs, notices, funds] = await Promise.all([
    getPrograms(),
    getBlogs(),
    getNotices(),
    getDonationCategories(),
  ]);
  const entry = (path: string, updatedAt?: string) => ({
    url: `${SITE_URL}${path}`,
    ...(updatedAt ? { lastModified: updatedAt } : {}),
  });
  return [
    ...STATIC_PATHS.map((path) => entry(path)),
    ...programs.map((item) => entry(`/programs/${item.id}`, item.updatedAt)),
    ...blogs.map((item) => entry(`/blog/${item.id}`, item.updatedAt)),
    ...notices.map((item) => entry(`/notice/${item.id}`, item.updatedAt)),
    ...funds.map((item) => entry(`/donation/${encodeURIComponent(item.slug)}`, item.updatedAt)),
  ];
}
