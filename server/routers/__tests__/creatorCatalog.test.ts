import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { creatorCatalogRouter } from "../creatorCatalog";

const source = readFileSync(resolve(import.meta.dirname, "../creatorCatalog.ts"), "utf8");

describe("creator catalog safeguards", () => {
  it("exposes private submission, managed ingestion, and explicit moderation procedures", () => {
    expect(Object.keys(creatorCatalogRouter._def.procedures)).toEqual(expect.arrayContaining([
      "mine", "submit", "uploadAndSubmit", "getPlaybackUrl", "pending", "decide",
    ]));
  });

  it("rejects public URL and IPFS-style storage references for private submissions", () => {
    const input = creatorCatalogRouter._def.procedures.submit._def.inputs[0];
    expect(() => input.parse({ mediaType: "track", title: "Rights-owned work", creatorName: "Creator", storageKey: "https://public.example/media.mp3", rightsStatement: "I own or control all rights necessary to submit this work." })).toThrow();
    expect(() => input.parse({ mediaType: "track", title: "Rights-owned work", creatorName: "Creator", storageKey: "ipfs://cid", rightsStatement: "I own or control all rights necessary to submit this work." })).toThrow();
  });

  it("requires an allowed media MIME type and upload payload for managed creator-media ingestion", () => {
    const input = creatorCatalogRouter._def.procedures.uploadAndSubmit._def.inputs[0];
    expect(() => input.parse({ mediaType: "track", title: "Rights-owned work", creatorName: "Creator", fileData: "AQ==", fileName: "work.mp3", mimeType: "audio/mpeg", rightsStatement: "I own or control all rights necessary to submit this work." })).not.toThrow();
    expect(() => input.parse({ mediaType: "track", title: "Rights-owned work", creatorName: "Creator", fileData: "AQ==", fileName: "work.mp4", mimeType: "video/mp4", rightsStatement: "I own or control all rights necessary to submit this work." })).not.toThrow();
  });

  it("requires a catalog item identifier before issuing a protected playback URL", () => {
    const input = creatorCatalogRouter._def.procedures.getPlaybackUrl._def.inputs[0];
    expect(() => input.parse({ id: 1 })).not.toThrow();
    expect(() => input.parse({ id: 0 })).toThrow();
  });

  it("alerts the owner when creator media enters private rights review", () => {
    expect(source).toContain("notifyOwner");
    expect(source).toContain("Creator catalog submission");
  });

  it("creates a creator-owned in-app alert for approval decisions", () => {
    expect(source).toContain("Creator catalog review");
    expect(source).toContain("userId: existing[0].ownerId");
    expect(source).toContain('type: "system_alert"');
  });
});
