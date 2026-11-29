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
 * Streama - Payment Method Selector Component
 * 
 * Allows users to choose between Stripe and PayPal payment methods.
 * Displays both options with pricing and features.
 * 
 * @component
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CreditCard, DollarSign } from 'lucide-react';

export type PaymentMethod = 'stripe' | 'paypal';

interface PaymentMethodSelectorProps {
  amount: number;
  currency?: string;
  productName: string;
  onMethodSelected: (method: PaymentMethod) => void;
  disabled?: boolean;
}

/**
 * Payment Method Selector Component
 * 
 * Displays Stripe and PayPal options for payment processing.
 * User can select their preferred payment method.
 */
export function PaymentMethodSelector({
  amount,
  currency = 'USD',
  productName,
  onMethodSelected,
  disabled = false,
}: PaymentMethodSelectorProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);

  const handleSelect = (method: PaymentMethod) => {
    setSelectedMethod(method);
    onMethodSelected(method);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground">Choose Payment Method</h3>
      <p className="text-sm text-muted-foreground">
        Select how you'd like to pay for {productName}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Stripe Option */}
        <Card
          className={`p-6 cursor-pointer transition-all ${
            selectedMethod === 'stripe'
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
              : 'border-border hover:border-blue-300'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={() => !disabled && handleSelect('stripe')}
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground">Credit/Debit Card</h4>
                <p className="text-xs text-muted-foreground">Powered by Stripe</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Amount</span>
                <span className="font-semibold text-foreground">
                  {amount.toFixed(2)} {currency}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Fee</span>
                <span className="text-sm text-green-600">Free</span>
              </div>
            </div>

            <div className="pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                ✓ Instant processing<br />
                ✓ Secure encryption<br />
                ✓ Multiple cards supported
              </p>
            </div>

            <Button
              className={`w-full ${
                selectedMethod === 'stripe'
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-blue-100 hover:bg-blue-200 text-blue-900'
              }`}
              disabled={disabled}
            >
              {selectedMethod === 'stripe' ? 'Selected' : 'Select Stripe'}
            </Button>
          </div>
        </Card>

        {/* PayPal Option */}
        <Card
          className={`p-6 cursor-pointer transition-all ${
            selectedMethod === 'paypal'
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
              : 'border-border hover:border-blue-300'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={() => !disabled && handleSelect('paypal')}
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <DollarSign className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground">PayPal</h4>
                <p className="text-xs text-muted-foreground">Fast & secure</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Amount</span>
                <span className="font-semibold text-foreground">
                  {amount.toFixed(2)} {currency}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Fee</span>
                <span className="text-sm text-green-600">Free</span>
              </div>
            </div>

            <div className="pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                ✓ PayPal account/guest<br />
                ✓ Buyer protection<br />
                ✓ Direct to merchant account
              </p>
            </div>

            <Button
              className={`w-full ${
                selectedMethod === 'paypal'
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-blue-100 hover:bg-blue-200 text-blue-900'
              }`}
              disabled={disabled}
            >
              {selectedMethod === 'paypal' ? 'Selected' : 'Select PayPal'}
            </Button>
          </div>
        </Card>
      </div>

      <div className="p-4 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg">
        <p className="text-sm text-amber-900 dark:text-amber-100">
          💡 <strong>Tip:</strong> Both payment methods are equally secure. Choose the one you're most comfortable with.
        </p>
      </div>
    </div>
  );
}

