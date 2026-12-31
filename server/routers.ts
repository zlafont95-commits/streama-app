import { contentPageRouter } from "./routers/contentPageRouter";
import { economyRouter } from "./routers/economyRouter";
import { storiliRouters } from "./routers/storili";
const { system: _sSys, auth: _sAuth, audio: storiliAudio, history: storiliHistory,
  subscription: storiliSubscription,
  ...storiliRest
} = storiliRouters;
/**
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * 
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * 
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole 
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 * 
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software 
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
 * 
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies 
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 * 
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine 
 * shall not be liable for any damages arising from the use or inability to use this software.
 * 
 * For licensing inquiries, contact: zlafont95@gmail.com
 * 
 * Last Updated: April 17, 2026
 */

import { liveStreamsRouter } from "./routers/liveStreams";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { subscriptionRouter } from "./routers/subscription";
import { playlistRouter } from "./routers/playlist";
import { musicRouter } from "./routers/music";
import { videoRouter } from "./routers/video";
import { audioRouter } from "./routers/audio";
import { castingRouter } from "./routers/casting";
import { streamingRouter } from "./routers/streaming";
import { feedRouter } from "./routers/feed";
import { usersRouter } from "./routers/users";
import { notificationsRouter } from "./routers/notifications";
import { referralsRouter } from "./routers/referrals";
import { analyticsRouter } from "./routers/analytics";
import { stripeRouter } from "./routers/stripe";
import { paymentAnalyticsRouter } from "./routers/paymentAnalytics";
import { webSearchRouter } from "./routers/webSearch";
import { paypalRouter } from "./routers/paypal";
import { musicStreamingRouter } from "./routers/musicStreaming";
import { videoStreamingRouter } from "./routers/videoStreaming";
import { socialRouter } from "./routers/social";
import { playlistLibraryRouter } from "./routers/playlistLibrary";
import { userProfileRouter } from "./routers/userProfile";
import { searchDiscoveryRouter } from "./routers/searchDiscovery";
import { realtimeRouter } from "./routers/realtime";
import { advancedSearchRouter } from "./routers/advancedSearch";
import { podcastRouter } from "./routers/podcast";
import { advancedPointsRouter } from "./routers/advancedPoints";
import { externalIntegrationsRouter } from "./routers/externalIntegrations";
import { djModeRouter } from "./routers/djMode";
import { likedSongsRouter } from "./routers/likedSongs";
import { historyRouter } from "./routers/history";
import { achievementsRouter } from "./routers/achievements";
import { chatRouter } from "./routers/chat";
import { presenceRouter } from "./routers/presence";
import { licenseRouter } from "./routers/license";
import { adminLicenseRouter } from "./routers/adminLicense";
import { licenseEnforcementRouter } from "./routers/licenseEnforcement";
import { realtimeFeaturesRouter } from "./routers/realtimeFeatures";
import { realtimeSearchRouter } from "./routers/realtimeSearch";
import { realtimeContentRouter } from "./routers/realtimeContent";
import { ownerLicenseRouter } from "./routers/ownerLicense";
import { licenseValidationRouter } from "./routers/licenseValidation";
import { licenseExportImportRouter } from "./routers/licenseExportImport";
import { licenseProtectedFeaturesRouter } from "./routers/licenseProtectedFeatures";
import { musicStreamingFeaturesRouter } from "./routers/musicStreamingFeatures";
import { socialMessagingFeaturesRouter } from "./routers/socialMessagingFeatures";
import { engagementFeaturesRouter } from "./routers/engagementFeatures";
import { paymentSubscriptionFeaturesRouter } from "./routers/paymentSubscriptionFeatures";
import { adminAnalyticsRouter } from "./routers/adminAnalytics";
import { searchDiscoveryFeaturesRouter } from "./routers/searchDiscoveryFeatures";
import { connectivityFeaturesRouter } from "./routers/connectivityFeatures";
import { platformSyncRouter } from "./routers/platformSync";
import { ipfsRouter } from "./routers/ipfs";
import { companionRouter } from "./routers/companion";
import { companionMultiplayerRouter } from "./routers/companionMultiplayer";
import { groupChatRouter } from "./routers/groupChat";
import { collaborativeQueueRouter } from "./routers/collaborativeQueue";
import { watchPartyRouter } from "./routers/watchParty";
import { friendActivityRouter } from "./routers/friendActivity";
import { safetyRouter } from "./routers/safety";
import { videoCallRouter } from "./routers/videoCall";
import { invitesRouter } from "./routers/invites";
import { creatorCatalogRouter } from "./routers/creatorCatalog";
import { streamaAssistantRouter } from "./routers/streamaAssistant";
import { petMemeCardRouter } from "./routers/petMemeCard";
import { legalRouter } from "./routers/legal";
import { externalServiceAdminRouter } from "./routers/externalServiceAdmin";
import { sidecarCreativeRouter } from "./routers/sidecarCreative";


