import { COOKIE_NAME } from "@shared/const";
import * as db from "../storiliDb";
// Note: literatureSearch is imported dynamically in the search procedure
// Note: sceneExtraction and visualGeneration are imported dynamically in their procedures
// Note: voiceAnalysis is imported dynamically in the creations procedures
import { getSessionCookieOptions } from "../_core/cookies";
import { systemRouter } from "../_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { buildBookInsert, normalizeExternalBookInput } from "../services/bookResolution";
import { storiliMiltonRouter } from "./storiliMilton";

export const storiliRouters = {
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  storiliMilton: storiliMiltonRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  literature: router({
    search: publicProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "query" in val) {
          return { query: String((val as any).query), limit: Number((val as any).limit) || 20 };
        }
        throw new Error("Invalid input");
      })
      .query(async ({ input }) => {
        try {
          const { aggregatedSearch } = await import("../services/literatureSearch");
          return aggregatedSearch(input.query, input.limit);
        } catch (error) {
          console.error("[Literature Search] Error:", error);
          return [];
        }
      }),

    getBook: publicProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "bookId" in val) {
          return { bookId: Number((val as any).bookId) };
        }
        throw new Error("Invalid input");
      })
      .query(async ({ input }) => {
        try {
          return await db.getBookById(input.bookId);
        } catch (error) {
          console.error("[Get Book] Error:", error);
          return null;
        }
      }),

    resolveBook: publicProcedure
      .input(normalizeExternalBookInput)
      .mutation(async ({ input }) => {
        const existing = await db.getBookBySource(input.source, input.sourceId);
        if (existing) return existing;

        const { fetchGutenbergContent, fetchOpenLibraryContent } = await import("../services/literatureSearch");
        const content = input.source === "gutenberg"
          ? await fetchGutenbergContent(input.sourceId)
          : await fetchOpenLibraryContent(input.sourceId);
        await db.createBook(buildBookInsert(input, content));
        return (await db.getBookBySource(input.source, input.sourceId)) ?? null;
      }),
  }),

  library: router({
    getMyLibrary: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await db.getUserLibrary(ctx.user.id);
      } catch (error) {
        console.error("[Get Library] Error:", error);
        return [];
      }
    }),

    addBook: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "bookId" in val) {
          return { bookId: Number((val as any).bookId) };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ ctx, input }) => {
        try {
          return await db.addToUserLibrary({
            userId: ctx.user.id,
            bookId: input.bookId,
            status: "reading",
          });
        } catch (error) {
          console.error("[Add Book] Error:", error);
          throw error;
        }
      }),

    updateProgress: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return {
            bookId: Number(v.bookId),
            currentPosition: Number(v.currentPosition) || 0,
            readingProgress: Number(v.readingProgress) || 0,
            currentChapter: Number(v.currentChapter) || 0,
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ ctx, input }) => {
        try {
          return await db.updateUserLibraryProgress(ctx.user.id, input.bookId, {
            currentPosition: input.currentPosition,
            readingProgress: input.readingProgress,
            currentChapter: input.currentChapter,
          });
        } catch (error) {
          console.error("[Update Progress] Error:", error);
          throw error;
        }
      }),
  }),

  preferences: router({
    get: protectedProcedure.query(({ ctx }) => db.getUserPreferences(ctx.user.id)),
    update: protectedProcedure
      .input((val: unknown) => {
        if (typeof val !== "object" || val === null) throw new Error("Invalid input");
        const v = val as any;
        return {
          narratorVoiceId: v.narratorVoiceId ? String(v.narratorVoiceId) : null,
          language: String(v.language || "en").slice(0, 10),
          playbackSpeed: String(v.playbackSpeed || "1").slice(0, 10),
          visualStyle: String(v.visualStyle || "cinematic").slice(0, 100),
        };
      })
      .mutation(({ ctx, input }) => db.upsertUserPreferences(ctx.user.id, input)),
  }),

  bookmarks: router({
    list: protectedProcedure
      .input((val: unknown) => {
        if (val === undefined || val === null) return {};
        if (typeof val !== "object") throw new Error("Invalid input");
        return { bookId: (val as any).bookId ? Number((val as any).bookId) : undefined };
      })
      .query(({ ctx, input }) => db.getUserBookmarks(ctx.user.id, input.bookId)),
    create: protectedProcedure
      .input((val: unknown) => {
        if (typeof val !== "object" || val === null) throw new Error("Invalid input");
        const v = val as any;
        return {
          bookId: Number(v.bookId),
          positionSeconds: Math.max(0, Number(v.positionSeconds) || 0),
          label: v.label ? String(v.label).slice(0, 255) : undefined,
          note: v.note ? String(v.note) : undefined,
        };
      })
      .mutation(({ ctx, input }) => db.createUserBookmark({ userId: ctx.user.id, ...input })),
    update: protectedProcedure
      .input((val: unknown) => {
        if (typeof val !== "object" || val === null) throw new Error("Invalid input");
        const v = val as any;
        return {
          bookmarkId: Number(v.bookmarkId),
          positionSeconds: Math.max(0, Number(v.positionSeconds) || 0),
          label: v.label ? String(v.label).slice(0, 255) : null,
          note: v.note ? String(v.note) : null,
        };
      })
      .mutation(({ ctx, input }) => db.updateUserBookmark(ctx.user.id, input.bookmarkId, {
        positionSeconds: input.positionSeconds,
        label: input.label,
        note: input.note,
      })),
    remove: protectedProcedure
      .input((val: unknown) => ({ bookmarkId: Number((val as any)?.bookmarkId) }))
      .mutation(({ ctx, input }) => db.deleteUserBookmark(ctx.user.id, input.bookmarkId)),
  }),

  subscription: router({
    getPlan: protectedProcedure.query(async ({ ctx }) => {
      const { getPlanSummary } = await import("../services/featureGating");
      const plan = await db.getUserPlan(ctx.user.id);
      return getPlanSummary(plan.plan);
    }),
    requestUpgrade: protectedProcedure.mutation(async ({ ctx }) => {
      const plan = await db.getUserPlan(ctx.user.id);
      if (plan.plan === "premium") return { status: "active" as const, message: "Premium is already active." };
      return {
        status: "ready" as const,
        message: "Premium checkout is ready to connect to Stripe from Settings → Payment.",
        userId: ctx.user.id,
      };
    }),
  }),

  visuals: router({
    generateScenes: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return {
            bookId: Number(v.bookId),
            text: String(v.text),
            chapterNumber: Number(v.chapterNumber) || 0,
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input }) => {
        try {
          const { extractScenes } = await import("../services/sceneExtraction");
          const book = await db.getBookById(input.bookId);
          if (!book) throw new Error("Book not found");

          const scenes = await extractScenes(
            input.text || book.content || "",
            book.title,
            input.chapterNumber
          );

          return scenes;
        } catch (error) {
          console.error("[Generate Scenes] Error:", error);
          throw error;
        }
      }),

    generateRealtimeVisuals: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return {
            bookId: Number(v.bookId),
            bookTitle: String(v.bookTitle),
            bookAuthor: v.bookAuthor ? String(v.bookAuthor) : undefined,
            audioSegments: Array.isArray(v.audioSegments) ? v.audioSegments : [],
            visualStyle: String(v.visualStyle || "cinematic"),
            colorPalette: Array.isArray(v.colorPalette) ? v.colorPalette : undefined,
            intensity: v.intensity ? Number(v.intensity) : 0.5,
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input, ctx }) => {
        try {
          const { streamVisualGeneration } = await import("../services/realtimeVisualGeneration");
          return await streamVisualGeneration({
            bookId: input.bookId,
            userId: ctx.user.id,
            audioSegments: input.audioSegments,
            bookTitle: input.bookTitle,
            bookAuthor: input.bookAuthor,
            visualStyle: input.visualStyle as any,
            colorPalette: input.colorPalette,
            intensity: input.intensity,
          });
        } catch (error) {
          console.error("[Realtime Visuals] Error:", error);
          throw error;
        }
      }),

    generateVisuals: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return {
            bookId: Number(v.bookId),
            prompts: Array.isArray(v.prompts)
              ? v.prompts.map((p: any) => ({
                  prompt: String(p.prompt),
                  timestamp: Number(p.timestamp) || 0,
                  duration: Number(p.duration) || 8,
                }))
              : [],
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input }) => {
        try {
          const { generateVisualSequence } = await import("../services/visualGeneration");
          const book = await db.getBookById(input.bookId);
          if (!book) throw new Error("Book not found");

          const visuals = await generateVisualSequence(input.prompts, book.title);

          return visuals;
        } catch (error) {
          console.error("[Generate Visuals] Error:", error);
          throw error;
        }
      }),
    getPrefetchMetrics: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "hours" in val) {
          const hours = Number((val as any).hours);
          return { hours: Number.isFinite(hours) ? hours : 24 };
        }
        return { hours: 24 };
      })
      .query(async ({ input, ctx }) => db.getVisualPrefetchMetrics(input.hours, ctx.user.id)),
  }),

  audiobook: router({
    getAvailableVoices: publicProcedure.query(async () => {
      try {
        const { getAvailableVoices } = await import("../services/elevenLabsIntegration");
        const voices = await getAvailableVoices();
        return voices || [];
      } catch (error) {
        console.error("[Get Voices] Error:", error);
        return [];
      }
    }),

    generateAudioWithTTS: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return {
            bookId: Number(v.bookId),
            bookTitle: String(v.bookTitle),
            segments: Array.isArray(v.segments)
              ? v.segments.map((s: any) => ({
                  id: String(s.id),
                  text: String(s.text),
                  emotionalContext: String(s.emotionalContext || "neutral"),
                  voiceId: s.voiceId ? String(s.voiceId) : undefined,
                  character: s.character ? String(s.character) : undefined,
                  languageCode: s.languageCode ? String(s.languageCode).slice(0, 10) : undefined,
                }))
              : [],
            voiceId: String(v.voiceId),
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input }) => {
        try {
          const { generateAudioSegments } = await import(
            "../services/elevenLabsIntegration"
          );
          return await generateAudioSegments(
            input.segments,
            input.voiceId,
            input.bookId,
            (completed, total) => {
              console.log(`[Audio Generation] Progress: ${completed}/${total}`);
            }
          );
        } catch (error) {
          console.error("[Audio Generation] Error:", error);
          throw error;
        }
      }),

    generateLiveStoryReel: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        const { generateLiveStoryReel } = await import("../services/liveStoryReel");
        return await generateLiveStoryReel(ctx.user.id);
      } catch (error) {
        console.error("[Live Story Reel] Error:", error);
        throw error;
      }
    }),

    getUsageStats: protectedProcedure.query(async () => {
      try {
        const { getUsageStats } = await import("../services/elevenLabsIntegration");
        return await getUsageStats();
      } catch (error) {
        console.error("[Usage Stats] Error:", error);
        return null;
      }
    }),

    generateAudiobook: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return {
            bookId: Number(v.bookId),
            bookTitle: String(v.bookTitle),
            bookGenre: String(v.bookGenre),
            bookText: String(v.bookText),
            narratorId: String(v.narratorId),
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input }) => {
        try {
          const { createAudiobookWithVisuals } = await import(
            "../services/audioNarration"
          );
          return await createAudiobookWithVisuals(
            input.bookId,
            input.bookTitle,
            input.bookGenre,
            input.bookText,
            input.narratorId
          );
        } catch (error) {
          console.error("[Audiobook Generation] Error:", error);
          throw error;
        }
      }),


  }),

  sharing: router({
    generateShareMetadata: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return {
            creationId: Number(v.creationId),
            platform: String(v.platform),
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input }) => {
        try {
          const { generateShareMetadata, generatePlatformShareUrls } = await import(
            "../services/socialSharing"
          );
          const creation = await db.getUserCreationById(input.creationId);
          if (!creation) throw new Error("Creation not found");

          const metadata = await generateShareMetadata(
            {
              voiceTranscription: creation.voiceTranscription || "",
              emotionalTone: creation.emotionalTone || "",
              visualStyle: creation.visualStyle || "",
              imageUrl: creation.imageUrl || "",
            },
            input.platform as any
          );

          if (!metadata) throw new Error("Failed to generate metadata");

          const shareUrls = generatePlatformShareUrls(
            `https://literature-storyteller.app/share/${input.creationId}`,
            metadata
          );

          return { metadata, shareUrls };
        } catch (error) {
          console.error("[Share Metadata] Error:", error);
          throw error;
        }
      }),
  }),

  recommendations: router({
    getPersonalizedRecommendations: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return { limit: Number(v.limit) || 10 };
        }
        throw new Error("Invalid input");
      })
      .query(async ({ input, ctx }) => {
        try {
          const { generateRecommendations } = await import(
            "../services/recommendations"
          );
          const userLibrary = await db.getUserLibrary(ctx.user.id);
          const userCreations = await db.getUserCreations(ctx.user.id);

          const preferences = {
            userId: ctx.user.id,
            favoriteGenres: ["fiction", "mystery", "science fiction"],
            favoriteAuthors: ["Unknown"],
            readingHistory: userLibrary.map((entry: any) => ({
              bookId: entry.bookId,
              title: "Unknown",
              genre: "fiction",
              author: "Unknown",
              rating: 4,
            })),
            creationHistory: userCreations.map((creation: any) => ({
              emotionalTone: creation.emotionalTone || "neutral",
              visualStyle: creation.visualStyle || "cinematic",
            })),
          };

          return await generateRecommendations(preferences, input.limit);
        } catch (error) {
          console.error("[Recommendations] Error:", error);
          throw error;
        }
      }),

    getSimilarBooks: publicProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return {
            bookTitle: String(v.bookTitle),
            bookGenre: String(v.bookGenre),
            bookAuthor: String(v.bookAuthor),
            limit: Number(v.limit) || 5,
          };
        }
        throw new Error("Invalid input");
      })
      .query(async ({ input }) => {
        try {
          const { findSimilarBooks } = await import("../services/recommendations");
          return await findSimilarBooks(
            input.bookTitle,
            input.bookGenre,
            input.bookAuthor,
            input.limit
          );
        } catch (error) {
          console.error("[Similar Books] Error:", error);
          throw error;
        }
      }),
  }),

  history: router({
    searchHistorical: publicProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return {
            query: String(v.query),
            contentType: v.contentType ? String(v.contentType) : undefined,
            period: v.period ? String(v.period) : undefined,
            limit: Number(v.limit) || 20,
          };
        }
        throw new Error("Invalid input");
      })
      .query(async ({ input }) => {
        try {
          const { searchHistoricalContent } = await import("../services/historicalSearch");
          return await searchHistoricalContent(input.query, input.limit);
        } catch (error) {
          console.error("[Historical Search] Error:", error);
          return [];
        }
      }),
  }),
  creations: router({
    createFromVoice: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return {
            audioData: String(v.audioData),
            visualStyle: String(v.visualStyle) || "cinematic",
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input, ctx }) => {
        try {
          const { analyzeVoiceEmotion, generateVisualPromptFromVoice } = await import(
            "../services/voiceAnalysis"
          );
          const { generateImage } = await import("../_core/imageGeneration");
          const { storagePut } = await import("../storage");

          // Convert base64 to blob and upload to S3
          const audioBuffer = Buffer.from(input.audioData.split(",")[1] || input.audioData, "base64");
          const audioKey = `creations/${ctx.user.id}/voice-${Date.now()}.webm`;
          const audioResult = await storagePut(audioKey, audioBuffer, "audio/webm");

          // Analyze voice emotion
          const voiceAnalysis = await analyzeVoiceEmotion(audioResult.url);
          if (!voiceAnalysis) {
            throw new Error("Failed to analyze voice");
          }

          // Generate visual prompt from voice
          const visualPrompt = await generateVisualPromptFromVoice(
            voiceAnalysis.transcription,
            voiceAnalysis,
            input.visualStyle
          );

          if (!visualPrompt) {
            throw new Error("Failed to generate visual prompt");
          }

          // Generate image
          const imageResult = await generateImage({
            prompt: visualPrompt,
          });

          if (!imageResult?.url) {
            throw new Error("Failed to generate image");
          }

          // Save to S3
          const imageKey = `creations/${ctx.user.id}/image-${Date.now()}.png`;
          const imagePath = imageResult.url;

          // Create user creation record
                    const creation = await db.createUserCreation({
            userId: ctx.user.id,
            voiceTranscription: voiceAnalysis.transcription,
            visualPrompt: visualPrompt,
            imageUrl: imagePath,
            imageKey: imageKey,
            visualStyle: input.visualStyle,
            emotionalTone: voiceAnalysis.primaryEmotion,
            confidenceScore: voiceAnalysis.confidence,
          });

          // Create voice analysis record
          if (creation && creation.id) {
            await db.createVoiceAnalysis({
              creationId: creation.id,
              audioUrl: audioResult.url,
              audioKey: audioKey,
              durationSeconds: 0,
              primaryEmotion: voiceAnalysis.primaryEmotion,
              emotionScores: JSON.stringify(voiceAnalysis.emotionScores),
              tone: voiceAnalysis.tone,
              pace: voiceAnalysis.pace,
              intensity: voiceAnalysis.intensity,
            });
          }

          return creation;
        } catch (error) {
          console.error("[Create from Voice] Error:", error);
          throw error;
        }
      }),

    createFromPrompt: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          const prompt = String(v.prompt ?? "").trim();
          if (!prompt) throw new Error("Prompt is required");
          return {
            prompt: prompt.slice(0, 1000),
            visualStyle: String(v.visualStyle || "cinematic").slice(0, 100),
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input, ctx }) => {
        try {
          const { generateVisualScene } = await import("../services/visualGeneration");
          const styledPrompt = `${input.prompt}. Art style: ${input.visualStyle}, graphic novel & cinematic scene illustration, rich lighting and high detail.`;
          const scene = await generateVisualScene(styledPrompt, "Storili AI Creator", 1);

          if (!scene?.imageUrl) {
            throw new Error("Failed to generate graphic scene");
          }

          const creation = await db.createUserCreation({
            userId: ctx.user.id,
            voiceTranscription: input.prompt,
            visualPrompt: styledPrompt,
            imageUrl: scene.imageUrl,
            imageKey: scene.imageKey,
            visualStyle: input.visualStyle,
            emotionalTone: "creative",
            confidenceScore: 1,
          });

          return creation;
        } catch (error) {
          console.error("[Create From Prompt] Error:", error);
          throw error;
        }
      }),

    getMyCreations: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await db.getUserCreations(ctx.user.id);
      } catch (error) {
        console.error("[Get Creations] Error:", error);
        throw error;
      }
    }),

    getCreation: publicProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "creationId" in val) {
          return { creationId: Number((val as any).creationId) };
        }
        throw new Error("Invalid input");
      })
      .query(async ({ input }) => {
        try {
          return await db.getUserCreationById(input.creationId);
        } catch (error) {
          console.error("[Get Creation] Error:", error);
          throw error;
        }
      }),

    deleteCreation: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "creationId" in val) {
          return { creationId: Number((val as any).creationId) };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input, ctx }) => {
        try {
          const creation = await db.getUserCreationById(input.creationId);
          if (!creation || creation.userId !== ctx.user.id) {
            throw new Error("Unauthorized");
          }
          await db.deleteUserCreation(input.creationId);
          return { success: true };
        } catch (error) {
          console.error("[Delete Creation] Error:", error);
          throw error;
        }
      }),
  }),

  audio: router({
    getAudioFiles: publicProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "bookId" in val) {
          return { bookId: Number((val as any).bookId) };
        }
        throw new Error("Invalid input");
      })
      .query(async ({ input }) => {
        try {
          return await db.getAudioFilesByBookId(input.bookId);
        } catch (error) {
          console.error("[Get Audio Files] Error:", error);
          return [];
        }
      }),

    startSession: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "audioFileId" in val) {
          return { audioFileId: Number((val as any).audioFileId) };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ ctx, input }) => {
        try {
          return await db.createAudioSession({
            userId: ctx.user.id,
            audioFileId: input.audioFileId,
          });
        } catch (error) {
          console.error("[Start Session] Error:", error);
          throw error;
        }
      }),

    updateSession: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null) {
          const v = val as any;
          return {
            sessionId: Number(v.sessionId),
            positionSeconds: Number(v.positionSeconds) || 0,
            isCompleted: (v.isCompleted ? "true" : "false") as "true" | "false",
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input }) => {
        try {
          return await db.updateAudioSession(input.sessionId, {
            positionSeconds: input.positionSeconds,
            isCompleted: input.isCompleted,
          });
        } catch (error) {
          console.error("[Update Session] Error:", error);
          throw error;
        }
      }),
  }),
};


