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

import { useNotifications, NotificationType } from '@/contexts/NotificationContext';
import { X, CheckCircle, XCircle, AlertTriangle, Info, Trophy, Users, CreditCard, Music } from 'lucide-react';
import { cn } from '@/lib/utils';

const typeConfig: Record<NotificationType, { icon: React.ElementType; bgColor: string; borderColor: string; iconColor: string }> = {
  success: {
    icon: CheckCircle,
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
    iconColor: 'text-green-400',
  },
  error: {
    icon: XCircle,
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
    iconColor: 'text-red-400',
  },
  warning: {
    icon: AlertTriangle,
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/30',
    iconColor: 'text-yellow-400',
  },
  info: {
    icon: Info,
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    iconColor: 'text-blue-400',
  },
  achievement: {
    icon: Trophy,
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30',
    iconColor: 'text-purple-400',
  },
  social: {
    icon: Users,
    bgColor: 'bg-pink-500/10',
    borderColor: 'border-pink-500/30',
    iconColor: 'text-pink-400',
  },
  payment: {
    icon: CreditCard,
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/30',
    iconColor: 'text-emerald-400',
  },
  music: {
    icon: Music,
    bgColor: 'bg-app-yellow/10',
    borderColor: 'border-app-yellow/30',
    iconColor: 'text-app-yellow',
  },
};

export default function ToastNotifications() {
  const { toasts, removeNotification } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-3 max-w-sm">
      {toasts.map((toast, index) => {
        const config = typeConfig[toast.type];
        const Icon = config.icon;

        return (
          <div
            key={toast.id}
            className={cn(
              'relative overflow-hidden rounded-lg border backdrop-blur-md shadow-xl',
              'animate-in slide-in-from-right-full fade-in duration-300',
              config.bgColor,
              config.borderColor
            )}
            style={{
              animationDelay: `${index * 50}ms`,
            }}
          >
            {/* Progress bar for auto-close */}
            <div
              className={cn(
                'absolute bottom-0 left-0 h-1 bg-gradient-to-r',
                toast.type === 'success' && 'from-green-500 to-green-400',
                toast.type === 'error' && 'from-red-500 to-red-400',
                toast.type === 'warning' && 'from-yellow-500 to-yellow-400',
                toast.type === 'info' && 'from-blue-500 to-blue-400',
                toast.type === 'achievement' && 'from-purple-500 to-purple-400',
                toast.type === 'social' && 'from-pink-500 to-pink-400',
                toast.type === 'payment' && 'from-emerald-500 to-emerald-400',
                toast.type === 'music' && 'from-app-yellow to-yellow-400'
              )}
              style={{
                animation: `shrink ${toast.duration || 5000}ms linear forwards`,
              }}
            />

            <div className="p-4 pr-10">
              <div className="flex items-start gap-3">
                <div className={cn('flex-shrink-0 p-1 rounded-full', config.bgColor)}>
                  <Icon className={cn('w-5 h-5', config.iconColor)} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white">{toast.title}</p>
                  <p className="text-sm text-white/70 mt-0.5 line-clamp-2">{toast.message}</p>
                  {toast.action && (
                    <button
                      onClick={toast.action.onClick}
                      className={cn(
                        'mt-2 text-sm font-medium hover:underline',
                        config.iconColor
                      )}
                    >
                      {toast.action.label}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => removeNotification(toast.id)}
              className="absolute top-2 right-2 p-1 rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4 text-white/60" />
            </button>
          </div>
        );
      })}

      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
}
