import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

/**
 * Generates the XML sitemap for public indexable routes using the canonical HTTPS origin.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/movie`,
      lastModified,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/youtube-seo`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
  ];
}
