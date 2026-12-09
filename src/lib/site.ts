/**
 * Canonical HTTPS site origin without a trailing slash.
 * Upgrades any http:// environment value to https:// so SEO metadata and
 * sitemaps consistently reference the secure origin.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://bbtseotool.com'
)
  .replace(/^http:\/\//i, 'https://')
  .replace(/\/$/, '');
