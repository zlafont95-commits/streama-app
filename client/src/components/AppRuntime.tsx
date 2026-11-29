/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * Unauthorized use, copying, modification, distribution, or commercial exploitation is prohibited.
 */

import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import YouTubeLayout from "./YouTubeLayout";
import ToastNotifications from "./ToastNotifications";
import { ThemeProvider } from "../contexts/ThemeContext";
import { MediaProvider } from "../contexts/MediaContext";
import { NotificationProvider } from "../contexts/NotificationContext";
import { useServiceWorker } from "@/hooks/useServiceWorker";
import { lazy, Suspense, useEffect, useState } from "react";

const CompanionExperience = lazy(() => import("./CompanionExperience"));
const StreamaAssistant = lazy(() => import("./StreamaAssistant"));
const LegalAcceptanceGate = lazy(() => import("./LegalAcceptanceGate"));

function ServiceWorkerManager() {
  const { isOnline } = useServiceWorker();
  const [showOfflineIndicator, setShowOfflineIndicator] = useState(!isOnline);

  useEffect(() => setShowOfflineIndicator(!isOnline), [isOnline]);
  if (!showOfflineIndicator) return null;

  return <div className="fixed bottom-4 left-4 z-50 max-w-xs rounded-lg border border-yellow-500/50 bg-yellow-500/20 p-3 text-sm text-yellow-600"><div className="flex items-center gap-2"><div className="h-2 w-2 animate-pulse rounded-full bg-yellow-500" /><span>You are currently offline. Some features may be limited.</span></div></div>;
}

export default function AppRuntime({ children }: { children: ReactNode }) {
  return <ThemeProvider defaultTheme="dark"><MediaProvider><NotificationProvider><TooltipProvider><Toaster /><ToastNotifications /><ServiceWorkerManager /><YouTubeLayout>{children}</YouTubeLayout><Suspense fallback={null}><CompanionExperience /><StreamaAssistant /><LegalAcceptanceGate /></Suspense></TooltipProvider></NotificationProvider></MediaProvider></ThemeProvider>;
}
