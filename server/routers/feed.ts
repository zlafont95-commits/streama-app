/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { z } from "zod";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { feedPostComments, feedPostLikes, feedPosts, userFriendships, users } from "../../drizzle/schema";
import { realtimeManager } from "../services/realtimeSubscriptions";

function broadcastFeedInvalidation(mutation: "post_created" | "post_liked" | "post_unliked" | "post_shared" | "comment_created" | "comment_deleted"): void {
  realtimeManager.broadcast("activity", { type: "activity", action: "updated", data: { source: "social_feed", mutation } });
}

export const feedRouter = router({
  createPost: protectedProcedure
    .input(z.object({
      contentType: z.enum(["song", "video", "playlist", "mix", "group_activity"]),
      contentId: z.string().min(1).max(255),
      contentSource: z.string().min(1).max(50),
      title: z.string().min(1).max(255),
      description: z.string().max(5_000).optional(),
      thumbnail: z.string().url().max(500).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db.insert(feedPosts).values({ userId: ctx.user.id, ...input });
      broadcastFeedInvalidation("post_created");
      return { success: true };
    }),

  getFeed: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(50).optional(), offset: z.number().int().min(0).optional() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const posts = await db
        .select({
          id: feedPosts.id,
          userId: feedPosts.userId,
          contentType: feedPosts.contentType,
          contentId: feedPosts.contentId,
          contentSource: feedPosts.contentSource,
          title: feedPosts.title,
          description: feedPosts.description,
          thumbnail: feedPosts.thumbnail,
          likes: feedPosts.likes,
          shares: feedPosts.shares,
          comments: feedPosts.comments,
          createdAt: feedPosts.createdAt,
          authorName: users.name,
        })
        .from(feedPosts)
        .leftJoin(users, eq(feedPosts.userId, users.id))
        .orderBy(desc(feedPosts.createdAt))
        .limit(input.limit ?? 20)
        .offset(input.offset ?? 0);
      const postIds = posts.map(post => post.id);
      const viewerLikes = postIds.length
        ? await db.select({ postId: feedPostLikes.postId }).from(feedPostLikes).where(and(eq(feedPostLikes.userId, ctx.user.id), inArray(feedPostLikes.postId, postIds)))
        : [];
      const likedIds = new Set(viewerLikes.map(like => like.postId));
      return posts.map(post => ({ ...post, authorName: post.authorName, likedByViewer: likedIds.has(post.id) }));
    }),

  getUserPosts: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    return db.select().from(feedPosts).where(eq(feedPosts.userId, ctx.user.id)).orderBy(desc(feedPosts.createdAt));
  }),

  likePost: protectedProcedure
    .input(z.object({ postId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const [post] = await db.select().from(feedPosts).where(eq(feedPosts.id, input.postId)).limit(1);
      if (!post) throw new Error("Post not found");
      const [existingLike] = await db.select({ id: feedPostLikes.id }).from(feedPostLikes).where(and(eq(feedPostLikes.postId, input.postId), eq(feedPostLikes.userId, ctx.user.id))).limit(1);
      if (existingLike) return { success: true, liked: false, likes: post.likes, message: "You already liked this post." };
      try {
        await db.insert(feedPostLikes).values({ postId: input.postId, userId: ctx.user.id });
      } catch {
        return { success: true, liked: false, likes: post.likes, message: "You already liked this post." };
      }
      await db.update(feedPosts).set({ likes: sql`${feedPosts.likes} + 1` }).where(eq(feedPosts.id, input.postId));
      broadcastFeedInvalidation("post_liked");
      return { success: true, liked: true, likes: post.likes + 1, message: "Post liked." };
    }),

  unlikePost: protectedProcedure
    .input(z.object({ postId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const result = await db.transaction(async tx => {
        const [post] = await tx.select().from(feedPosts).where(eq(feedPosts.id, input.postId)).limit(1);
        if (!post) throw new Error("Post not found");
        const [existingLike] = await tx.select({ id: feedPostLikes.id }).from(feedPostLikes).where(and(eq(feedPostLikes.postId, input.postId), eq(feedPostLikes.userId, ctx.user.id))).limit(1);
        if (!existingLike) return { success: true, unliked: false, likes: post.likes, message: "You have not liked this post." };
        await tx.delete(feedPostLikes).where(and(eq(feedPostLikes.postId, input.postId), eq(feedPostLikes.userId, ctx.user.id)));
        await tx.update(feedPosts).set({ likes: sql`GREATEST(${feedPosts.likes} - 1, 0)` }).where(eq(feedPosts.id, input.postId));
        return { success: true, unliked: true, likes: Math.max(0, post.likes - 1), message: "Post unliked." };
      });
      if (result.unliked) broadcastFeedInvalidation("post_unliked");
      return result;
    }),

  listComments: protectedProcedure
    .input(z.object({ postId: z.number().int().positive(), limit: z.number().int().min(1).max(50).default(20) }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const comments = await db.select({ id: feedPostComments.id, userId: feedPostComments.userId, body: feedPostComments.body, createdAt: feedPostComments.createdAt, authorName: users.name }).from(feedPostComments).leftJoin(users, eq(feedPostComments.userId, users.id)).where(eq(feedPostComments.postId, input.postId)).orderBy(desc(feedPostComments.createdAt)).limit(input.limit);
      return comments.map(comment => ({ ...comment, isOwnedByViewer: comment.userId === ctx.user.id }));
    }),

  createComment: protectedProcedure
    .input(z.object({ postId: z.number().int().positive(), body: z.string().trim().min(1).max(1_000) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const result = await db.transaction(async tx => {
        const [post] = await tx.select({ id: feedPosts.id, userId: feedPosts.userId }).from(feedPosts).where(eq(feedPosts.id, input.postId)).limit(1);
        if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Post not found." });
        if (post.userId !== ctx.user.id) {
          const [block] = await tx.select({ id: userFriendships.id }).from(userFriendships).where(and(eq(userFriendships.status, "blocked"), sql`((${userFriendships.requesterId} = ${ctx.user.id} AND ${userFriendships.recipientId} = ${post.userId}) OR (${userFriendships.requesterId} = ${post.userId} AND ${userFriendships.recipientId} = ${ctx.user.id}))`)).limit(1);
          if (block) throw new TRPCError({ code: "FORBIDDEN", message: "Comments are unavailable for this post." });
        }
        await tx.insert(feedPostComments).values({ postId: input.postId, userId: ctx.user.id, body: input.body });
        await tx.update(feedPosts).set({ comments: sql`${feedPosts.comments} + 1` }).where(eq(feedPosts.id, input.postId));
        return { success: true } as const;
      });
      broadcastFeedInvalidation("comment_created");
      return result;
    }),

  deleteComment: protectedProcedure
    .input(z.object({ commentId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const result = await db.transaction(async tx => {
        const [comment] = await tx.select({ id: feedPostComments.id, postId: feedPostComments.postId, userId: feedPostComments.userId }).from(feedPostComments).where(eq(feedPostComments.id, input.commentId)).limit(1);
        if (!comment || comment.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "This comment cannot be deleted." });
        await tx.delete(feedPostComments).where(and(eq(feedPostComments.id, comment.id), eq(feedPostComments.userId, ctx.user.id)));
        await tx.update(feedPosts).set({ comments: sql`GREATEST(${feedPosts.comments} - 1, 0)` }).where(eq(feedPosts.id, comment.postId));
        return { success: true } as const;
      });
      broadcastFeedInvalidation("comment_deleted");
      return result;
    }),

  sharePost: protectedProcedure
    .input(z.object({ postId: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const [post] = await db.select().from(feedPosts).where(eq(feedPosts.id, input.postId)).limit(1);
      if (!post) throw new Error("Post not found");
      await db.update(feedPosts).set({ shares: sql`${feedPosts.shares} + 1` }).where(eq(feedPosts.id, input.postId));
      broadcastFeedInvalidation("post_shared");
      return { success: true, shares: post.shares + 1 };
    }),

  deletePost: protectedProcedure
    .input(z.object({ postId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const [post] = await db.select().from(feedPosts).where(eq(feedPosts.id, input.postId)).limit(1);
      if (!post) throw new Error("Post not found");
      if (post.userId !== ctx.user.id) throw new Error("Can only delete your own posts");
      await db.delete(feedPostLikes).where(eq(feedPostLikes.postId, input.postId));
      await db.delete(feedPosts).where(eq(feedPosts.id, input.postId));
      return { success: true };
    }),
});
