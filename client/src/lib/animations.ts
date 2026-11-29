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
 * Streama - Animation & Transition Utilities
 * 
 * Provides smooth animations and transitions throughout the app
 */

/**
 * Smooth scroll to element
 */
export const smoothScroll = (elementId: string) => {
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

/**
 * Scroll to top of page smoothly
 */
export const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

/**
 * Fade in animation trigger
 */
export const triggerFadeIn = (element: HTMLElement) => {
  element.classList.add('animate-fadeIn');
};

/**
 * Bounce animation trigger
 */
export const triggerBounce = (element: HTMLElement) => {
  element.classList.add('animate-bounce');
  setTimeout(() => {
    element.classList.remove('animate-bounce');
  }, 600);
};

/**
 * Pulse animation trigger
 */
export const triggerPulse = (element: HTMLElement) => {
  element.classList.add('animate-pulse');
  setTimeout(() => {
    element.classList.remove('animate-pulse');
  }, 1000);
};

/**
 * Scale animation trigger
 */
export const triggerScale = (element: HTMLElement, scale: number = 1.1) => {
  const originalTransform = element.style.transform;
  element.style.transform = `scale(${scale})`;
  setTimeout(() => {
    element.style.transform = originalTransform;
  }, 300);
};

/**
 * Shake animation trigger
 */
export const triggerShake = (element: HTMLElement) => {
  element.classList.add('animate-shake');
  setTimeout(() => {
    element.classList.remove('animate-shake');
  }, 500);
};

/**
 * Stagger animation for multiple elements
 */
export const staggerAnimation = (elements: HTMLElement[], delay: number = 100) => {
  elements.forEach((element, index) => {
    setTimeout(() => {
      triggerFadeIn(element);
    }, index * delay);
  });
};

/**
 * Intersection Observer for scroll animations
 */
export const observeElements = (
  selector: string,
  callback: (element: HTMLElement) => void,
  options?: IntersectionObserverInit
) => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        callback(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    ...options,
  });

  document.querySelectorAll(selector).forEach((element) => {
    observer.observe(element);
  });

  return observer;
};

/**
 * Debounce function for smooth interactions
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Throttle function for performance
 */
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};
