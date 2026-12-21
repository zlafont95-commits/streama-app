// Copyright (c) 2026 Streama. All Rights Reserved.
import React, { useEffect, useState } from "react";
import { Bell, Globe, ShieldCheck, CheckCircle2, Settings } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

interface GeoLegalNotice {
  regionLabel: string;
  privacyFramework: string;
  taxAndCommerceNotice: string;
}

function detectGeoLegalNotice(): GeoLegalNotice {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const lang = navigator.language || "en-CA";

  if (tz.includes("Vancouver") || tz.includes("Toronto") || tz.includes("Edmonton") || lang.endsWith("-CA")) {
    return {
      regionLabel: "Canada (British Columbia / Federal)",
      privacyFramework: "Governed by BC PIPA & Canadian PIPEDA data protection standards.",
      taxAndCommerceNotice:
        "Applicable Canadian GST/PST/HST digital goods rules apply at checkout. Streama retains 8% (native) or 12% (external/device, min $0.35 CAD/USD equivalent).",
    };
  }
  if (tz.startsWith("Europe/") || tz.includes("London")) {
    return {
      regionLabel: "European Economic Area / United Kingdom",
      privacyFramework: "Protected under EU/UK GDPR with full right of access, portability, and erasure.",
      taxAndCommerceNotice:
        "Digital VAT rules and 14-day digital content waiver disclosures apply at Streama checkout.",
    };
  }
  if (tz.includes("Los_Angeles") || lang.endsWith("-US")) {
    return {
      regionLabel: "United States (CCPA / CPRA Compliant)",
      privacyFramework: "Protected under CCPA/CPRA consumer privacy rights. Streama does not sell personal data.",
      taxAndCommerceNotice:
        "State digital sales tax and 1099-K creator payout reporting thresholds apply where required by law.",
    };
  }
  return {
    regionLabel: "International Jurisdiction",
    privacyFramework: "Protected under Streama Global Privacy & Encrypted Media Vault Standards.",
    taxAndCommerceNotice:
      "Local digital commerce laws and mandatory Streama checkout finalization apply to all sales.",
  };
}

export function LegalAcceptanceGate({ children }: { children?: React.ReactNode }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [acceptedGeoLegal, setAcceptedGeoLegal] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [geoNotice, setGeoNotice] = useState<GeoLegalNotice>(() => detectGeoLegalNotice());

  useEffect(() => {
    setGeoNotice(detectGeoLegalNotice());
  }, []);

  useEffect(() => {
    if (!user) {
      setOpen(false);
      return;
    }
    const storageKey = `streama_legal_push_verified_${user.id || user.email || "member"}`;
    const alreadyAccepted = localStorage.getItem(storageKey) === "true";
    const justVerified = sessionStorage.getItem("streama_just_verified") === "true";

    if (!alreadyAccepted || justVerified) {
      setOpen(true);
    }
  }, [user]);

  const handleAuthorizeAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms || !acceptedPrivacy || !acceptedGeoLegal) return;

    if (pushEnabled && typeof window !== "undefined" && "Notification" in window) {
      try {
        if (Notification.permission === "default") {
          await Notification.requestPermission();
        }
      } catch {
        // Browser blocked or unsupported; continue gracefully
      }
    }

    const storageKey = `streama_legal_push_verified_${user?.id || user?.email || "member"}`;
    localStorage.setItem(storageKey, "true");
    localStorage.setItem("streama_push_pref", pushEnabled ? "enabled" : "disabled");
    localStorage.setItem("streama_geo_region", geoNotice.regionLabel);
    sessionStorage.removeItem("streama_just_verified");
    setOpen(false);
  };

  return (
    <>
      {children}
      {open && user && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
          <form
            onSubmit={handleAuthorizeAll}
            className="streama-rich-card w-full max-w-lg rounded-3xl p-6 md:p-7 space-y-5 text-[#eef2f8] my-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#f4c96b]" />
                <h2 className="text-lg font-bold tracking-tight">
                  Account Agreements, Notifications & Regional Licenses
                </h2>
              </div>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#5ce1e6]/10 text-[#5ce1e6] border border-[#5ce1e6]/25">
                Step 2 of 2
              </span>
            </div>

            {/* Geolocation Legal & Tax Disclosure Box */}
            <div className="p-3.5 rounded-2xl bg-[#0b0e14]/90 border border-[#f4c96b]/25 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 text-[#f4c96b] font-semibold">
                <Globe className="w-3.5 h-3.5" />
                <span>Detected Jurisdiction: {geoNotice.regionLabel}</span>
              </div>
              <p className="text-[#9aa7bd]">{geoNotice.privacyFramework}</p>
              <p className="text-[#9aa7bd]">{geoNotice.taxAndCommerceNotice}</p>
            </div>

            {/* Required Agreements */}
            <div className="space-y-3 text-xs">
              <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 transition">
                <input
                  type="checkbox"
                  required
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 rounded border-white/20 accent-[#f4c96b]"
                />
                <span className="text-[#eef2f8]">
                  I agree to the <strong>Streama Terms of Service & Creator License</strong> (including mandatory Streama checkout finalization, $0.35 min fee floor, and original-creator copyright rules).
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 transition">
                <input
                  type="checkbox"
                  required
                  checked={acceptedPrivacy}
                  onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                  className="mt-0.5 rounded border-white/20 accent-[#f4c96b]"
                />
                <span className="text-[#eef2f8]">
                  I accept the <strong>Streama Privacy Policy & Data Security Notice</strong> governing encrypted sessions, media vaults, and payout routing.
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 transition">
                <input
                  type="checkbox"
                  required
                  checked={acceptedGeoLegal}
                  onChange={(e) => setAcceptedGeoLegal(e.target.checked)}
                  className="mt-0.5 rounded border-white/20 accent-[#f4c96b]"
                />
                <span className="text-[#eef2f8]">
                  I acknowledge the <strong>Regional Legal, Tax & Security Disclosures</strong> applicable to my location ({geoNotice.regionLabel}).
                </span>
              </label>
            </div>

            {/* Push Notifications & Settings Authorization */}
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Bell className="w-4 h-4 text-[#5ce1e6] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#eef2f8]">
                    Push Notifications & Live Screening Alerts
                  </p>
                  <p className="text-[11px] text-[#9aa7bd]">
                    Receive instant alerts when Owner or Agent Milton approves your creations, or when sales finalize.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={pushEnabled}
                onChange={(e) => setPushEnabled(e.target.checked)}
                className="h-4 w-4 rounded accent-[#5ce1e6]"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <a
                href="/external-service-settings"
                className="inline-flex items-center gap-1.5 text-xs text-[#9aa7bd] hover:text-[#f4c96b] transition"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Manage Settings</span>
              </a>

              <button
                type="submit"
                disabled={!acceptedTerms || !acceptedPrivacy || !acceptedGeoLegal}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#f4c96b] to-[#eab308] text-[#0b0e14] font-bold text-xs inline-flex items-center gap-1.5 shadow-lg shadow-amber-500/15 hover:brightness-105 transition disabled:opacity-40"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Authorize & Enter Streama</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export default LegalAcceptanceGate;
