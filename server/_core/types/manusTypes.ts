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

// WebDev Auth TypeScript types
// Auto-generated from protobuf definitions
// Generated on: 2025-09-24T05:57:57.338Z

export interface AuthorizeRequest {
  redirectUri: string;
  projectId: string;
  state: string;
  responseType: string;
  scope: string;
}

export interface AuthorizeResponse {
  redirectUrl: string;
}

export interface ExchangeTokenRequest {
  grantType: string;
  code: string;
  refreshToken?: string;
  clientId: string;
  clientSecret?: string;
  redirectUri: string;
}

export interface ExchangeTokenResponse {
  accessToken: <REDACTED_FOR_USB_HANDOFF>
  tokenType: string;
  expiresIn: number;
  refreshToken?: string;
  scope: string;
  idToken: string;
}

export interface GetUserInfoRequest {
  accessToken: <REDACTED_FOR_USB_HANDOFF>
}

export interface GetUserInfoResponse {
  openId: string;
  projectId: string;
  name: string;
  email?: string | null;
  platform?: string | null;
  loginMethod?: string | null;
}

export interface CanAccessRequest {
  openId: string;
  projectId: string;
}

export interface CanAccessResponse {
  canAccess: boolean;
}

export interface GetUserInfoWithJwtRequest {
  jwtToken: string;
  projectId: string;
}

export interface GetUserInfoWithJwtResponse {
  openId: string;
  projectId: string;
  name: string;
  email?: string | null;
  platform?: string | null;
  loginMethod?: string | null;
}
