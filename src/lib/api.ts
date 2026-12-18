/**
 * Returns the configured external API base URL from NEXT_PUBLIC_API_URL without trailing slashes.
 * Throws a clear error if NEXT_PUBLIC_API_URL is missing.
 */
export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!configured) {
    const message =
      '[API Config] Missing required environment variable: NEXT_PUBLIC_API_URL. Please set NEXT_PUBLIC_API_URL to your backend API base URL.';
    console.error(message);
    throw new Error(message);
  }

  return configured.replace(/\/+$/, '');
}

/**
 * Resolves a backend endpoint path against NEXT_PUBLIC_API_URL without double slashes.
 */
export function apiUrl(path: string): string {
  const normalizedPath = `/${path.replace(/^\/+/, '')}`;
  const baseUrl = getApiBaseUrl();

  if (
    baseUrl.toLowerCase().endsWith('/api') &&
    (normalizedPath === '/api' || normalizedPath.startsWith('/api/'))
  ) {
    const strippedBase = baseUrl.slice(0, -4).replace(/\/+$/, '');
    return `${strippedBase}${normalizedPath}`;
  }

  return `${baseUrl}${normalizedPath}`;
}
