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
 * Streama - PayPal Payment Service
 * 
 * Handles PayPal payment processing for subscriptions and purchases.
 * Integrates with PayPal REST API for secure payment handling.
 * All payments are deposited directly to the merchant's PayPal business account.
 * 
 * @module services/paypalService
 */

export interface PayPalPaymentIntent {
  id: string;
  status: 'CREATED' | 'APPROVED' | 'FAILED' | 'COMPLETED';
  links: Array<{
    rel: string;
    href: string;
    method: string;
  }>;
  amount: number;
  currency: string;
}

export interface PayPalSubscription {
  id: string;
  status: 'APPROVAL_PENDING' | 'APPROVED' | 'ACTIVE' | 'SUSPENDED' | 'CANCELLED' | 'EXPIRED';
  planId: string;
  planName: string;
  subscriberId: string;
  startDate: Date;
  nextBillingDate: Date;
  amount: number;
  currency: string;
  billingCycles: number;
  failureThreshold: number;
}

export interface PayPalWebhookEvent {
  id: string;
  eventType: string;
  createTime: Date;
  eventBody: {
    id: string;
    status: string;
    amount?: {
      value: string;
      currency_code: string;
    };
    payer?: {
      email_address: string;
      name: {
        given_name: string;
        surname: string;
      };
    };
  };
}

export interface PayPalPaymentDetails {
  transactionId: string;
  payerId: string;
  payerEmail: string;
  amount: number;
  currency: string;
  status: string;
  timestamp: Date;
  description: string;
}

class PayPalService {
  private apiUrl = '/api/trpc';
  private clientId = process.env.VITE_PAYPAL_CLIENT_ID || '';
  private isInitialized = false;

  /**
   * Initialize PayPal SDK
   */
  async initialize(): Promise<boolean> {
    try {
      if (this.isInitialized) return true;

      // Load PayPal SDK script
      const script = document.createElement('script');
      script.src = `https://www.paypal.com/sdk/js?client-id=${this.clientId}&currency=USD`;
      script.async = true;
      document.body.appendChild(script);

      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error('PayPal initialization error:', error);
      return false;
    }
  }

  /**
   * Create PayPal payment for subscription
   */
  async createSubscriptionPayment(
    planId: string,
    planName: string,
    amount: number,
    currency: string = 'USD'
  ): Promise<PayPalPaymentIntent | null> {
    try {
      const response = await fetch(
        `${this.apiUrl}/paypal.createSubscriptionPayment`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            planId,
            planName,
            amount,
            currency,
          }),
        }
      );
      const data = await response.json();
      return data.result.data || null;
    } catch (error) {
      console.error('Create PayPal subscription payment error:', error);
      return null;
    }
  }

  /**
   * Create PayPal payment for one-time purchase
   */
  async createPayment(
    productId: string,
    productName: string,
    amount: number,
    currency: string = 'USD',
    quantity: number = 1
  ): Promise<PayPalPaymentIntent | null> {
    try {
      const response = await fetch(`${this.apiUrl}/paypal.createPayment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          productName,
          amount,
          currency,
          quantity,
        }),
      });
      const data = await response.json();
      return data.result.data || null;
    } catch (error) {
      console.error('Create PayPal payment error:', error);
      return null;
    }
  }

  /**
   * Execute approved payment
   */
  async executePayment(paymentId: string, payerId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/paypal.executePayment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId, payerId }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Execute PayPal payment error:', error);
      return false;
    }
  }

  /**
   * Approve subscription
   */
  async approveSubscription(subscriptionId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/paypal.approveSubscription`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriptionId }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Approve PayPal subscription error:', error);
      return false;
    }
  }

  /**
   * Get payment details
   */
  async getPaymentDetails(paymentId: string): Promise<PayPalPaymentDetails | null> {
    try {
      const response = await fetch(
        `${this.apiUrl}/paypal.getPaymentDetails?input=${encodeURIComponent(
          JSON.stringify({ paymentId })
        )}`
      );
      const data = await response.json();
      return data.result.data || null;
    } catch (error) {
      console.error('Get PayPal payment details error:', error);
      return null;
    }
  }

  /**
   * Get subscription details
   */
  async getSubscriptionDetails(
    subscriptionId: string
  ): Promise<PayPalSubscription | null> {
    try {
      const response = await fetch(
        `${this.apiUrl}/paypal.getSubscriptionDetails?input=${encodeURIComponent(
          JSON.stringify({ subscriptionId })
        )}`
      );
      const data = await response.json();
      return data.result.data || null;
    } catch (error) {
      console.error('Get PayPal subscription details error:', error);
      return null;
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionId: string, reason?: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/paypal.cancelSubscription`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriptionId, reason }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Cancel PayPal subscription error:', error);
      return false;
    }
  }

  /**
   * Suspend subscription
   */
  async suspendSubscription(subscriptionId: string, reason?: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/paypal.suspendSubscription`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriptionId, reason }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Suspend PayPal subscription error:', error);
      return false;
    }
  }

  /**
   * Reactivate subscription
   */
  async reactivateSubscription(subscriptionId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/paypal.reactivateSubscription`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriptionId }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Reactivate PayPal subscription error:', error);
      return false;
    }
  }

  /**
   * Get payment history
   */
  async getPaymentHistory(limit: number = 50): Promise<PayPalPaymentDetails[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/paypal.getPaymentHistory?input=${encodeURIComponent(
          JSON.stringify({ limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get PayPal payment history error:', error);
      return [];
    }
  }

  /**
   * Refund payment
   */
  async refundPayment(transactionId: string, amount?: number, reason?: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/paypal.refundPayment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId, amount, reason }),
      });
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Refund PayPal payment error:', error);
      return false;
    }
  }

  /**
   * Validate webhook signature
   */
  async validateWebhookSignature(
    webhookId: string,
    eventBody: any,
    transmissionId: string,
    transmissionTime: string,
    certUrl: string,
    authAlgo: string,
    transmissionSig: string
  ): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.apiUrl}/paypal.validateWebhookSignature`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            webhookId,
            eventBody,
            transmissionId,
            transmissionTime,
            certUrl,
            authAlgo,
            transmissionSig,
          }),
        }
      );
      const data = await response.json();
      return data.result.data?.isValid || false;
    } catch (error) {
      console.error('Validate PayPal webhook signature error:', error);
      return false;
    }
  }

  /**
   * Get merchant account details
   */
  async getMerchantDetails(): Promise<{
    email: string;
    businessName: string;
    currency: string;
    totalRevenue: number;
  } | null> {
    try {
      const response = await fetch(`${this.apiUrl}/paypal.getMerchantDetails`);
      const data = await response.json();
      return data.result.data || null;
    } catch (error) {
      console.error('Get PayPal merchant details error:', error);
      return null;
    }
  }

  /**
   * Check if PayPal is available
   */
  isPayPalAvailable(): boolean {
    return typeof (window as any).paypal !== 'undefined';
  }

  /**
   * Get PayPal client ID
   */
  getClientId(): string {
    return this.clientId;
  }
}

// Export singleton instance
export const paypalService = new PayPalService();

