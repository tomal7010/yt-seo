import React from 'react';

interface VideoGridSkeletonProps {
  count?: number;
}

/**
 * Lightweight skeleton placeholder rendered inside the video grid content area
 * while viral video analytics are loading in the background.
 */
export const VideoGridSkeleton: React.FC<VideoGridSkeletonProps> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-pulse">
      {Array.from({ length: count }, (_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-3.5 space-y-3"
        >
          <div className="aspect-video rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="h-8 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-8 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-8 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
          </div>
        </div>
      ))}
    </div>
  );
};
