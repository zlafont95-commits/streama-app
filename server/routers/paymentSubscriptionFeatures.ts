/*
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { protectedProcedure, router } from '../_core/trpc';
import {
  getPaymentHistoryDb,
  getSubscriptionPlansDb,
  getUserSubscriptionDb,
} from '../db/paymentDb';

/**
 * Read-only subscription information.
 *
 * Provider routers are the sole path for initiating checkout, persisting a completed
 * payment, granting an entitlement, or changing a provider-managed subscription.
 */
export const paymentSubscriptionFeaturesRouter = router({
  getSubscriptionPlans: protectedProcedure.query(async () => {
    try {
      return { success: true, plans: await getSubscriptionPlansDb() };
    } catch {
      throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch subscription plans' });
    }
  }),

  getUserSubscription: protectedProcedure.query(async ({ ctx }) => {
    try {
      return { success: true, ...(await getUserSubscriptionDb(ctx.user.id)) };
    } catch {
      throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch user subscription' });
    }
  }),

  getPaymentHistory: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(100).default(20), offset: z.number().int().nonnegative().default(0) }))
    .query(async ({ input, ctx }) => {
      try {
        const paymentHistory = await getPaymentHistoryDb(ctx.user.id, input.limit, input.offset);
        return { success: true, payments: paymentHistory, total: paymentHistory.length };
      } catch {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch payment history' });
      }
    }),
});
