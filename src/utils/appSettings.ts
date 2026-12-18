import { apiUrl } from '@/lib/api';

export interface AppSettingsData {
  whatsappUrl: string;
  telegramUrl: string;
}

const SETTINGS_CACHE_TTL_MS = 60_000;
let _cachedSettings: AppSettingsData | null = null;
let _cachedSettingsAt = 0;
let _inFlightSettingsPromise: Promise<AppSettingsData> | null = null;

/**
 * Fetches public CTA/contact settings from /api/settings with in-flight deduplication and short-lived caching.
 */
export async function fetchAppSettings(forceRefresh = false): Promise<AppSettingsData> {
  const now = Date.now();
  if (!forceRefresh && _cachedSettings && now - _cachedSettingsAt < SETTINGS_CACHE_TTL_MS) {
    return _cachedSettings;
  }

  if (_inFlightSettingsPromise && !forceRefresh) {
    return _inFlightSettingsPromise;
  }

  _inFlightSettingsPromise = (async () => {
    try {
      const res = await fetch(apiUrl('/api/settings'));
      if (res.ok) {
        const data = await res.json();
        _cachedSettings = {
          whatsappUrl: data.whatsappUrl || '',
          telegramUrl: data.telegramUrl || '',
        };
        _cachedSettingsAt = Date.now();
        return _cachedSettings;
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      _inFlightSettingsPromise = null;
    }

    return _cachedSettings || { whatsappUrl: '', telegramUrl: '' };
  })();

  return _inFlightSettingsPromise;
}
