import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const pageSource = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/Casting.tsx"), "utf8");
const routerSource = readFileSync(resolve(import.meta.dirname, "../casting.ts"), "utf8");

describe("Casting route", () => {
  it("uses browser-native playback controls without stored device identifiers or remote session simulation", () => {
    expect(pageSource).toContain("useBrowserCasting");
    expect(pageSource).toContain("requestRemotePlayback");
    expect(pageSource).toContain("requestAirPlay");
    ["trpc.casting.addDevice", "trpc.casting.setActiveDevice", "trpc.casting.removeDevice", "Provider device identifier", "Save a device reference"].forEach(marker => {
      expect(pageSource).not.toContain(marker);
    });
  });

  it("keeps the server route as an explicit no-device-persistence boundary", () => {
    expect(routerSource).toContain("Casting is initiated only by the browser");
    ["connectedDevices", "addDevice", "setActiveDevice", "castMedia", "removeDevice"].forEach(marker => {
      expect(routerSource).not.toContain(marker);
    });
  });
});
