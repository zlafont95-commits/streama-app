/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * License activation is unavailable until Streama has a persisted, server-side
 * licensing system. Browser storage must never retain license keys or device state.
 */

import { useCallback } from "react";
import { toast } from "sonner";

export interface LicenseStatus {
  valid: boolean;
  licenseKey: string;
  licenseType: string;
  status: string;
  maxInstances: number;
  activeInstances: number;
  expiresAt: Date | null;
  message: string;
  errorCode?: string;
}

const unavailableMessage = "License activation is unavailable until Streama configures persisted server-side licensing validation.";

export function useLicenseEnforcement() {
  const unavailable = useCallback(async () => {
    toast.message(unavailableMessage);
    return false;
  }, []);

  const periodicUnavailable = useCallback(async () => false, []);

  return {
    licenseStatus: null as LicenseStatus | null,
    isValidating: false,
    deviceId: "",
    performStartupValidation: unavailable,
    performPeriodicValidation: periodicUnavailable,
    activateLicense: unavailable,
    deactivateLicense: unavailable,
  };
}
