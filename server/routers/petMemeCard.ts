/** PROPRIETARY AND CONFIDENTIAL — Streama © 2026 Zachary Lafontaine. */
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { hasCurrentLegalAcceptance } from "../services/legalAcceptanceService";
import {
  createPetMemeCaption,
  createPetMemeCardListing,
  createPetMemeCardTrade,
  getPetMemeCardHolograph,
  getPetMemeCardReadiness,
  getPetMemeCardState,
  getPetMemeCardVerification,
  mintPetMemeCard,
  requestPetMemeCardGrading,
  requestPetMemeCardPrint,
  selectPetMemeCaption,
} from "../services/petMemeCardService";

const cardId = z.string().uuid();
const petMemeCardProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (!(await hasCurrentLegalAcceptance(ctx.user.id))) {
    throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Review and accept the current Streama Terms & Conditions and Privacy Policy before using Pet MemeCards." });
  }
  return next();
});

export const petMemeCardRouter = router({
  getState: petMemeCardProcedure.query(({ ctx }) => getPetMemeCardState(ctx.user.id)),
  readiness: petMemeCardProcedure.query(({ ctx }) => getPetMemeCardReadiness(ctx.user.id)),
  mint: petMemeCardProcedure.input(z.object({ companionId: z.number().int().positive() })).mutation(({ ctx, input }) => mintPetMemeCard(ctx.user.id, input.companionId)),
  verify: petMemeCardProcedure.input(z.object({ cardId })).query(({ ctx, input }) => getPetMemeCardVerification(ctx.user.id, input.cardId)),
  holograph: petMemeCardProcedure.input(z.object({ cardId })).query(({ ctx, input }) => getPetMemeCardHolograph(ctx.user.id, input.cardId)),
  createCaption: petMemeCardProcedure.input(z.object({ cardId, tone: z.enum(["wholesome", "playful", "lore"]), caption: z.string().trim().min(1).max(280) })).mutation(({ ctx, input }) => createPetMemeCaption(ctx.user.id, input.cardId, input.tone, input.caption)),
  selectCaption: petMemeCardProcedure.input(z.object({ cardId, captionId: z.string().uuid() })).mutation(({ ctx, input }) => selectPetMemeCaption(ctx.user.id, input.cardId, input.captionId)),
  createListing: petMemeCardProcedure.input(z.object({ cardId, listingType: z.enum(["fixed", "auction", "bid_request"]), askingAmountCents: z.number().int().positive() })).mutation(({ ctx, input }) => createPetMemeCardListing(ctx.user.id, input.cardId, input.listingType, input.askingAmountCents)),
  createTrade: petMemeCardProcedure.input(z.object({ recipientId: z.number().int().positive(), offeredCardIds: z.array(cardId).min(1).max(6) })).mutation(({ ctx, input }) => createPetMemeCardTrade(ctx.user.id, input.recipientId, input.offeredCardIds)),
  requestPrint: petMemeCardProcedure.input(z.object({ cardId, finish: z.enum(["matte", "glossy", "holofoil", "embossed"]) })).mutation(({ ctx, input }) => requestPetMemeCardPrint(ctx.user.id, input.cardId, input.finish)),
  requestGrading: petMemeCardProcedure.input(z.object({ cardId })).mutation(({ ctx, input }) => requestPetMemeCardGrading(ctx.user.id, input.cardId)),
});