export const appRouter = router({
  contentPage: contentPageRouter,
  economy: economyRouter,
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(({ ctx }) => {
      if (!ctx.user) return null;

      return {
        ...ctx.user,
        navigationAccess: {
          admin: ctx.user.role === "admin",
          owner: Boolean(process.env.OWNER_OPEN_ID) && ctx.user.openId === process.env.OWNER_OPEN_ID,
        },
      };
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const clearCookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...clearCookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Feature routers
  subscription: subscriptionRouter,
  playlist: playlistRouter,
  music: musicRouter,
  video: videoRouter,
  audio: audioRouter,
  casting: castingRouter,
  streaming: streamingRouter,
  feed: feedRouter,
  users: usersRouter,
  notifications: notificationsRouter,
  referrals: referralsRouter,
  analytics: analyticsRouter,
  stripe: stripeRouter,
  paypal: paypalRouter,
  paymentAnalytics: paymentAnalyticsRouter,
  webSearch: webSearchRouter,
  
  // Phase 16: Comprehensive API Implementation
  musicStreaming: musicStreamingRouter,
  videoStreaming: videoStreamingRouter,
  social: socialRouter,
  playlistLibrary: playlistLibraryRouter,
  userProfile: userProfileRouter,
  searchDiscovery: searchDiscoveryRouter,
  realtime: realtimeRouter,
  advancedSearch: advancedSearchRouter,
  podcast: podcastRouter,
  advancedPoints: advancedPointsRouter,
  collaborativeQueue: collaborativeQueueRouter,
  externalIntegrations: externalIntegrationsRouter,
  djMode: djModeRouter,
  likedSongs: likedSongsRouter,
  history: historyRouter,
  achievements: achievementsRouter,
  chat: chatRouter,
  presence: presenceRouter,
  license: licenseRouter,
  adminLicense: adminLicenseRouter,
  licenseEnforcement: licenseEnforcementRouter,
  realtimeFeatures: realtimeFeaturesRouter,
  realtimeSearch: realtimeSearchRouter,
  realtimeContent: realtimeContentRouter,
  ownerLicense: ownerLicenseRouter,
  licenseValidation: licenseValidationRouter,
  licenseExportImport: licenseExportImportRouter,
  licenseProtectedFeatures: licenseProtectedFeaturesRouter,
  musicStreamingFeatures: musicStreamingFeaturesRouter,
  socialMessaging: socialMessagingFeaturesRouter,
  engagement: engagementFeaturesRouter,
  paymentSubscription: paymentSubscriptionFeaturesRouter,
  adminAnalytics: adminAnalyticsRouter,
  searchDiscoveryFeatures: searchDiscoveryFeaturesRouter,
  connectivity: connectivityFeaturesRouter,
  platformSync: platformSyncRouter,
  ipfs: ipfsRouter,
  companion: companionRouter,
  companionMultiplayer: companionMultiplayerRouter,
  groupChat: groupChatRouter,
  watchParty: watchPartyRouter,
  friendActivity: friendActivityRouter,
  safety: safetyRouter,
  videoCall: videoCallRouter,
  invites: invitesRouter,
  creatorCatalog: creatorCatalogRouter,
  streamaAssistant: streamaAssistantRouter,
  petMemeCard: petMemeCardRouter,
  legal: legalRouter,
  externalServiceAdmin: externalServiceAdminRouter,
  sidecarCreative: sidecarCreativeRouter,
  liveStreams: liveStreamsRouter,
  ...storiliRest,
  storiliAudio,
  storiliHistory,
  storiliSubscription,
});

export type AppRouter = typeof appRouter;
