/** Version checks shared by server-side feature gates. */
import { eq } from "drizzle-orm";
import { userLegalAcceptances } from "../../drizzle/schema";
import { PRIVACY_VERSION, TERMS_VERSION } from "../../shared/legal";
import { getDb } from "../db";

export async function hasCurrentLegalAcceptance(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [acceptance] = await db.select().from(userLegalAcceptances).where(eq(userLegalAcceptances.userId, userId)).limit(1);
  return Boolean(acceptance && acceptance.termsVersion === TERMS_VERSION && acceptance.privacyVersion === PRIVACY_VERSION);
}
