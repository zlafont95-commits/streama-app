/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * This context tracks only in-application route transitions. It does not store
 * route history in browser storage or create account activity records.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "wouter";

type NavigationContextValue = {
  currentPath: string;
  previousPath: string | null;
  canGoBack: boolean;
  goBack: () => void;
};

const NavigationContext = createContext<NavigationContextValue | null>(null);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [currentPath, navigate] = useLocation();
  const lastPath = useRef(currentPath);
  const [previousPath, setPreviousPath] = useState<string | null>(null);

  useEffect(() => {
    if (currentPath === lastPath.current) return;
    setPreviousPath(lastPath.current);
    lastPath.current = currentPath;
  }, [currentPath]);

  const goBack = useCallback(() => {
    navigate(previousPath && previousPath !== currentPath ? previousPath : "/");
  }, [currentPath, navigate, previousPath]);

  return <NavigationContext.Provider value={{ currentPath, previousPath, canGoBack: previousPath !== null, goBack }}>{children}</NavigationContext.Provider>;
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (!context) throw new Error("useNavigation must be used within NavigationProvider");
  return context;
}
