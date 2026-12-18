const DEFAULT_DEV_API_URL = 'http://localhost:5000';

/**
 * Returns the configured external API base URL without trailing slashes.
 * Defaults to http://localhost:5000 during local development.
 */
export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  return process.env.NODE_ENV === 'development' ? DEFAULT_DEV_API_URL : '';
}

/**
 * Resolves a backend endpoint path against NEXT_PUBLIC_API_URL.
 */
export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const baseUrl = getApiBaseUrl();
  return baseUrl ? `${baseUrl}${normalizedPath}` : normalizedPath;
}
