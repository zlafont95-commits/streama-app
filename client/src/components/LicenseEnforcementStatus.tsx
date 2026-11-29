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
 * Last Updated: April 17, 2026
 */

import { useLicenseEnforcement } from '@/hooks/useLicenseEnforcement';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, AlertTriangle, Clock, Zap } from 'lucide-react';

export function LicenseEnforcementStatus() {
  const { licenseStatus } = useLicenseEnforcement();

  if (!licenseStatus) {
    return null;
  }

  const getStatusIcon = () => {
    switch (licenseStatus.status) {
      case 'active':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'expired':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'revoked':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = () => {
    switch (licenseStatus.status) {
      case 'active':
        return 'bg-green-500/20 text-green-700 border-green-500/30';
      case 'expired':
        return 'bg-yellow-500/20 text-yellow-700 border-yellow-500/30';
      case 'revoked':
        return 'bg-red-500/20 text-red-700 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-700 border-gray-500/30';
    }
  };

  if (!licenseStatus.valid) {
    return (
      <Alert className={`border ${getStatusColor()}`}>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>License Validation Failed:</strong> {licenseStatus.message}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <CardTitle className="text-lg">License Status</CardTitle>
          </div>
          <Badge className="bg-green-500/20 text-green-700 border border-green-500/30">
            {licenseStatus.status.toUpperCase()}
          </Badge>
        </div>
        <CardDescription>Your license is active and valid</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-slate-500">License Type</p>
            <p className="font-medium text-slate-900 capitalize">{licenseStatus.licenseType}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Active Instances</p>
            <p className="font-medium text-slate-900">
              {licenseStatus.activeInstances} / {licenseStatus.maxInstances}
            </p>
          </div>
          {licenseStatus.expiresAt && (
            <div className="col-span-2">
              <p className="text-sm text-slate-500">Expires</p>
              <p className="font-medium text-slate-900">
                {new Date(licenseStatus.expiresAt).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>

        {licenseStatus.activeInstances >= licenseStatus.maxInstances && (
          <Alert className="bg-yellow-500/10 border-yellow-500/30">
            <Zap className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-700">
              Maximum instances reached. Deactivate on another device to use on this one.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
