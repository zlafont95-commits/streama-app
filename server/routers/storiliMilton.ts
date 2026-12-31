import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "../_core/trpc";
import * as db from "../storiliDb";
import { getDb } from "../db";
import { TRPCError } from "@trpc/server";
import crypto from "crypto";
import {
  storiliLoreEntities,
  storiliCommercialExports,
} from "../../drizzle/storiliVaultExportSchema";
import { eq, desc, and } from "drizzle-orm";

const RESTRICTED_IP = /\b(harry potter|hogwarts|star wars|jedi|sith|marvel|avengers|spider-man|batman|superman|pokemon|pikachu|disney|mickey mouse|nintendo|mario|zelda)\b/i;

function checkIpCompliance(text: string) {
  const m = text.match(RESTRICTED_IP);
  if (m) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Blocked third-party IP/trademark ("${m[0]}"). Use original names so your published work is commercially clear.`,
    });
  }
}

const generatedStorySchema = z.object({
  storyTitle: z.string().trim().min(1).max(160),
  logline: z.string().trim().min(1).max(600),
  beats: z.array(z.object({
    title: z.string().trim().min(1).max(160),
    emotionalArc: z.string().trim().min(1).max(240),
    hookLine: z.string().trim().min(1).max(400),
    text: z.string().trim().min(1).max(4000),
    visualCue: z.string().trim().min(1).max(1000),
  })).length(4),
});

async function resolveDb() {
  return getDb();
}

export const storiliMiltonRouter = router({
  // --- LORE VAULT PERSISTENCE (OPTION 1) ---
  listLoreEntities: protectedProcedure.query(async ({ ctx }) => {
    try {
      const database = await resolveDb();
      if (!database) return [];
      const userId = ctx.user.id;
      return await database
        .select()
        .from(storiliLoreEntities)
        .where(eq(storiliLoreEntities.userId, userId))
        .orderBy(desc(storiliLoreEntities.createdAt));
    } catch {
      return [];
    }
  }),

  saveLoreEntity: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        category: z.enum(["character", "world_setting", "visual_token"]),
        lockedTraits: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      checkIpCompliance(`${input.name} ${input.lockedTraits}`);
      const database = await resolveDb();
      const userId = ctx.user.id;

      if (database) {
        const [inserted] = await database
          .insert(storiliLoreEntities)
          .values({
            userId,
            name: input.name,
            category: input.category,
            lockedTraits: input.lockedTraits,
            isActive: true,
          })
          .returning();
        return inserted;
      }

      return {
        id: Date.now(),
        userId,
        ...input,
        isActive: true,
      };
    }),

  toggleLoreEntity: protectedProcedure
    .input(z.object({ id: z.coerce.number().int().positive(), isActive: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      const database = await resolveDb();
      if (database) {
        await database
          .update(storiliLoreEntities)
          .set({ isActive: input.isActive })
          .where(and(eq(storiliLoreEntities.id, input.id), eq(storiliLoreEntities.userId, ctx.user.id)));
      }
      return { updated: true };
    }),

  deleteLoreEntity: protectedProcedure
    .input(z.object({ id: z.coerce.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const database = await resolveDb();
      if (database) {
        await database
          .delete(storiliLoreEntities)
          .where(and(eq(storiliLoreEntities.id, input.id), eq(storiliLoreEntities.userId, ctx.user.id)));
      }
      return { deleted: true };
    }),

  // --- COMMERCIAL EXPORT HISTORY (OPTION 3) ---
  recordCommercialExport: protectedProcedure
    .input(
      z.object({
        storyTitle: z.string().min(1),
        bundleType: z.string(),
        certificateHash: z.string(),
        manifestJson: z.record(z.string(), z.any()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const database = await resolveDb();
      const userId = ctx.user.id;

      if (database) {
        const [saved] = await database
          .insert(storiliCommercialExports)
          .values({
            userId,
            storyTitle: input.storyTitle,
            bundleType: input.bundleType,
            certificateHash: input.certificateHash,
            manifestJson: input.manifestJson,
          })
          .returning();
        return saved;
      }

      return { id: Date.now(), ...input };
    }),

  listCommercialExports: protectedProcedure.query(async ({ ctx }) => {
    try {
      const database = await resolveDb();
      if (!database) return [];
      const userId = ctx.user.id;
      return await database
        .select()
        .from(storiliCommercialExports)
        .where(eq(storiliCommercialExports.userId, userId))
        .orderBy(desc(storiliCommercialExports.exportedAt));
    } catch {
      return [];
    }
  }),

  // --- MILTON AI CAPTIVATING STORYTELLER ---
  miltonCraftStory: publicProcedure
    .input(
      z.object({
        storyIdea: z.string().trim().min(4).max(1_000),
        formatType: z.enum(["visual_novel", "audio_drama", "short_vertical", "print_book"]),
        genre: z.string().trim().min(1).max(80).default("Inspirational Drama"),
        emotionalTone: z.enum(["uplifting_triumph", "deep_catharsis", "gritty_resilience", "wonder_awe"]),
        motivationalIntensity: z.number().min(1).max(10).default(9),
        artMedium: z.string().trim().min(1).max(80).default("Cinematic Oil & Light"),
        pacing: z.enum(["slow_burn", "balanced", "fast_thriller"]).default("fast_thriller"),
        filterToggles: z.object({
          cliffhangerHooks: z.boolean(),
          sensoryImmersion: z.boolean(),
          motivationalCatalyst: z.boolean(),
          familySafeFilter: z.boolean(),
        }),
      })
    )
    .mutation(async ({ ctx, input }) => {
      checkIpCompliance(input.storyIdea);
      const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
      const model = process.env.SIDECAR_WRITING_MODEL || "gemini-3.8-flash";
      if (apiKey && !ctx.user) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Sign in before using the configured external writing provider." });
      }
      let fallbackReason: "not_configured" | "request_failed" | "invalid_response" = apiKey
        ? "request_failed"
        : "not_configured";

      const prompt = `You are Milton, Streama's master AI storyteller. Turn this story idea into an unforgettable, deeply emotional, motivational, and captivating 4-act narrated experience that keeps listeners and viewers hooked from the first second to the final line.
Genre: ${input.genre} | Format: ${input.formatType} | Tone: ${input.emotionalTone} | Motivational Intensity: ${input.motivationalIntensity}/10 | Pacing: ${input.pacing} | Visual Style: ${input.artMedium}
Toggles: Cliffhangers=${input.filterToggles.cliffhangerHooks}, SensoryDetails=${input.filterToggles.sensoryImmersion}, MotivationalFire=${input.filterToggles.motivationalCatalyst}, FamilySafe=${input.filterToggles.familySafeFilter}

Return ONLY valid JSON:
{
  "storyTitle": "Magnetic title",
  "logline": "One-sentence emotional hook",
  "beats": [
    {
      "title": "Act Title",
      "emotionalArc": "Tension -> Breakthrough",
      "hookLine": "Short punchy teaser",
      "text": "Vivid, rhythmic, emotionally gripping 75-100 word narration paragraph written to be spoken aloud.",
      "visualCue": "Detailed visual prompt in ${input.artMedium} style"
    }
  ]
}
Include 4 escalating acts: (1) In Media Res Hook, (2) The Crucible of Doubt, (3) Rising Surge, (4) Unstoppable Triumph.
User Story Idea: "${input.storyIdea}"`;

      if (apiKey) {
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
              body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: prompt }] }],
                generationConfig: { responseMimeType: "application/json", temperature: 0.9, maxOutputTokens: 3_000 },
              }),
              signal: AbortSignal.timeout(60_000),
            }
          );
          if (res.ok) {
            const data = await res.json();
            const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (typeof raw === "string") {
              let parsed: unknown;
              try {
                parsed = JSON.parse(raw);
              } catch {
                parsed = null;
              }
              const valid = generatedStorySchema.safeParse(parsed);
              if (valid.success) {
                const beats = valid.data.beats.map((beat, index) => ({
                  ...beat,
                  index,
                  durationSec: Math.max(10, Math.ceil(beat.text.split(/\s+/).length / 2.3)),
                }));
                return {
                  agent: "Milton AI",
                  source: "live_provider" as const,
                  provider: "Google Gemini API" as const,
                  model,
                  fallbackReason: null,
                  generatedAt: new Date().toISOString(),
                  storyTitle: valid.data.storyTitle,
                  logline: valid.data.logline,
                  beats,
                };
              }
              fallbackReason = "invalid_response";
            } else {
              fallbackReason = "invalid_response";
            }
          }
        } catch {
          fallbackReason = "request_failed";
        }
      }

      const idea = input.storyIdea.trim();
      return {
        agent: "Milton Story Template",
        source: "template_fallback" as const,
        provider: null,
        model: null,
        fallbackReason,
        generatedAt: new Date().toISOString(),
        storyTitle: `Beyond the Horizon: ${idea.slice(0, 38)}`,
        logline: `An emotional, motivational journey born from "${idea}".`,
        beats: [
          {
            index: 0,
            title: "Act I — The Spark in the Dark",
            emotionalArc: "Breathless Tension → Quiet Resolve",
            hookLine: "Before every breakthrough is the quiet second where you refuse to quit.",
            text: `Listen closely—because every legend starts at the exact second someone refuses to walk away. Right at the heart of ${idea}, the air feels heavy, the odds look stacked to the ceiling, and every safe voice tells you to turn back. Yet inside that stillness, a pulse begins to drum louder than fear. What happens when one stubborn spark decides it will never go out tonight?`,
            visualCue: `${input.artMedium}, twilight horizon, single golden ember glowing against deep shadow`,
            durationSec: 20,
          },
          {
            index: 1,
            title: "Act II — When the Floor Gives Way",
            emotionalArc: "Vulnerability → Earned Grit",
            hookLine: "Pressure doesn't break diamonds—it reveals what was hidden inside.",

            text: `The turning point never arrives with applause; it hits like thunder when your hands are already tired. As ${idea} collides with fierce resistance, doubt whispers that the climb is too steep. Breathe in. Feel the weight of every step that brought you here—because struggle is only wasted if you stop moving. Lift your eyes and watch what shifts when courage takes the wheel.`,
            visualCue: `${input.artMedium}, storm-lit crossroads, dramatic chiaroscuro amber and slate lighting`,
            durationSec: 21,
          },
          {
            index: 2,
            title: "Act III — The Unbreakable Surge",
            emotionalArc: "Relentless Fire → Momentum",
            hookLine: "Once heart catches fire, nothing standing in the path stays the same.",
            text: `Something electric changes in the room the moment hesitation dies. Every setback woven into ${idea} suddenly locks together like fuel feeding an engine at full throttle. You aren't merely surviving the storm anymore—you are becoming the force that commands it. Watch the shadows scatter as relentless grit turns an impossible climb into an unstoppable wave.`,
            visualCue: `${input.artMedium}, dynamic wide-angle shot, beams of radiant golden light piercing dark clouds`,
            durationSec: 19,
          },
          {
            index: 3,
            title: "Act IV — Written in Light",
            emotionalArc: "Triumph → Lasting Inspiration",
            hookLine: "You became the living proof that the climb was worth every scar.",
            text: `Take in the view from the summit of ${idea}. Every sleepless hour, every silent battle, every moment you chose conviction over comfort echoes across this horizon like a symphony. Remember this truth: you are stronger than the noise, bigger than the doubt, and nowhere near finished. Your next great chapter begins right now.`,
            visualCue: `${input.artMedium}, panoramic sunrise over a glowing vista, rich emerald and gold palette`,
            durationSec: 20,
          },
        ],
      };
    }),

  listBooksWithDetailedSummaries: publicProcedure.query(async () => {
    try {
      const listFn = (db as any).listBooks || (db as any).getAllBooks || (db as any).searchBooks;
      const rawBooks = typeof listFn === "function" ? await listFn("") : [];
      return (rawBooks || []).map((b: any) => ({
        bookId: b.id,
        title: b.title || "Untitled Work",
        author: b.author || "Streama Literary Archive",
        genre: b.genre || "Classic & Inspirational Literature",
        publicationEra: b.publishedYear ? String(b.publishedYear) : "Archival Edition",
        executiveOverview:
          b.description ||
          b.summary ||
          `A complete literary work exploring resilience, moral choice, and human transformation in "${b.title}".`,
        plotBreakdown: [
          `Act I (Exposition): Establishes the world, central voice, and opening stakes of ${b.title}.`,
          `Act II (Rising Conflict): Deepens character trials, moral dilemmas, and escalating tension.`,
          `Act III (Climax & Resolution): Converging narrative arcs reach their decisive turning point.`,
        ],
        coreThemes: ["Resilience & Purpose", "Identity & Choice", "Legacy & Transformation"],
        keyCharacters: [
          { name: "Central Protagonist", role: "Carries the emotional & moral spine of the narrative" },
          { name: "Catalyst / Antagonist", role: "Tests the protagonist's resolve at every turning point" },
        ],
        chapterOutline: [
          { chapterNumber: 1, heading: "The Inciting Spark", summary: `Opens ${b.title} with the core conflict and atmosphere.` },
          { chapterNumber: 2, heading: "The Crucible", summary: "Escalates stakes and tests character conviction." },
          { chapterNumber: 3, heading: "The Horizon", summary: "Resolves the central arc with lasting emotional impact." },
        ],
      }));
    } catch {
      return [];
    }
  }),

  authorizeAndPublish: publicProcedure
    .input(
      z.object({
        storyTitle: z.string().min(1),
        storyIdea: z.string().min(1),
        rightsAttested: z.literal(true),
        noUnauthorizedIpAttested: z.literal(true),
        contentRating: z.enum(["G", "PG", "13+", "18+"]),
        commercialLicenseTier: z.enum(["ALL_RIGHTS_RESERVED", "PERSONAL_USE_ONLY", "COMMERCIAL_RESALE"]),
      })
    )
    .mutation(async ({ input }) => {
      const hash = crypto
        .createHash("sha256")
        .update(JSON.stringify({ ...input, at: new Date().toISOString() }))
        .digest("hex");
      return { published: true, certificateHash: hash };
    }),
});
