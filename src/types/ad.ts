export type AdType = 'banner' | 'script';

export interface AdItem {
  id: string;
  title: string;
  adType: AdType;
  placements: string[];
  adCode: string;
  imageUrl: string;
  targetUrl: string;
}

export interface AdsApiResponse {
  ads: AdItem[];
  error?: string;
}
