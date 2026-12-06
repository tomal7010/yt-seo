'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { AdItem } from '@/types';

export interface AdSlotProps {
  placement: string;
  ads: AdItem[];
  className?: string;
}

function getSafeTargetUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|\/)/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

interface ScriptAdBlockProps {
  adCode: string;
}

function ScriptAdBlock({ adCode }: ScriptAdBlockProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = '';
    const trimmedCode = adCode.trim();
    if (!trimmedCode) return;

    const range = document.createRange();
    range.selectNodeContents(container);
    const fragment = range.createContextualFragment(trimmedCode);
    container.appendChild(fragment);

    return () => {
      container.innerHTML = '';
    };
  }, [adCode]);

  return (
    <div
      ref={containerRef}
      suppressHydrationWarning
      className="w-full flex justify-center overflow-hidden rounded-xl"
    />
  );
}

interface BannerAdBlockProps {
  ad: AdItem;
  onImageError: (adId: string) => void;
}

function BannerAdBlock({ ad, onImageError }: BannerAdBlockProps): React.JSX.Element {
  const safeTargetUrl = getSafeTargetUrl(ad.targetUrl);
  const altText = ad.title.trim() || 'Advertisement';

  const content = (
    <>
      <span className="pointer-events-none absolute top-2 right-2 z-10 px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-900/75 text-white border border-white/15 backdrop-blur-xs">
        {ad.title}
      </span> 
      <img
        src={ad.imageUrl}
        alt={altText}
        loading="lazy"
        onError={() => onImageError(ad.id)}
        className="w-full max-h-36 sm:max-h-44 object-contain sm:object-cover rounded-2xl block"
      />
    </>
  );

  const sharedContainerClasses =
    'relative block w-full overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 shadow-xs hover:shadow-md dark:shadow-none transition-shadow';

  if (safeTargetUrl) {
    return (
      <a
        href={safeTargetUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        aria-label={altText}
        className={sharedContainerClasses}
      >
        {content}
      </a>
    );
  }

  return <div className={sharedContainerClasses}>{content}</div>;
}

export function AdSlot({
  placement,
  ads,
  className = '',
}: AdSlotProps): React.JSX.Element | null {
  const [brokenBannerIds, setBrokenBannerIds] = useState<Record<string, boolean>>({});

  const matchingAds = useMemo(() => {
    return ads.filter((ad) => {
      if (!Array.isArray(ad.placements) || !ad.placements.includes(placement)) {
        return false;
      }
      if (ad.adType === 'banner') {
        return Boolean(ad.imageUrl?.trim()) && !brokenBannerIds[ad.id];
      }
      if (ad.adType === 'script') {
        return Boolean(ad.adCode?.trim());
      }
      return false;
    });
  }, [ads, placement, brokenBannerIds]);

  const handleBannerError = (adId: string) => {
    setBrokenBannerIds((prev) => {
      if (prev[adId]) return prev;
      return { ...prev, [adId]: true };
    });
  };

  if (matchingAds.length === 0) {
    return null;
  }

  return (
    <div
      translate="no"
      className={`notranslate w-full space-y-3 ${className}`.trim()}
    >
      {matchingAds.map((ad, index) => {
        const key = ad.id || `${placement}-${ad.adType}-${index}`;
        if (ad.adType === 'script') {
          return <ScriptAdBlock key={key} adCode={ad.adCode} />;
        }
        return (
          <BannerAdBlock
            key={key}
            ad={ad}
            onImageError={handleBannerError}
          />
        );
      })}
    </div>
  );
}
