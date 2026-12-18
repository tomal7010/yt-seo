/**
 * Canonical HTTPS site origin without a trailing slash.
 * Upgrades any http:// environment value to https:// so SEO metadata and
 * sitemaps consistently reference the secure origin.
 */
export const SITE_URL = (
  process.env.FRONTEND_SEO_ORIGIN || 'https://bbtseotool.xyz'
)
  .replace(/^http:\/\//i, 'https://')
  .replace(/\/$/, '');
