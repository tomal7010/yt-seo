import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

/**
 * Generates robots.txt rules disallowing private/API routes and pointing to the HTTPS sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/login'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
