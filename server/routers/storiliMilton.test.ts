import { afterEach, describe, expect, it, vi } from "vitest";
import { storiliMiltonRouter } from "./storiliMilton";

const originalGeminiKey = process.env.GEMINI_API_KEY;
const originalGoogleKey = process.env.GOOGLE_API_KEY;
const originalWritingModel = process.env.SIDECAR_WRITING_MODEL;

function makeCaller(user: any = null) {
  return storiliMiltonRouter.createCaller({ req: {} as any, res: {} as any, user });
}

const input = {
  storyIdea: "A young cartographer maps a path through a city after a blackout",
  formatType: "short_vertical" as const,
  genre: "Original adventure",
  emotionalTone: "uplifting_triumph" as const,
  motivationalIntensity: 8,
  artMedium: "Cinematic light",
  pacing: "balanced" as const,
  filterToggles: {
    cliffhangerHooks: true,
    sensoryImmersion: true,
    motivationalCatalyst: true,
    familySafeFilter: false,
  },
};

function validProviderStory() {
  return {
    storyTitle: "The Map of Morning",
    logline: "A careful mapmaker turns a citywide blackout into a route of hope.",
    beats: Array.from({ length: 4 }, (_, index) => ({
      title: `Act ${index + 1}`,
      emotionalArc: "Tension to resolve",
      hookLine: `A small choice changes act ${index + 1}.`,
      text: `This is a complete narrative passage for act ${index + 1}.`,
      visualCue: `Cinematic city light in act ${index + 1}.`,
    })),
  };
}

describe("Milton story provenance", () => {
  afterEach(() => {
    if (originalGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalGeminiKey;
    if (originalGoogleKey === undefined) delete process.env.GOOGLE_API_KEY;
    else process.env.GOOGLE_API_KEY = originalGoogleKey;
    if (originalWritingModel === undefined) delete process.env.SIDECAR_WRITING_MODEL;
    else process.env.SIDECAR_WRITING_MODEL = originalWritingModel;
    vi.unstubAllGlobals();
  });

  it("marks provider-generated stories with the actual model", async () => {
    process.env.GEMINI_API_KEY = "test-gemini-key";
    process.env.GOOGLE_API_KEY = "";
    process.env.SIDECAR_WRITING_MODEL = "gemini-3.8-flash";
    const generated = validProviderStory();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify(generated) }] } }],
    }), { status: 200 })));

    const result = await makeCaller({ id: 7, role: "user" }).miltonCraftStory(input);
    expect(result).toMatchObject({
      source: "live_provider",
      provider: "Google Gemini API",
      model: "gemini-3.8-flash",
      fallbackReason: null,
      storyTitle: "The Map of Morning",
    });
    expect(result.beats).toHaveLength(4);
  });

  it("marks deterministic output as a template when no key is configured", async () => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.GOOGLE_API_KEY;
    const result = await makeCaller().miltonCraftStory(input);
    expect(result).toMatchObject({
      source: "template_fallback",
      provider: null,
      model: null,
      fallbackReason: "not_configured",
      agent: "Milton Story Template",
    });
    expect(result.beats).toHaveLength(4);
  });

  it("blocks anonymous requests before calling a configured provider", async () => {
    process.env.GEMINI_API_KEY = "test-gemini-key";
    process.env.GOOGLE_API_KEY = "";
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(makeCaller().miltonCraftStory(input)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("uses the visibly labeled template when the provider response is malformed", async () => {
    process.env.GEMINI_API_KEY = "test-gemini-key";
    process.env.GOOGLE_API_KEY = "";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: "{ malformed" }] } }],
    }), { status: 200 })));

    const result = await makeCaller({ id: 7, role: "user" }).miltonCraftStory(input);
    expect(result.source).toBe("template_fallback");
    expect(result.fallbackReason).toBe("invalid_response");
    expect(result.provider).toBeNull();
  });
});
