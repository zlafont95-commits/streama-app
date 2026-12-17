import React, { useState } from "react";
import {
  Package,
  FileText,
  Smartphone,
  Headphones,
  FileCheck2,
  Download,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import type { LoreEntity } from "./StoriliLoreVault";

export interface ExportBeat {
  index: number;
  title: string;
  emotionalArc?: string;
  hookLine?: string;
  text: string;
  visualCue?: string;
  durationSec: number;
}

interface CommercialExportPackagerProps {
  storyTitle: string;
  storyLogline: string;
  beats: ExportBeat[];
  loreEntities: LoreEntity[];
  certificateHash: string | null;
}

export default function CommercialExportPackager({
  storyTitle,
  storyLogline,
  beats,
  loreEntities,
  certificateHash,
}: CommercialExportPackagerProps) {
  const [selectedBundle, setSelectedBundle] = useState<"ebook_print" | "vertical_video" | "audio_drama" | "full_commercial">("full_commercial");
  const [exportedAt, setExportedAt] = useState<string | null>(null);

  const triggerDownload = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportPackage = () => {
    if (beats.length === 0) {
      toast.error("Generate or load a story first before exporting a commercial package.");
      return;
    }

    const safeSlug = storyTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "storili-release";
    const timestamp = new Date().toISOString();

    // 1. Formatted Manuscript + Scene Cue Sheet (.md / Print-ready text)
    const manuscript = [
      `# ${storyTitle}`,
      `> ${storyLogline}`,
      ``,
      `Bundle Format: ${selectedBundle.toUpperCase()}`,
      `Provenance Certificate: ${certificateHash || "PENDING_AUTHORIZATION"}`,
      `Exported: ${timestamp}`,
      ``,
      `## Locked Character & World Lore Bible`,
      ...(loreEntities.length > 0
        ? loreEntities.map((e) => `- **${e.name}** (${e.category}): ${e.lockedTraits}`)
        : ["- No locked lore entities attached."]),
      ``,
      `## Story Acts & Production Cues`,
      ...beats.flatMap((b) => [
        `### ${b.title} (${b.durationSec}s)`,
        b.hookLine ? `*Hook:* "${b.hookLine}"` : "",
        b.text,
        b.visualCue ? `**[Visual/Camera Direction]:** ${b.visualCue}` : "",
        ``,
      ]),
    ]
      .filter((line) => line !== undefined)
      .join("\n");

    // 2. Commercial Provenance & Rights Manifest (.json)
    const manifest = JSON.stringify(
      {
        title: storyTitle,
        logline: storyLogline,
        bundleType: selectedBundle,
        commercialClearance: {
          certificateHash: certificateHash || "UNVERIFIED_DRAFT",
          exportedAt: timestamp,
          platform: "Streama Storili Creator Studio",
        },
        loreBible: loreEntities,
        timeline: beats,
      },
      null,
      2
    );

    triggerDownload(`${safeSlug}-${selectedBundle}-manuscript.md`, manuscript, "text/markdown;charset=utf-8");
    triggerDownload(`${safeSlug}-provenance-manifest.json`, manifest, "application/json");

    setExportedAt(new Date().toLocaleTimeString());
    toast.success("Commercial manuscript & provenance manifest downloaded!");
  };

  return (
    <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
          <Package className="w-4 h-4" />
          <span>One-Click Commercial Export Packager</span>
        </div>
        {certificateHash ? (
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <FileCheck2 className="w-3 h-3" /> Rights Certified
          </span>
        ) : (
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
            Draft Mode (Authorize before resale)
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        {(
          [
            { id: "full_commercial", label: "Full Commercial Kit", desc: "Manuscript + Audio/Visual Cues + JSON", icon: <Package className="w-4 h-4" /> },
            { id: "ebook_print", label: "E-Book / Print PDF", desc: "Formatted chapters + Lore Bible", icon: <FileText className="w-4 h-4" /> },
            { id: "vertical_video", label: "9:16 Social Cuts", desc: "Hook captions + scene timing", icon: <Smartphone className="w-4 h-4" /> },
            { id: "audio_drama", label: "Audio / Podcast Master", desc: "Narration script + pacing cues", icon: <Headphones className="w-4 h-4" /> },
          ] as const
        ).map((opt) => {
          const active = selectedBundle === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedBundle(opt.id)}
              className={`p-3 rounded-xl border text-left transition ${
                active
                  ? "bg-amber-500/15 border-amber-500 text-white"
                  : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              <div className="text-amber-400 mb-1.5">{opt.icon}</div>
              <div className="font-semibold text-zinc-100">{opt.label}</div>
              <div className="text-[11px] text-zinc-400 mt-0.5">{opt.desc}</div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="text-xs text-zinc-400">
          {exportedAt ? (
            <span className="text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Last bundle exported at {exportedAt}
            </span>
          ) : (
            <span>Includes story script, visual prompts, Lore Bible, and provenance manifest.</span>
          )}
        </div>

        <button
          type="button"
          onClick={handleExportPackage}
          className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs flex items-center gap-2 transition"
        >
          <Download className="w-4 h-4" />
          <span>Export Commercial Package</span>
        </button>
      </div>
    </div>
  );
}
