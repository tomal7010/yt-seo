import { apiUrl } from '@/lib/api';
import type { AdItem, AdsApiResponse } from '@/types';

/**
 * Fetches active ads from the public `/api/ads` endpoint.
 * Returns an empty array on failure so ad delivery never disrupts page rendering.
 */
export async function fetchActiveAds(signal?: AbortSignal): Promise<AdItem[]> {
  try {
    const response = await fetch(apiUrl('/api/ads'), {
      method: 'GET',
      cache: 'no-store',
      signal,
    });

    if (!response.ok) {
      return [];
    }

    const data = (await response.json()) as AdsApiResponse;
    return Array.isArray(data.ads) ? data.ads : [];
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return [];
    }
    return [];
  }
}
