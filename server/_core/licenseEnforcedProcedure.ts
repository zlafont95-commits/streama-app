/*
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
 * Last Updated: May 8, 2026
 */

import { TRPCError } from '@trpc/server';
import { protectedProcedure } from './trpc';
import {
  validateLicenseStatus,
  attachLicenseContext,
  createLicenseError,
  LICENSE_ERRORS,
} from './licenseEnforcementMiddleware';

/**
 * License-enforced procedure
 * Validates license key on every call
 * Requires license key to be passed in input or headers
 */
export const licenseEnforcedProcedure = protectedProcedure.use(async ({ ctx, next, input }) => {
  try {
    // Try to get license key from input or context
    let licenseKey: string | undefined;

    // Check if input has licenseKey property
    if (input && typeof input === 'object' && 'licenseKey' in input) {
      licenseKey = (input as any).licenseKey;
    }

    // Check if context has license key (from headers or session)
    if (!licenseKey && ctx.req.headers['x-license-key']) {
      licenseKey = ctx.req.headers['x-license-key'] as string;
    }

    // If no license key provided, throw error
    if (!licenseKey) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'License key is required to access this resource',
      });
    }

    // Validate license
    const validation = await validateLicenseStatus(licenseKey);

    if (!validation.valid) {
      throw createLicenseError('EXPIRED');
    }

    // Attach license context to ctx
    const licenseContext = await attachLicenseContext(licenseKey);

    // Add license info to context
    const enhancedCtx = {
      ...ctx,
      license: licenseContext,
    };

    return next({ ctx: enhancedCtx });
  } catch (error) {
    if (error instanceof TRPCError) {
      throw error;
    }

    console.error('[License Enforcement] Middleware error:', error);
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'License validation failed',
    });
  }
});

/**
 * Optional license enforcement procedure
 * Validates license if provided, but doesn't require it
 */
export const optionalLicenseEnforcedProcedure = protectedProcedure.use(async ({ ctx, next, input }) => {
  try {
    let licenseKey: string | undefined;

    // Check if input has licenseKey property
    if (input && typeof input === 'object' && 'licenseKey' in input) {
      licenseKey = (input as any).licenseKey;
    }

    // Check if context has license key (from headers)
    if (!licenseKey && ctx.req.headers['x-license-key']) {
      licenseKey = ctx.req.headers['x-license-key'] as string;
    }

    // If license key provided, validate it
    let licenseContext = {
      licenseValid: false,
    };

    if (licenseKey) {
      const validation = await validateLicenseStatus(licenseKey);

      if (!validation.valid) {
        console.warn(`[License Enforcement] Invalid license: ${licenseKey}`);
      }

      licenseContext = await attachLicenseContext(licenseKey);
    }

    // Attach license context to ctx
    const enhancedCtx = {
      ...ctx,
      license: licenseContext,
    };

    return next({ ctx: enhancedCtx });
  } catch (error) {
    console.error('[License Enforcement] Optional middleware error:', error);
    // Don't throw for optional enforcement, just continue
    return next({ ctx });
  }
});

/**
 * Admin-only license enforcement
 * Only allows access if user is the owner
 */
export const adminLicenseEnforcedProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  try {
    // Check if user is admin/owner
    if (ctx.user.role !== 'admin') {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Only administrators can access this resource',
      });
    }

    return next({ ctx });
  } catch (error) {
    if (error instanceof TRPCError) {
      throw error;
    }

    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Admin check failed',
    });
  }
});
