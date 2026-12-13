/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import React from 'react';

interface LoadingSkeletonProps {
  count?: number;
  type?: 'card' | 'list' | 'grid';
  height?: string;
}

export default function LoadingSkeleton({
  count = 6,
  type = 'grid',
  height = '200px',
}: LoadingSkeletonProps) {
  const skeletonItems = Array.from({ length: count }, (_, i) => i);
  const loadingProps = {
    role: 'status' as const,
    'aria-busy': true,
    'aria-label': 'Loading content',
  };

  if (type === 'card') {
    return (
      <div className="space-y-4" {...loadingProps}>
        {skeletonItems.map((i) => (
          <div key={i} className="streama-skeleton rounded-lg p-4">
            <div className="streama-skeleton h-4 rounded w-3/4 mb-2"></div>
            <div className="streama-skeleton h-3 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-2" {...loadingProps}>
        {skeletonItems.map((i) => (
          <div key={i} className="flex items-center space-x-4">
            <div className="streama-skeleton w-12 h-12 rounded-full"></div>
            <div className="flex-1">
              <div className="streama-skeleton h-4 rounded w-3/4 mb-2"></div>
              <div className="streama-skeleton h-3 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Grid type
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" {...loadingProps}>
      {skeletonItems.map((i) => (
        <div
          key={i}
          className="streama-skeleton rounded-lg overflow-hidden"
        >
          <div
            className="streama-skeleton w-full"
            style={{ height }}
          ></div>
          <div className="p-4 space-y-2">
            <div className="streama-skeleton h-4 rounded w-3/4"></div>
            <div className="streama-skeleton h-3 rounded w-1/2"></div>
          </div>
        </div>
      ))}
    </div>
  );
}
