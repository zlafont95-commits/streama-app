// Copyright (c) 2026 Streama. All Rights Reserved.
import React, { useState, useEffect } from "react";
import {
  calculateCreationSplit,
  type CreationOrigin,
  type PayoutDestinationType,
} from "../../../shared/creatorPricing";
import { buildStreamaSaleUrl } from "../utils/streamaGate";

export default function StreamStudioPage() {
  const [title, setTitle] = useState("");
  const [origin, setOrigin] = useState<CreationOrigin>("external_platform");
  const [sourceUrl, setSourceUrl] = useState("");
  const [deviceFileName, setDeviceFileName] = useState("");
  const [visibility, setVisibility] = useState<"personal" | "public">("public");
  const [forSale, setForSale] = useState(false);
  const [price, setPrice] = useState("2.00");
  const [payoutDestination, setPayoutDestination] = useState<PayoutDestinationType>("bank_account");
  const [payoutTarget, setPayoutTarget] = useState("");
  const [attestsOriginalCreator, setAttestsOriginalCreator] = useState(false);
  const [attestsNoThirdPartyCopyright, setAttestsNoThirdPartyCopyright] = useState(false);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saleLink, setSaleLink] = useState<string | null>(null);
  const [queueItems, setQueueItems] = useState<any[]>([]);
  const [reviewerRole, setReviewerRole] = useState<"owner" | "agent_milton" | null>(null);

  const priceCents = forSale ? Math.round(Number(price || 0) * 100) : 0;
  const split = calculateCreationSplit(origin, priceCents);
  const reviewerLabel =
    reviewerRole === "owner" ? "Owner" : reviewerRole === "agent_milton" ? "Agent Milton" : null;

  const loadQueue = async () => {
    try {
      const res = await fetch("/api/content/screening-queue");
      if (res.ok) {
        const data = await res.json();
        setQueueItems(data.items || []);
        setReviewerRole(data.reviewerRole || null);
      }
    } catch {}
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setErrorMessage(null);
    setSaleLink(null);

    try {
      const response = await fetch("/api/content/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          origin,
          sourceUrl: origin === "external_platform" || origin === "external_agent" ? sourceUrl : undefined,
          deviceFileName: origin === "device_upload" ? deviceFileName : undefined,
          visibility,
          forSale,
          price: Number(price || 0),
          attestsOriginalCreator,
          attestsNoThirdPartyCopyright,
          payoutDestination,
          payoutTarget,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error || "Submission blocked by Streama filter.");
        return;
      }

      setStatusMessage(data.message);
      if (forSale && data.record?.id) {
        setSaleLink(buildStreamaSaleUrl(data.record.id, data.record.creatorId));
      }
      await loadQueue();
    } catch (err: any) {
      setErrorMessage(err?.message || "Failed to submit creation.");
    }
  };

  const handleReviewDecision = async (id: string, decision: "approved" | "rejected") => {
    try {
      const res = await fetch("/api/content/screen/" + encodeURIComponent(id), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      if (res.ok) await loadQueue();
    } catch {}
  };
  return (
    <div className="min-h-screen bg-neutral-950 text-white p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="border-b border-neutral-800 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Stream Studio & Original Creator Filter</h1>
            <p className="text-sm text-neutral-400 mt-1">
              100% Free ($0) to upload or import unlimited original creations. Keep 88% of external/device sales (12% Streama cut, min $0.35) or 92% of Streama-native sales (8% Streama cut, min $0.35).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="/storili" className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium">
              Literature Storyteller & AI Books
            </a>
            <a href="/pet-arena-studio" className="px-3 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-sm font-medium">
              Pet Arena Studio
            </a>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">Creation Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Original Track / AI Film / Device Upload"
                className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">Creation Source</label>
              <select
                value={origin}
                onChange={(e) => setOrigin(e.target.value as CreationOrigin)}
                className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-white"
              >
                <option value="external_platform">Made on Another Platform (88% Creator / 12% Streama, min $0.35)</option>
                <option value="external_agent">Made with External AI Agent (88% Creator / 12% Streama, min $0.35)</option>
                <option value="device_upload">Uploaded from Device (88% Creator / 12% Streama, min $0.35)</option>
                <option value="streama_native">Created Inside Streama (92% Creator / 8% Streama, min $0.35)</option>
              </select>
            </div>
          </div>

          {(origin === "external_platform" || origin === "external_agent") && (
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">External Source HTTPS URL</label>
              <input
                type="url"
                required
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-white"
              />
            </div>
          )}

          {origin === "device_upload" && (
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">Select File from Device</label>
              <input
                type="file"
                required
                onChange={(e) => setDeviceFileName(e.target.files?.[0]?.name || "")}
                className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-sm text-neutral-300"
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">Viewing Access</label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as "personal" | "public")}
                className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-white"
              >
                <option value="public">Public Viewing (Auto-publishes after Owner or Agent Milton review)</option>
                <option value="personal">Personal Viewing Vault</option>
              </select>
            </div>

            <div className="flex items-center pt-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={forSale}
                  onChange={(e) => setForSale(e.target.checked)}
                  className="rounded border-neutral-700"
                />
                <span className="text-sm font-medium">
                  Put Up for Sale ($0 Listing Fee - Min $2.00 Sale Price)
                </span>
              </label>
            </div>
          </div>
          {forSale && (
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Sale Price (USD - Min $2.00)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="2.00"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Direct Payout Destination</label>
                  <select
                    value={payoutDestination}
                    onChange={(e) => setPayoutDestination(e.target.value as PayoutDestinationType)}
                    className="w-full rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm text-white"
                  >
                    <option value="bank_account">Configured Bank / Stripe Account</option>
                    <option value="blockchain_wallet">Configured Blockchain Wallet</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-neutral-400 mb-1">
                    {payoutDestination === "blockchain_wallet" ? "Wallet Address (0x... / SOL)" : "Account / Payout Handle"}
                  </label>
                  <input
                    type="text"
                    required
                    value={payoutTarget}
                    onChange={(e) => setPayoutTarget(e.target.value)}
                    placeholder={payoutDestination === "blockchain_wallet" ? "0x..." : "acct_... or email"}
                    className="w-full rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-neutral-300 pt-2 border-t border-neutral-800">
                <span>Listing Fee: <strong className="text-emerald-400">$0.00 (FREE)</strong></span>
                <span>Your Direct Payout ({split.creatorSharePercent}%): <strong className="text-emerald-400">${(split.creatorPayoutCents / 100).toFixed(2)}</strong></span>
                <span>Streama Platform Cut ({split.streamaFeePercent}%{split.minimumApplied ? " - $0.35 min" : ""}): <strong className="text-indigo-400">${(split.streamaCutCents / 100).toFixed(2)}</strong></span>
              </div>
            </div>
          )}

          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Streama Originality & Copyright Filter (Mandatory)
            </p>
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-neutral-300">
              <input
                type="checkbox"
                required
                checked={attestsOriginalCreator}
                onChange={(e) => setAttestsOriginalCreator(e.target.checked)}
                className="mt-0.5 rounded border-neutral-700"
              />
              <span>I verify this work is 100% my own original creation.</span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-neutral-300">
              <input
                type="checkbox"
                required
                checked={attestsNoThirdPartyCopyright}
                onChange={(e) => setAttestsNoThirdPartyCopyright(e.target.checked)}
                className="mt-0.5 rounded border-neutral-700"
              />
              <span>I confirm this creation is not licensed, trademarked, or copyrighted by another person.</span>
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-semibold text-white transition"
          >
            Submit for Owner or Agent Milton Review ($0.00 Free)
          </button>
        </form>

        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-950/70 border border-rose-700 text-rose-200 text-sm">
            {errorMessage}
          </div>
        )}

        {statusMessage && (
          <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 space-y-2">
            <p className="font-medium text-sm">{statusMessage}</p>
            {saleLink && (
              <div className="text-xs break-all bg-neutral-950 p-2.5 rounded border border-neutral-800">
                <span className="text-neutral-400 block mb-1">Streama Checkout Finalization Link:</span>
                <a href={saleLink} className="text-indigo-400 underline">{saleLink}</a>
              </div>
            )}
          </div>
        )}

        {queueItems.length > 0 && (
          <section className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Screening & Auto-Publish Queue</h2>
              <span className="text-xs px-2.5 py-1 rounded-full bg-neutral-800 text-neutral-300">
                {reviewerLabel ? `Reviewer: ${reviewerLabel}` : "Awaiting Owner or Agent Milton"}
              </span>
            </div>

            <div className="space-y-3">
              {queueItems.map((item) => (
                <div key={item.id} className="p-4 rounded-lg bg-neutral-950 border border-neutral-800 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{item.title}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-neutral-800 text-neutral-300">{item.origin}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-amber-900/70 text-amber-300">{item.status}</span>
                      {item.reviewedBy && (
                        <span className="text-xs text-neutral-400">
                          by {item.reviewedBy === "owner" ? "Owner" : "Agent Milton"}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 mt-1">
                      {item.forSale
                        ? `Sale: $${(item.priceCents / 100).toFixed(2)} | Creator (${item.creatorSharePercent}%): $${(item.creatorPayoutCents / 100).toFixed(2)} -> ${item.payoutDestination} | Streama (${item.streamaFeePercent}%): $${(item.streamaCutCents / 100).toFixed(2)}`
                        : `Free ${item.visibility} viewing ($0.00)`}
                    </p>
                  </div>

                  {reviewerLabel && item.status === "pending_review" && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleReviewDecision(item.id, "approved")}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
                      >
                        Approve & Auto-Publish
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewDecision(item.id, "rejected")}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
