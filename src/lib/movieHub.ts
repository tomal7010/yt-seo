/**
 * Returns the configured external Movie Hub URL from NEXT_PUBLIC_MOVIE_HUB_URL,
 * trimmed with trailing slashes removed. Returns an empty string if unset.
 */
export function getMovieHubUrl(movieId?: string): string {
  const baseUrl = (process.env.NEXT_PUBLIC_MOVIE_HUB_URL || '')
    .trim()
    .replace(/\/+$/, '');

  if (!baseUrl) {
    return '';
  }

  const trimmedMovieId = movieId?.trim();
  if (!trimmedMovieId) {
    return baseUrl;
  }

  try {
    const url = new URL(baseUrl);
    url.searchParams.set('movie', trimmedMovieId);
    return url.toString();
  } catch {
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}movie=${encodeURIComponent(trimmedMovieId)}`;
  }
}
