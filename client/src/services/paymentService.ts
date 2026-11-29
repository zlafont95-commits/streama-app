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
 * Streama - Payment Service
 * 
 * Handles payment processing, subscription management, and points purchasing.
 * Integrates with Stripe for secure payment handling.
 * 
 * @module services/paymentService
 */

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  billingPeriod: 'monthly' | 'yearly';
  features: string[];
  description: string;
}

export interface UserSubscription {
  id: string;
  planId: string;
  planName: string;
  status: 'active' | 'cancelled' | 'expired' | 'trial';
  startDate: Date;
  renewalDate: Date;
  autoRenew: boolean;
  price: number;
  currency: string;
}

export interface PointsPackage {
  id: string;
  name: string;
  points: number;
  price: number;
  currency: string;
  bonus: number; // Bonus points
  description: string;
}

export interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  paymentMethod: string;
  productType: 'subscription' | 'points' | 'other';
  productName: string;
  createdAt: Date;
  completedAt?: Date;
  receiptUrl?: string;
}

export interface PaymentIntent {
  clientSecret: <REDACTED_FOR_USB_HANDOFF>
  amount: number;
  currency: string;
  status: string;
}

class PaymentService {
  private apiUrl = '/api/trpc';

  /**
   * Get available subscription plans
   */
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    try {
      const response = await fetch(`${this.apiUrl}/stripe.getSubscriptionPlans`);
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get subscription plans error:', error);
      return [];
    }
  }

  /**
   * Get user's current subscription
   */
  async getUserSubscription(): Promise<UserSubscription | null> {
    try {
      const response = await fetch(`${this.apiUrl}/stripe.getUserSubscription`);
      const data = await response.json();
      return data.result.data || null;
    } catch (error) {
      console.error('Get user subscription error:', error);
      return null;
    }
  }

  /**
   * Create payment intent for subscription
   */
  async createSubscriptionPaymentIntent(
    planId: string
  ): Promise<PaymentIntent | null> {
    try {
      const response = await fetch(
        `${this.apiUrl}/stripe.createPaymentIntent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ planId, productType: 'subscription' }),
        }
      );
      const data = await response.json();
      return data.result.data || null;
    } catch (error) {
      console.error('Create payment intent error:', error);
      return null;
    }
  }

  /**
   * Create payment intent for points purchase
   */
  async createPointsPaymentIntent(
    packageId: string
  ): Promise<PaymentIntent | null> {
    try {
      const response = await fetch(
        `${this.apiUrl}/stripe.createPaymentIntent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ packageId, productType: 'points' }),
        }
      );
      const data = await response.json();
      return data.result.data || null;
    } catch (error) {
      console.error('Create payment intent error:', error);
      return null;
    }
  }

  /**
   * Confirm payment
   */
  async confirmPayment(paymentIntentId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/stripe.confirmPayment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentIntentId }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Confirm payment error:', error);
      return false;
    }
  }

  /**
   * Get available points packages
   */
  async getPointsPackages(): Promise<PointsPackage[]> {
    try {
      const response = await fetch(`${this.apiUrl}/stripe.getPointsPackages`);
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get points packages error:', error);
      return [];
    }
  }

  /**
   * Purchase points package
   */
  async purchasePoints(packageId: string): Promise<Payment | null> {
    try {
      const response = await fetch(`${this.apiUrl}/stripe.purchasePoints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId }),
      });
      const data = await response.json();
      return data.result.data || null;
    } catch (error) {
      console.error('Purchase points error:', error);
      return null;
    }
  }

  /**
   * Get payment history
   */
  async getPaymentHistory(limit: number = 50): Promise<Payment[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/stripe.getPaymentHistory?input=${encodeURIComponent(
          JSON.stringify({ limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get payment history error:', error);
      return [];
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/stripe.cancelSubscription`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Cancel subscription error:', error);
      return false;
    }
  }

  /**
   * Update subscription plan
   */
  async updateSubscriptionPlan(newPlanId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/stripe.updateSubscriptionPlan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPlanId }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Update subscription plan error:', error);
      return false;
    }
  }

  /**
   * Get receipt for payment
   */
  async getReceipt(paymentId: string): Promise<string | null> {
    try {
      const response = await fetch(
        `${this.apiUrl}/stripe.getReceipt?input=${encodeURIComponent(
          JSON.stringify({ paymentId })
        )}`
      );
      const data = await response.json();
      return data.result.data?.receiptUrl || null;
    } catch (error) {
      console.error('Get receipt error:', error);
      return null;
    }
  }

  /**
   * Refund payment
   */
  async refundPayment(paymentId: string, reason?: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/stripe.refundPayment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId, reason }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Refund payment error:', error);
      return false;
    }
  }

  /**
   * Check if user has active subscription
   */
  async hasActiveSubscription(): Promise<boolean> {
    const subscription = await this.getUserSubscription();
    return subscription?.status === 'active' || subscription?.status === 'trial';
  }

  /**
   * Get subscription renewal date
   */
  async getSubscriptionRenewalDate(): Promise<Date | null> {
    const subscription = await this.getUserSubscription();
    return subscription?.renewalDate || null;
  }
}

// Export singleton instance
export const paymentService = new PaymentService();

