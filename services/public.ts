import 'server-only';
import config from '../config';
import { getImageUrl } from '../lib/imageUtils';
import { excerpt, yearOf } from '../lib/format';
import { createTtlCache } from '../lib/ttlCache';
import type { Program } from '../types/program';
import type { DonationCategory } from '../types/donationCategory';
import type { ActivityItem } from '../components/activity/ActivityCard';
import type { BlogPost } from '../components/blog/BlogCard';
import type { DonationItem } from '../components/donation/DonationCard';
import type { Notice } from '../components/notice/NoticeCard';
import type { GalleryMedia } from '../components/gallery/GalleryGrid';

/**
 * Read-only data for the public pages. Runs on the server only.
 *
 * Lists: a failed request is logged and gives an empty list, so one broken section
 * does not take the page down. Single items: "not found" gives null (the page answers
 * 404) and any other failure throws (the page shows the error screen), so a short
 * API outage never tells search engines that a page is gone.
 */

type ApiBlog = {
  id: string;
  title: string;
  excerpt: string;
  date?: string;
  thumbnail?: string;
  images?: string[];
  fullContent?: string;
  createdAt: string;
  updatedAt?: string;
};

type ApiNotice = {
  id: string;
  title: string;
  subTitle?: string;
  category?: string;
  date: string;
  fullContent?: string;
  updatedAt?: string;
};

type ApiGalleryItem = {
  id: string;
  title?: string;
  media: string;
  category?: string;
  type?: 'image' | 'video';
  createdAt?: string;
};

type ApiHeroImage = { id?: string; image: string; title?: string; description?: string; order?: number };

type Envelope<T> = { data?: T; pagination?: { totalPages?: number } };

const REQUEST_TIMEOUT_MS = 15000;
// The API never returns more than this per page
const MAX_PAGE_SIZE = 100;

async function load(path: string): Promise<Envelope<unknown> | null> {
  const response = await fetch(`${config.api.baseUrl}${path}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: 'no-store',
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GET ${path} failed: ${response.status}`);
  return (await response.json()) as Envelope<unknown>;
}

// All visitors reach the API through this server, so they share one rate limit there.
// Without this cache a busy quarter of an hour uses up the limit and every page goes empty.
const cachedLoad = createTtlCache(load, { ttlMs: 20_000, maxStaleMs: 60 * 60_000, maxEntries: 300 });

const request = <T>(path: string) => cachedLoad(path) as Promise<Envelope<T> | null>;

async function getList<T>(path: string): Promise<T[]> {
  try {
    const body = await request<T[]>(path);
    return Array.isArray(body?.data) ? body.data : [];
  } catch (error) {
    console.error(`Could not load ${path}:`, error);
    return [];
  }
}

async function getItem<T>(path: string): Promise<T | null> {
  return (await request<T>(path))?.data ?? null;
}

const isObjectId = (id: string): boolean => /^[0-9a-f]{24}$/i.test(id);

/* ---------- Programs ---------- */

export async function getPrograms(): Promise<Program[]> {
  try {
    const loadPage = (page: number) => request<Program[]>(`/programs?page=${page}&limit=${MAX_PAGE_SIZE}`);
    const first = await loadPage(1);
    const totalPages = first?.pagination?.totalPages ?? 1;
    const others = await Promise.all(Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => loadPage(i + 2)));
    return [first, ...others].flatMap((body) => body?.data ?? []);
  } catch (error) {
    console.error('Could not load programs:', error);
    return [];
  }
}

export const getProgram = async (id: string): Promise<Program | null> =>
  isObjectId(id) ? getItem<Program>(`/programs/${id}`) : null;

export const toActivityItem = (program: Program): ActivityItem => ({
  id: String(program.id),
  title: program.title ?? '',
  description: excerpt(program.subtitle || program.description, 120),
  image: getImageUrl(program.thumbnail),
  href: `/programs/${program.id}`,
});

/* ---------- Blog ---------- */

export const getBlogs = () => getList<ApiBlog>('/blogs');

export const getBlog = async (id: string): Promise<ApiBlog | null> =>
  isObjectId(id) ? getItem<ApiBlog>(`/blogs/${id}`) : null;

/** The date chosen in the dashboard, not the day the post was saved */
export const blogDate = (blog: ApiBlog): string => blog.date || blog.createdAt;

export const toBlogPost = (blog: ApiBlog): BlogPost => ({
  id: blog.id,
  title: blog.title ?? '',
  excerpt: excerpt(blog.excerpt, 120),
  date: blogDate(blog),
  image: getImageUrl(blog.thumbnail || blog.images?.[0]),
});

/* ---------- Notices ---------- */

export const getNotices = () => getList<ApiNotice>('/notices');

export const getNotice = async (id: string): Promise<ApiNotice | null> =>
  isObjectId(id) ? getItem<ApiNotice>(`/notices/${id}`) : null;

export const toNotice = (notice: ApiNotice): Notice => ({
  id: notice.id,
  title: notice.title ?? '',
  date: notice.date,
  tag: notice.category || undefined,
  excerpt: excerpt(notice.subTitle || notice.fullContent, 180),
});

/* ---------- Donation categories ---------- */

export const getDonationCategories = () => getList<DonationCategory>('/donation-categories');

export const getDonationCategory = (slug: string): Promise<DonationCategory | null> =>
  getItem<DonationCategory>(`/donation-categories/${encodeURIComponent(slug)}`);

export const toDonationItem = (category: DonationCategory): DonationItem => ({
  id: String(category.id ?? category.slug),
  title: category.title ?? '',
  description: excerpt(category.subtitle || category.description, 120),
  image: getImageUrl(category.thumbnail),
  href: `/donation/${encodeURIComponent(category.slug)}`,
});

/* ---------- Gallery ---------- */

export async function getGallery(type: 'image' | 'video' = 'image'): Promise<GalleryMedia[]> {
  const items = await getList<ApiGalleryItem>(`/gallery?type=${type}`);
  return items
    .filter((item) => item.media)
    .map((item) => ({
      id: item.id,
      type,
      src: type === 'video' ? item.media : getImageUrl(item.media),
      title: item.title ?? '',
      category: item.category ?? '',
      year: yearOf(item.createdAt),
    }));
}

/* ---------- Hero ---------- */

export type HeroSlide = { id: string; image: string; title?: string; description?: string };

export async function getHeroSlides(): Promise<HeroSlide[]> {
  const slides = await getList<ApiHeroImage>('/hero-images?isActive=true');
  return slides
    .filter((slide) => slide.image)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((slide, index) => ({
      id: slide.id ?? String(index),
      image: getImageUrl(slide.image),
      title: slide.title || undefined,
      description: slide.description || undefined,
    }));
}
