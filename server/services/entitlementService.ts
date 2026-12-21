export interface UserEntitlementState {
  userId: string;
  trialStartDate: Date;
  isPromoTier: boolean;
  dailyFreeTokensRemaining: number;
  dailyCreatorUsesRemaining: number;
  lastTokenResetAt: Date;
  purchasedTokens: number;
  streamPoints: number;
  monthlySpMarketplaceSpent: number;
  hasActiveSubscription: boolean;
}

export const ECONOMY_CONFIG = {
  TRIAL_DAYS: 30,
  DAILY_FREE_AI_TOKENS: 25,
  DAILY_FREE_FULL_CREATOR_LIMIT: 3, // Daily cap for Full Creator Tools in free/promo tier
  MONTHLY_SP_MARKETPLACE_CAP: 5000,
  SP_PER_TOKEN_PACK: 250,
  TOKENS_PER_PACK: 50,
  FIAT_ONLY_ACTIONS: new Set([
    "MEMECARD_MINT",
    "MASS_WATCH_PARTY_INVITE",
    "PRIVATE_VIDEO_CHAT",
    "INVITED_VIDEO_PODCAST",
  ]),
  PRO_CREATOR_ACTIONS: new Set([
    "FULL_CREATOR_SUITE",
    "STUDIO_PRO_RENDER",
    "CREATOR_MONETIZE_PUBLISH",
    "MULTI_TRACK_AI_GENERATE",
  ]),
};

export function isTrialActive(trialStartDate: Date): boolean {
  const msIn30Days = ECONOMY_CONFIG.TRIAL_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() - new Date(trialStartDate).getTime() <= msIn30Days;
}

export function refreshDailyTokensIfNeeded(user: UserEntitlementState): UserEntitlementState {
  const now = new Date();
  const lastReset = new Date(user.lastTokenResetAt);
  const hoursElapsed = (now.getTime() - lastReset.getTime()) / (1000 * 60 * 60);

  if (hoursElapsed >= 24) {
    const active = isTrialActive(user.trialStartDate);
    user.dailyFreeTokensRemaining = active ? ECONOMY_CONFIG.DAILY_FREE_AI_TOKENS : 0;
    user.dailyCreatorUsesRemaining = active ? ECONOMY_CONFIG.DAILY_FREE_FULL_CREATOR_LIMIT : 0;
    user.lastTokenResetAt = now;
  }
  return user;
}

export function authorizeAction(
  user: UserEntitlementState,
  actionType: string,
  tokenCost = 1,
  paymentMethod: "FREE_DAILY" | "TOKEN_BALANCE" | "STREAMPOINTS" | "FIAT_CARD"
) {
  refreshDailyTokensIfNeeded(user);

  // 1. Displaying & Reposting Content is Always Accessible
  if (actionType === "DISPLAY_OR_REPOST_CONTENT") {
    return { allowed: true, source: "OPEN_ACCESS" };
  }

  // 2. Hard Real-Money Gate (MemeCards, Mass Watch Party Invites, Private/Invited Video & Podcasts)
  if (ECONOMY_CONFIG.FIAT_ONLY_ACTIONS.has(actionType)) {
    if (paymentMethod !== "FIAT_CARD") {
      return {
        allowed: false,
        code: "FIAT_PAYMENT_REQUIRED",
        message: "Real-money card payment is required. Free trial, promos, and StreamPoints cannot be used.",
      };
    }
    return { allowed: true, code: "PROCEED_STRIPE_CHECKOUT" };
  }

  // 3. Full Streama Creator Tools: Restricted to Specified Daily Limit on Free/Promo Tier
  if (ECONOMY_CONFIG.PRO_CREATOR_ACTIONS.has(actionType)) {
    if (user.hasActiveSubscription) {
      return { allowed: true, source: "SUBSCRIPTION_UNLOCKED" };
    }
    if (user.dailyCreatorUsesRemaining >= 1) {
      user.dailyCreatorUsesRemaining -= 1;
      return {
        allowed: true,
        source: "DAILY_CREATOR_ALLOWANCE",
        remainingToday: user.dailyCreatorUsesRemaining,
      };
    }
    if (user.purchasedTokens >= tokenCost) {
      user.purchasedTokens -= tokenCost;
      return { allowed: true, source: "PURCHASED_TOKENS" };
    }
    return {
      allowed: false,
      code: "DAILY_CREATOR_LIMIT_REACHED",
      message: "Daily Full Creator Tools limit reached. Purchase tokens with StreamPoints or a Payment Card to keep creating.",
    };
  }

  // 4. Standard AI & Lite Content Generation (Daily Free Token Cap)
  if (actionType === "AI_OR_CREATOR_GENERATE") {
    if (user.dailyFreeTokensRemaining >= tokenCost) {
      user.dailyFreeTokensRemaining -= tokenCost;
      return { allowed: true, source: "DAILY_FREE" };
    }
    if (user.purchasedTokens >= tokenCost) {
      user.purchasedTokens -= tokenCost;
      return { allowed: true, source: "PURCHASED_TOKENS" };
    }
    return {
      allowed: false,
      code: "TOKEN_LIMIT_REACHED",
      message: "Daily free generation limit reached. Purchase tokens with StreamPoints or a payment card to continue.",
    };
  }

  // 5. StreamPoints Marketplace / Blockchain Cap
  if (actionType === "MARKETPLACE_OR_BLOCKCHAIN_SP" && paymentMethod === "STREAMPOINTS") {
    if (user.monthlySpMarketplaceSpent + tokenCost > ECONOMY_CONFIG.MONTHLY_SP_MARKETPLACE_CAP) {
      return {
        allowed: false,
        code: "SP_CAP_REACHED",
        message: "Monthly StreamPoints marketplace limit reached. Use a payment card or wait for next cycle.",
      };
    }
  }

  return { allowed: true };
}
