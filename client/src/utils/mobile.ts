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
 * Mobile-specific utilities and native plugin integrations
 */

let Capacitor: any = null;
let StatusBar: any = null;
let SplashScreen: any = null;
let Haptics: any = null;
let App: any = null;
let Network: any = null;
let PushNotifications: any = null;

// Safely load Capacitor plugins
try {
  const cap = require('@capacitor/core');
  Capacitor = cap.Capacitor;
  StatusBar = require('@capacitor/status-bar');
  SplashScreen = require('@capacitor/splash-screen');
  Haptics = require('@capacitor/haptics');
  App = require('@capacitor/app');
  Network = require('@capacitor/network');
  PushNotifications = require('@capacitor/push-notifications');
} catch (e) {
  // Capacitor not available (web environment)
  console.debug('[Mobile] Capacitor not available, running in web mode');
}

export const isMobile = () => {
  try {
    return Capacitor && Capacitor.isNativePlatform?.();
  } catch {
    return false;
  }
};

export const isIOS = () => {
  try {
    return Capacitor && Capacitor.getPlatform?.() === 'ios';
  } catch {
    return false;
  }
};

export const isAndroid = () => {
  try {
    return Capacitor && Capacitor.getPlatform?.() === 'android';
  } catch {
    return false;
  }
};

/**
 * Initialize mobile app features
 */
export const initializeMobileApp = async () => {
  if (!isMobile()) {
    console.debug('[Mobile] Not in mobile environment, skipping initialization');
    return;
  }

  try {
    // Configure status bar
    if (StatusBar?.setStyle) {
      await StatusBar.setStyle({ style: 'dark' });
      await StatusBar.setBackgroundColor({ color: '#000000' });
    }

    // Hide splash screen after app is ready
    if (SplashScreen?.hide) {
      await SplashScreen.hide();
    }

    // Listen for app state changes
    if (App?.addListener) {
      App.addListener('appStateChange', ({ isActive }: { isActive: boolean }) => {
        console.log('[Mobile] App state changed. Is active?', isActive);
      });

      // Listen for deep links
      App.addListener('appUrlOpen', (data: any) => {
        console.log('[Mobile] App opened with URL:', data);
        // Handle deep linking here
      });
    }

    // Monitor network status
    if (Network?.addListener) {
      Network.addListener('networkStatusChange', (status: any) => {
        console.log('[Mobile] Network status changed', status);
        // Handle offline/online state
      });
    }

    // Initialize push notifications
    await initializePushNotifications();

    console.log('[Mobile] App initialized successfully');
  } catch (error) {
    console.error('[Mobile] Failed to initialize app:', error);
    // Don't throw - allow app to continue in web mode
  }
};

/**
 * Initialize push notifications
 */
const initializePushNotifications = async () => {
  if (!PushNotifications) return;

  try {
    // Request permission
    const permission = await PushNotifications.requestPermissions?.();
    if (permission?.receive === 'granted') {
      // Register with FCM
      await PushNotifications.register?.();
    }

    // Listen to incoming notifications
    PushNotifications.addListener?.('pushNotificationReceived', (notification: any) => {
      console.log('[Mobile] Push notification received:', notification);
    });

    // Listen to notification action (tap)
    PushNotifications.addListener?.('pushNotificationActionPerformed', (notification: any) => {
      console.log('[Mobile] Push notification action performed:', notification);
    });
  } catch (error) {
    console.error('[Mobile] Failed to initialize push notifications:', error);
  }
};

/**
 * Trigger haptic feedback
 */
export const triggerHaptic = async (type: 'light' | 'medium' | 'heavy' = 'medium') => {
  if (!Haptics?.impact) return;

  try {
    const styleMap = {
      light: 'Light',
      medium: 'Medium',
      heavy: 'Heavy',
    };
    await Haptics.impact({ style: styleMap[type] });
  } catch (error) {
    console.debug('[Mobile] Haptic feedback not available:', error);
  }
};

/**
 * Trigger notification feedback
 */
export const triggerNotificationFeedback = async (type: 'success' | 'warning' | 'error' = 'success') => {
  if (!Haptics?.notification) return;

  try {
    const typeMap = {
      success: 'Success',
      warning: 'Warning',
      error: 'Error',
    };
    await Haptics.notification({ type: typeMap[type] });
  } catch (error) {
    console.debug('[Mobile] Notification feedback not available:', error);
  }
};
