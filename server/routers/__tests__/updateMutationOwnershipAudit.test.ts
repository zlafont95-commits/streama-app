/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../..");
const source = (file: string) => readFileSync(resolve(root, `server/routers/${file}`), "utf8");

describe("account-scoped update mutation ownership audit", () => {
  it("keeps direct user predicates on personal playlist, notification, and friend-request writes", () => {
    const playlist = source("playlist.ts");
    const notifications = source("notifications.ts");
    const friendships = source("friendActivity.ts");

    expect(playlist).toContain(".where(and(eq(playlists.id, input.id), eq(playlists.userId, ctx.user.id)))");
    expect(notifications).toContain(".where(and(eq(notifications.id, input.notificationId), eq(notifications.userId, ctx.user.id)))");
    expect(friendships).toContain(".where(and(eq(userFriendships.id, input.requestId), eq(userFriendships.recipientId, ctx.user.id)))");
  });

  it("retains user scoping on external integration connection updates", () => {
    const integrations = source("externalIntegrations.ts");
    expect(integrations).toContain("eq(externalAppIntegrations.userId, ctx.user.id)");
    expect(integrations).toContain("eq(externalAppIntegrations.appName, input.appName)");
  });

  it("requires the correct recipient, host, owner, administrator, or collaborator before shared-state updates", () => {
    const audio = source("audio.ts");
    const chat = source("chat.ts");
    const queue = source("collaborativeQueue.ts");
    const creatorCatalog = source("creatorCatalog.ts");
    const djMode = source("djMode.ts");
    const groupChat = source("groupChat.ts");
    const invites = source("invites.ts");
    const video = source("video.ts");
    const videoCall = source("videoCall.ts");
    const watchParty = source("watchParty.ts");

    expect(audio).toContain("eq(audioProfiles.userId, ctx.user.id)");
    expect(chat).toContain("eq(chatMessages.recipientId, ctx.user.id)");
    expect(queue).toContain("requireQueueAccess(ctx.user.id, input.queueId)");
    expect(creatorCatalog).toContain("requireAdmin(ctx.user)");
    expect(djMode).toContain("queue[0].hostId !== ctx.user.id");
    expect(groupChat).toContain("invite.toUserIdentifier !== String(ctx.user.id)");
    expect(invites).toContain("invite.recipientId !== ctx.user.id");
    expect(video).toContain('requirePlaylistAccess(db, input.playlistId, ctx.user.id, ["owner", "editor"])');
    expect(videoCall).toContain("await requireHost(input.callId, ctx.user.id)");
    expect(watchParty).toContain('membership.role !== "host"');
  });

  it("retains provider verification and conditional pending-state locks before payment writes", () => {
    const paypal = source("paypal.ts");
    const stripe = source("stripe.ts");

    expect(paypal).toContain("getPayPalSubscriptionDetails(input.subscriptionId)");
    expect(paypal).toContain('subscription.status !== "ACTIVE"');
    expect(stripe).toContain("eq(payments.status, \"pending\")");
    expect(stripe).toContain("const fulfillment = await fulfillVerifiedPayment");
    expect(stripe).toContain('emitPaymentInvalidation(ctx.user.id, "verified_provider")');
  });

  it("covers the remaining active update routes with authenticated account, membership, or interaction checks", () => {
    const connectivity = source("connectivityFeatures.ts");
    const feed = source("feed.ts");
    const podcast = source("podcast.ts");
    const streaming = source("streaming.ts");
    const profile = source("userProfile.ts");
    const users = source("users.ts");
    const referrals = source("referrals.ts");

    expect(connectivity).toContain("eq(externalAppIntegrations.userId, ctx.user.id)");
    expect(connectivity).toContain("if (!existing[0])");
    expect(feed).toContain("likePost: protectedProcedure");
    expect(feed).toContain("sharePost: protectedProcedure");
    expect(feed).toContain("eq(feedPostLikes.userId, ctx.user.id)");
    expect(podcast).toContain("eq(podcastRatings.userId, ctx.user.id)");
    expect(podcast).toContain("eq(episodeRatings.userId, ctx.user.id)");
    expect(podcast).toContain("eq(podcastSubscriptions.userId, ctx.user.id)");
    expect(podcast).toContain("eq(podcastSeries.podcastId, podcast[0].id)");
    expect(podcast).toContain("eq(podcastTranscriptions.episodeId, episodeId)");
    expect(streaming).toContain("requireGroupAccess(ctx.user.id, input.groupId)");
    expect(profile).toContain(".where(eq(users.id, ctx.user.id))");
    expect(users).toContain("and(eq(users.id, ctx.user.id), gte(users.points, pricingOption.pointsCost))");
    expect(referrals).toContain("const result = await db.transaction(async tx => {");
    expect(referrals).toContain("eq(referrals.referredUserId, ctx.user.id)");
    expect(referrals).toContain("schema-level unique referral claimant index is the concurrency lock");
  });
});
