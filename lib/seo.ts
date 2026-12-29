import type { Metadata } from 'next';
import config from '../config';
import { excerpt } from './format';

export const SITE_NAME = 'দারুল কুরআন ওয়েলফেয়ার এসোসিয়েশন';
export const SITE_NAME_EN = 'DarulQuran Welfare Association';
export const SITE_URL = config.app.url.replace(/\/+$/, '');

export const SITE_DESCRIPTION =
  'দারুল কুরআন ওয়েলফেয়ার এসোসিয়েশন শিক্ষা, দাওয়াহ ও মানবকল্যাণে নিবেদিত একটি অরাজনৈতিক, অলাভজনক প্রতিষ্ঠান।';

type PageInfo = {
  title: string;
  description?: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
};

/** Title, description and social preview of one page */
export function pageMetadata({ title, description, path, image, type = 'website', publishedTime }: PageInfo): Metadata {
  const summary = excerpt(description, 160) || SITE_DESCRIPTION;
  const images = [image || '/img/hero.webp'];
  return {
    title,
    description: summary,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: summary,
      url: path,
      siteName: SITE_NAME,
      locale: 'bn_BD',
      images,
      ...(type === 'article' ? { type, publishedTime } : { type }),
    },
    twitter: { card: 'summary_large_image', title, description: summary, images },
  };
}
