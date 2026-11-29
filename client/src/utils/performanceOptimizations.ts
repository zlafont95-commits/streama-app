/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Performance Optimizations
 * Utilities for smooth scrolling and faster interactions
 */

/**
 * Debounce function for scroll and resize events
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function for high-frequency events
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Smooth scroll to element
 */
export function smoothScrollToElement(
  element: HTMLElement,
  options: ScrollIntoViewOptions = {}
): void {
  if ('scrollIntoView' in element) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest',
      ...options,
    });
  }
}

/**
 * Smooth scroll to position
 */
export function smoothScrollToPosition(
  x: number,
  y: number,
  duration: number = 300
): void {
  const startX = window.scrollX;
  const startY = window.scrollY;
  const distanceX = x - startX;
  const distanceY = y - startY;
  const startTime = Date.now();

  const scroll = () => {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Easing function for smooth acceleration/deceleration
    const easeProgress = progress < 0.5
      ? 2 * progress * progress
      : -1 + (4 - 2 * progress) * progress;

    window.scrollTo(
      startX + distanceX * easeProgress,
      startY + distanceY * easeProgress
    );

    if (progress < 1) {
      requestAnimationFrame(scroll);
    }
  };

  requestAnimationFrame(scroll);
}

/**
 * Lazy load images with intersection observer
 */
export function lazyLoadImages(): void {
  if (!('IntersectionObserver' in window)) {
    // Fallback for older browsers
    const images = document.querySelectorAll('img[data-src]');
    images.forEach((img: any) => {
      img.src = img.dataset.src;
    });
    return;
  }

  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target as HTMLImageElement;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      }
    });
  });

  document.querySelectorAll('img[data-src]').forEach((img) => {
    imageObserver.observe(img);
  });
}

/**
 * Preload images
 */
export function preloadImages(urls: string[]): Promise<void[]> {
  return Promise.all(
    urls.map(
      (url) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = url;
        })
    )
  );
}

/**
 * Request idle callback with fallback
 */
export function requestIdleTask(callback: () => void): ReturnType<typeof setTimeout> {
  if ('requestIdleCallback' in window) {
    return (window as any).requestIdleCallback(callback);
  }
  return setTimeout(callback, 1);
}

/**
 * Cancel idle callback with fallback
 */
export function cancelIdleTask(id: ReturnType<typeof setTimeout> | number): void {
  if ('cancelIdleCallback' in window) {
    (window as any).cancelIdleCallback(id);
  } else {
    clearTimeout(id as NodeJS.Timeout);
  }
}

/**
 * Performance monitoring
 */
export class PerformanceMonitor {
  private marks: Map<string, number> = new Map();

  mark(name: string): void {
    this.marks.set(name, performance.now());
  }

  measure(name: string, startMark: string): number {
    const startTime = this.marks.get(startMark);
    if (!startTime) {
      console.warn(`Start mark "${startMark}" not found`);
      return 0;
    }

    const duration = performance.now() - startTime;
    console.log(`[Performance] ${name}: ${duration.toFixed(2)}ms`);
    return duration;
  }

  clear(): void {
    this.marks.clear();
  }
}

/**
 * Virtual scrolling helper for large lists
 */
export interface VirtualScrollItem {
  id: string | number;
  height: number;
}

export class VirtualScroller {
  private items: VirtualScrollItem[] = [];
  private containerHeight: number = 0;
  private itemHeight: number = 0;
  private scrollTop: number = 0;

  constructor(
    items: VirtualScrollItem[],
    containerHeight: number,
    itemHeight: number
  ) {
    this.items = items;
    this.containerHeight = containerHeight;
    this.itemHeight = itemHeight;
  }

  getVisibleRange(): { start: number; end: number } {
    const start = Math.floor(this.scrollTop / this.itemHeight);
    const end = Math.ceil((this.scrollTop + this.containerHeight) / this.itemHeight);
    return { start: Math.max(0, start), end: Math.min(this.items.length, end) };
  }

  setScrollTop(scrollTop: number): void {
    this.scrollTop = scrollTop;
  }

  getVisibleItems(): VirtualScrollItem[] {
    const { start, end } = this.getVisibleRange();
    return this.items.slice(start, end);
  }

  getTotalHeight(): number {
    return this.items.length * this.itemHeight;
  }

  getOffsetY(index: number): number {
    return index * this.itemHeight;
  }
}
