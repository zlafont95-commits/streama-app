/** PROPRIETARY AND CONFIDENTIAL — Streama © 2026 Zachary Lafontaine. */
import { eq } from "drizzle-orm";
import { z } from "zod";
import { userLegalAcceptances } from "../../drizzle/schema";
import { PRIVACY_SECTIONS, PRIVACY_VERSION, TERMS_SECTIONS, TERMS_VERSION } from "../../shared/legal";
import { getDb } from "../db";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { hasCurrentLegalAcceptance } from "../services/legalAcceptanceService";

export const legalRouter = router({
  documents: publicProcedure.query(() => ({
    terms: { version: TERMS_VERSION, sections: TERMS_SECTIONS },
    privacy: { version: PRIVACY_VERSION, sections: PRIVACY_SECTIONS },
  })),
  status: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const [acceptance] = await db.select().from(userLegalAcceptances).where(eq(userLegalAcceptances.userId, ctx.user.id)).limit(1);
    const accepted = await hasCurrentLegalAcceptance(ctx.user.id);
    return { accepted, currentVersions: { terms: TERMS_VERSION, privacy: PRIVACY_VERSION }, acceptance: acceptance ?? null };
  }),
  accept: protectedProcedure.input(z.object({ acceptTerms: z.literal(true), acceptPrivacy: z.literal(true) })).mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const now = new Date();
    const [existing] = await db.select({ id: userLegalAcceptances.id }).from(userLegalAcceptances).where(eq(userLegalAcceptances.userId, ctx.user.id)).limit(1);
    const acceptanceSource: "sign_up" | "material_update" = existing ? "material_update" : "sign_up";
    const values = {
      userId: ctx.user.id,
      termsVersion: TERMS_VERSION,
      privacyVersion: PRIVACY_VERSION,
      termsAcceptedAt: now,
      privacyAcceptedAt: now,
      acceptanceSource,
    };
    if (existing) await db.update(userLegalAcceptances).set(values).where(eq(userLegalAcceptances.id, existing.id));
    else await db.insert(userLegalAcceptances).values(values);
    return { accepted: true, currentVersions: { terms: TERMS_VERSION, privacy: PRIVACY_VERSION } };
  }),
});
