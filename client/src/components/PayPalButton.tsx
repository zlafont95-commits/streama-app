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
 * Streama - PayPal Payment Button Component
 * 
 * Renders a PayPal payment button for subscriptions and purchases.
 * Integrates with PayPal SDK for secure payment processing.
 * 
 * @component
 */

import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { paypalService } from '@/services/paypalService';

interface PayPalButtonProps {
  productId: string;
  productName: string;
  amount: number;
  currency?: string;
  isSubscription?: boolean;
  planId?: string;
  planName?: string;
  onSuccess?: (transactionId: string) => void;
  onError?: (error: string) => void;
  className?: string;
}

/**
 * PayPal Payment Button Component
 * 
 * Renders a PayPal button for processing payments.
 * Supports both one-time purchases and subscriptions.
 */
export function PayPalButton({
  productId,
  productName,
  amount,
  currency = 'USD',
  isSubscription = false,
  planId,
  planName,
  onSuccess,
  onError,
  className,
}: PayPalButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInitialized = useRef(false);

  useEffect(() => {
    if (isInitialized.current) return;

    const initializePayPal = async () => {
      try {
        // Initialize PayPal SDK
        const initialized = await paypalService.initialize();
        if (!initialized) {
          throw new Error('Failed to initialize PayPal');
        }

        // Render PayPal button
        if (containerRef.current && (window as any).paypal) {
          (window as any).paypal.Buttons({
            createOrder: async () => {
              try {
                if (isSubscription && planId && planName) {
                  const payment = await paypalService.createSubscriptionPayment(
                    planId,
                    planName,
                    amount,
                    currency
                  );
                  if (!payment) throw new Error('Failed to create subscription');
                  return payment.id;
                } else {
                  const payment = await paypalService.createPayment(
                    productId,
                    productName,
                    amount,
                    currency
                  );
                  if (!payment) throw new Error('Failed to create payment');
                  return payment.id;
                }
              } catch (error) {
                console.error('Create order error:', error);
                onError?.(error instanceof Error ? error.message : 'Failed to create order');
                throw error;
              }
            },

            onApprove: async (data: any) => {
              try {
                if (isSubscription) {
                  const success = await paypalService.approveSubscription(data.subscriptionID);
                  if (success) {
                    onSuccess?.(data.subscriptionID);
                  } else {
                    throw new Error('Failed to approve subscription');
                  }
                } else {
                  const success = await paypalService.executePayment(
                    data.orderID,
                    data.payerID
                  );
                  if (success) {
                    onSuccess?.(data.orderID);
                  } else {
                    throw new Error('Failed to execute payment');
                  }
                }
              } catch (error) {
                console.error('Approve error:', error);
                onError?.(error instanceof Error ? error.message : 'Payment approval failed');
              }
            },

            onError: (error: any) => {
              console.error('PayPal error:', error);
              onError?.(error.message || 'Payment failed');
            },

            onCancel: () => {
              console.log('Payment cancelled');
              onError?.('Payment cancelled');
            },
          }).render(containerRef.current);

          isInitialized.current = true;
        }
      } catch (error) {
        console.error('PayPal initialization error:', error);
        onError?.(error instanceof Error ? error.message : 'Failed to initialize PayPal');
      }
    };

    initializePayPal();
  }, [productId, productName, amount, currency, isSubscription, planId, planName, onSuccess, onError]);

  return (
    <div className={className}>
      <div ref={containerRef} className="w-full" />
    </div>
  );
}

/**
 * Fallback button for when PayPal SDK is not available
 */
export function PayPalButtonFallback({
  productName,
  amount,
  currency = 'USD',
  onClick,
  disabled = false,
}: {
  productName: string;
  amount: number;
  currency?: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
    >
      Pay with PayPal - {amount.toFixed(2)} {currency}
    </Button>
  );
}

