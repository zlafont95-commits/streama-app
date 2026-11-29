/**
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * 
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * 
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole 
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 * 
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software 
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
 * 
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies 
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 * 
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine 
 * shall not be liable for any damages arising from the use or inability to use this software.
 * 
 * For licensing inquiries, contact: zlafont95@gmail.com
 * 
 * Last Updated: April 17, 2026
 */

/**
 * Content Grid Component
 * YouTube-style responsive grid for displaying content cards
 */

import React from 'react';
import ContentCard from './ContentCard';
import type { GridItem, ContentGridProps } from '@/types/grid';

export type { GridItem, ContentGridProps } from '@/types/grid';

export default function ContentGrid({
  items,
  title,
  onCardPlay,
  onCardLike,
  onCardMore,
  columns = 4,
}: ContentGridProps) {
  const columnClassByCount: Record<number, string> = {
    1: 'xl:grid-cols-1',
    2: 'xl:grid-cols-2',
    3: 'xl:grid-cols-3',
    4: 'xl:grid-cols-4',
    5: 'xl:grid-cols-5',
    6: 'xl:grid-cols-6',
  };
  const xlColumnClass = columnClassByCount[columns] ?? 'xl:grid-cols-4';

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-white/60">No content found</p>
      </div>
    );
  }

  return (
    <div>
      {title && (
        <h2 className="text-2xl font-bold text-white mb-6">
          {title}
        </h2>
      )}

      <div className={`grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${xlColumnClass}`}>
        {items.map((item) => (
          <ContentCard
            key={item.id}
            {...item}
            {...(onCardPlay ? { onPlay: () => onCardPlay(item) } : {})}
            {...(onCardLike ? { onLike: () => onCardLike(item) } : {})}
            {...(onCardMore ? { onMore: () => onCardMore(item) } : {})}
          />
        ))}
      </div>
    </div>
  );
}
