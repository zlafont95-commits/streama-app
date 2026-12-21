// Copyright (c) 2026 Streama. All Rights Reserved.
import React, { useState } from "react";
import { buildStreamaSaleUrl, importExternalContent } from "../utils/streamaGate";

export default function StreamStudioPage() {
  const [title, setTitle] = useState("");
  const [mediaType, setMediaType] = useState<"video" | "music" | "podcast" | "book" | "live">("video");
  const [sourceUrl, setSourceUrl] = useState("");
  const [visibility, setVisibility] = useState<"personal" | "public">("public");
  const [forSale, setForSale] = useState(false);
  const [price, setPrice] = useState("9.99");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [saleLink, setSaleLink] = useState<string | null>(null);

  const handlePublishOrImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setSaleLink(null);

    try {
      if (sourceUrl.trim()) {
        const res = await importExternalContent({
          sourceUrl: sourceUrl.trim(),
          visibility,
          forSale,
        });
        setStatusMessage(`Imported "${title || sourceUrl}" (${res.visibility} viewing).`);
        if (forSale) {
          setSaleLink(buildStreamaSaleUrl(encodeURIComponent(title || "imported-item"), "creator"));
        }
      } else {
        const itemId = `studio-${mediaType}-${Date.now()}`;
        setStatusMessage(`Published "${title}" (${mediaType}) in Stream Studio (${visibility}).`);
        if (forSale) {
          setSaleLink(buildStreamaSaleUrl(itemId, "creator"));
        }
      }
    } catch (err: any) {
      setStatusMessage(err?.message || "Failed to process Stream Studio item.");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="border-b border-neutral-800 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Stream Studio & AI Creator Suite</h1>
            <p className="text-sm text-neutral-400 mt-1">
              Create original media, AI books, and Agent Milton videos, or import external content. All sales finalize on Streama.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="/storili"
              className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium"
            >
              Literature Storyteller & AI Books
            </a>
            <a
              href="/pet-arena-studio"
              className="px-3 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-sm font-medium"
            >
              Pet Arena Studio
            </a>
          </div>
        </header>

        {/* Quick Agent Launchers */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/storili?tab=storyteller"
            className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-indigo-500 transition block"
          >
            <h2 className="font-semibold text-lg text-indigo-400">Literature Storyteller</h2>
            <p className="text-xs text-neutral-400 mt-1">
              Interactive narrative drafting, lore vaults, and multi-chapter story generation.
            </p>
          </a>

          <a
            href="/storili?tab=books"
            className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-indigo-500 transition block"
          >
            <h2 className="font-semibold text-lg text-emerald-400">AI Book Creator</h2>
            <p className="text-xs text-neutral-400 mt-1">
              Generate illustrated digital books and sell copies with mandatory Streama checkout.
            </p>
          </a>

          <a
            href="/storili?tab=milton"
            className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-indigo-500 transition block"
          >
            <h2 className="font-semibold text-lg text-amber-400">Agent Milton Video Creator</h2>
            <p className="text-xs text-neutral-400 mt-1">
              AI-directed video narration, storyboard rendering, and live agent production.
            </p>
          </a>
        </section>

        {/* Unified Publish & External Import Form */}
        <form onSubmit={handlePublishOrImport} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">Content Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Chronicles of Neo-Delta (AI Book / Video)"
              className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">Creation / Import Format</label>
              <select
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value as any)}
                className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-white"
              >
                <option value="video">Video / Agent Milton Production</option>
                <option value="book">AI Book / Literature</option>
                <option value="music">Music / Audio</option>
                <option value="podcast">Podcast</option>
                <option value="live">Live Stream</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">Viewing Access</label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as any)}
                className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-white"
              >
                <option value="public">Public Viewing (Streama Feed)</option>
                <option value="personal">Personal Viewing Only (Private Vault)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">
              External Import URL (Optional — leave blank for native Streama creation)
            </label>
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-white"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-neutral-800">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={forSale}
                onChange={(e) => setForSale(e.target.checked)}
                className="rounded border-neutral-700"
              />
              <span className="text-sm font-medium">List for Sale (Redirects all buyers to Streama Checkout)</span>
            </label>

            {forSale && (
              <input
                type="number"
                step="0.01"
                min="0.50"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-28 rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-1.5 text-sm text-white"
              />
            )}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-semibold text-white transition"
          >
            {sourceUrl.trim() ? "Import to Stream Studio" : "Publish from Stream Studio"}
          </button>
        </form>

        {statusMessage && (
          <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 space-y-2">
            <p className="font-medium">{statusMessage}</p>
            {saleLink && (
              <div className="text-xs break-all bg-neutral-950 p-2.5 rounded border border-neutral-800">
                <span className="text-neutral-400 block mb-1">Mandatory Streama Checkout Redirect URL:</span>
                <a href={saleLink} className="text-indigo-400 underline">
                  {saleLink}
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
