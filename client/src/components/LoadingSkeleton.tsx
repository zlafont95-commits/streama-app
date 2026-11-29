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

  if (type === 'card') {
    return (
      <div className="space-y-4">
        {skeletonItems.map((i) => (
          <div key={i} className="bg-yellow-500/10 rounded-lg p-4 animate-pulse">
            <div className="h-4 bg-yellow-500/20 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-yellow-500/20 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-2">
        {skeletonItems.map((i) => (
          <div key={i} className="flex items-center space-x-4 animate-pulse">
            <div className="w-12 h-12 bg-yellow-500/20 rounded-full"></div>
            <div className="flex-1">
              <div className="h-4 bg-yellow-500/20 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-yellow-500/20 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Grid type
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {skeletonItems.map((i) => (
        <div
          key={i}
          className="bg-yellow-500/10 rounded-lg overflow-hidden animate-pulse"
        >
          <div
            className="bg-yellow-500/20 w-full"
            style={{ height }}
          ></div>
          <div className="p-4 space-y-2">
            <div className="h-4 bg-yellow-500/20 rounded w-3/4"></div>
            <div className="h-3 bg-yellow-500/20 rounded w-1/2"></div>
          </div>
        </div>
      ))}
    </div>
  );
}
