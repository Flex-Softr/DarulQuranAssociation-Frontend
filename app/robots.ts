import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      // Uploaded pictures live under /api/uploads and may appear in image search
      allow: ['/', '/api/uploads/'],
      disallow: ['/dashboard', '/admin', '/api/', '/profile', '/payment', '/login', '/forgot-password', '/reset-password'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
