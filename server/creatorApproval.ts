import { TRPCError } from "@trpc/server";

export const OWNER_EMAIL = "zlafont95@gmail.com";
export const OWNER_FEE_PERCENT = 8;

export function assertOwnerOnly(user: { email?: string | null } | null | undefined) {
  if (!user?.email || user.email.toLowerCase().trim() !== OWNER_EMAIL) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Access restricted to platform owner (Zachary LaFontaine).",
    });
  }
}

export interface CollaboratorSplit {
  name: string;
  stripeAccountId?: string;
  sharePercent: number;
}

export function calculateAndValidateSplits(
  totalAmountCents: number,
  collaborators: CollaboratorSplit[] = []
) {
  const totalCollabPercent = collaborators.reduce((sum, c) => sum + c.sharePercent, 0);
  const creatorPercent = 100 - OWNER_FEE_PERCENT - totalCollabPercent; // Out of remaining 92%

  if (creatorPercent <= 0) {
    throw new Error("Creator must retain a positive percentage.");
  }

  for (const collab of collaborators) {
    if (collab.sharePercent >= creatorPercent) {
      throw new Error(
        `Collaborator "${collab.name}" (${collab.sharePercent}%) cannot receive equal to or more than the primary creator (${creatorPercent}%).`
      );
    }
  }

  const ownerCents = Math.round(totalAmountCents * (OWNER_FEE_PERCENT / 100));
  const collaboratorPayouts = collaborators.map((c) => ({
    ...c,
    amountCents: Math.round(totalAmountCents * (c.sharePercent / 100)),
  }));
  const totalCollabCents = collaboratorPayouts.reduce((sum, c) => sum + c.amountCents, 0);
  const creatorCents = totalAmountCents - ownerCents - totalCollabCents;

  return {
    ownerCents,
    creatorCents,
    collaboratorPayouts,
    percentages: {
      owner: OWNER_FEE_PERCENT,
      creator: creatorPercent,
    },
  };
}
