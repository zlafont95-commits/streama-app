/**
 * PROPRIETARY AND CONFIDENTIAL
 * Tests for Performance Optimization Utilities
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  debounce,
  throttle,
  smoothScrollToPosition,
  lazyLoadImages,
  preloadImages,
  PerformanceMonitor,
  VirtualScroller,
} from '../performanceOptimizations';

describe('Performance Optimizations', () => {
  describe('debounce', () => {
    it('should debounce function calls', async () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 100);

      debounced();
      debounced();
      debounced();

      expect(callback).not.toHaveBeenCalled();

      await new Promise((resolve) => setTimeout(resolve, 150));
      expect(callback).toHaveBeenCalledOnce();
    });

    it('should pass arguments to debounced function', async () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 50);

      debounced('test', 123);

      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(callback).toHaveBeenCalledWith('test', 123);
    });
  });

  describe('throttle', () => {
    it('should throttle function calls', async () => {
      const callback = vi.fn();
      const throttled = throttle(callback, 100);

      throttled();
      throttled();
      throttled();

      expect(callback).toHaveBeenCalledOnce();

      await new Promise((resolve) => setTimeout(resolve, 150));
      expect(callback).toHaveBeenCalledOnce();
    });

    it('should allow calls after throttle period', async () => {
      const callback = vi.fn();
      const throttled = throttle(callback, 50);

      throttled();
      expect(callback).toHaveBeenCalledOnce();

      await new Promise((resolve) => setTimeout(resolve, 100));

      throttled();
      expect(callback).toHaveBeenCalledTimes(2);
    });
  });

  describe('PerformanceMonitor', () => {
    it('should mark and measure performance', () => {
      const monitor = new PerformanceMonitor();
      const consoleSpy = vi.spyOn(console, 'log');

      monitor.mark('start');
      monitor.measure('test', 'start');

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should warn if start mark not found', () => {
      const monitor = new PerformanceMonitor();
      const consoleSpy = vi.spyOn(console, 'warn');

      const duration = monitor.measure('test', 'nonexistent');

      expect(duration).toBe(0);
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should clear marks', () => {
      const monitor = new PerformanceMonitor();
      monitor.mark('test');
      monitor.clear();

      const duration = monitor.measure('test', 'test');
      expect(duration).toBe(0);
    });
  });

  describe('VirtualScroller', () => {
    const items = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      height: 50,
    }));

    it('should calculate visible range', () => {
      const scroller = new VirtualScroller(items, 500, 50);
      scroller.setScrollTop(0);

      const { start, end } = scroller.getVisibleRange();
      expect(start).toBe(0);
      expect(end).toBeLessThanOrEqual(items.length);
    });

    it('should get visible items', () => {
      const scroller = new VirtualScroller(items, 500, 50);
      scroller.setScrollTop(0);

      const visible = scroller.getVisibleItems();
      expect(visible.length).toBeGreaterThan(0);
      expect(visible.length).toBeLessThanOrEqual(items.length);
    });

    it('should calculate total height', () => {
      const scroller = new VirtualScroller(items, 500, 50);
      const totalHeight = scroller.getTotalHeight();

      expect(totalHeight).toBe(items.length * 50);
    });

    it('should calculate offset Y', () => {
      const scroller = new VirtualScroller(items, 500, 50);

      expect(scroller.getOffsetY(0)).toBe(0);
      expect(scroller.getOffsetY(5)).toBe(250);
      expect(scroller.getOffsetY(10)).toBe(500);
    });
  });

  describe('preloadImages', () => {
    it('should preload images', async () => {
      const urls = [
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      ];

      const result = await preloadImages(urls);
      expect(result).toHaveLength(1);
    });

    it('should handle preload errors gracefully', async () => {
      const urls = ['invalid-url'];
      const result = await preloadImages(urls);

      expect(result).toHaveLength(1);
    });
  });

  describe('smoothScrollToPosition', () => {
    it('should not throw when scrolling', () => {
      expect(() => {
        smoothScrollToPosition(0, 100, 300);
      }).not.toThrow();
    });
  });
});
