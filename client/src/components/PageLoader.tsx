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
 * Streama - Page Loader Component
 * 
 * Provides smooth loading states and transitions between pages
 */

import React from 'react';
import { Music } from 'lucide-react';

interface PageLoaderProps {
  isLoading?: boolean;
  message?: string;
}

export function PageLoader({ isLoading = false, message = 'Loading...' }: PageLoaderProps) {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="text-center">
        <div className="relative inline-block mb-4">
          <div className="absolute inset-0 bg-yellow-500/30 blur-xl rounded-full"></div>
          <div className="relative p-4 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full animate-spin">
            <Music className="w-8 h-8 text-black" />
          </div>
        </div>
        <p className="text-yellow-400 font-semibold">{message}</p>
      </div>
    </div>
  );
}

export function SkeletonLoader() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-12 bg-yellow-500/10 rounded-lg"></div>
      <div className="h-32 bg-yellow-500/10 rounded-lg"></div>
      <div className="grid grid-cols-3 gap-4">
        <div className="h-24 bg-yellow-500/10 rounded-lg"></div>
        <div className="h-24 bg-yellow-500/10 rounded-lg"></div>
        <div className="h-24 bg-yellow-500/10 rounded-lg"></div>
      </div>
    </div>
  );
}

export function PageTransition({ children, isLoading = false }: { children: React.ReactNode; isLoading?: boolean }) {
  return (
    <>
      <div className={`transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
        {children}
      </div>
      <PageLoader isLoading={isLoading} />
    </>
  );
}
