import "dotenv/config";
import { getDb } from "../server/db";
import { users, creatorCatalogItems, videos, podcasts, podcastEpisodes } from "../drizzle/schema";

async function seed() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_URL is not reachable");

  let existingUsers = await db.select().from(users).limit(1);
  if (!existingUsers.length) {
    await db.insert(users).values({
      openId: process.env.OWNER_OPEN_ID || "streama-owner-seed",
      name: "Streama Official",
      email: "admin@streampointapp.com",
      role: "admin",
    });
    existingUsers = await db.select().from(users).limit(1);
  }
  const ownerId = existingUsers[0].id;
  const now = new Date();

  await db.insert(creatorCatalogItems).values([
    {
      ownerId,
      mediaType: "track",
      title: "Midnight Neon Drive",
      creatorName: "Streama Synth",
      storageKey: "https://soundhelix.com",
      artworkUrl: "https://unsplash.com",
      rightsAttested: true,
      rightsStatement: "Public sample track for Streama catalog.",
      moderationStatus: "approved",
      reviewedBy: ownerId,
      reviewedAt: now,
      publishedAt: now,
    },
    {
      ownerId,
      mediaType: "track",
      title: "Pacific Coast Sunset",
      creatorName: "VanCity Beats",
      storageKey: "https://soundhelix.com",
      artworkUrl: "https://unsplash.com",
      rightsAttested: true,
      rightsStatement: "Public sample track for Streama catalog.",
      moderationStatus: "approved",
      reviewedBy: ownerId,
      reviewedAt: now,
      publishedAt: now,
    },
    {
      ownerId,
      mediaType: "video",
      title: "Live Stage Visuals: Blazes",
      creatorName: "Streama Originals",
      storageKey: "https://googleapis.com",
      artworkUrl: "https://unsplash.com",
      rightsAttested: true,
      rightsStatement: "Public sample video for Streama catalog.",
      moderationStatus: "approved",
      reviewedBy: ownerId,
      reviewedAt: now,
      publishedAt: now,
    },
    {
      ownerId,
      mediaType: "podcast",
      title: "Building Next-Gen Streaming Apps Ep. 1",
      creatorName: "Streama Tech Talk",
      storageKey: "https://soundhelix.com",
      artworkUrl: "https://unsplash.com",
      rightsAttested: true,
      rightsStatement: "Public sample podcast for Streama catalog.",
      moderationStatus: "approved",
      reviewedBy: ownerId,
      reviewedAt: now,
      publishedAt: now,
    },
  ]);

  const [podRes] = await db.insert(podcasts).values({
    creatorId: ownerId,
    title: "Streama Creator Sessions",
    description: "Weekly conversations on music, live streaming, and independent creators.",
    coverArtUrl: "https://unsplash.com",
    category: "Technology & Music",
    isPublished: true,
    totalEpisodes: 1,
    totalListeners: 120,
  });

  await db.insert(podcastEpisodes).values({
    podcastId: Number(podRes.insertId),
    episodeNumber: 1,
    title: "Episode 1: Launching Live Rooms & Creator Drops",
    description: "How creators use live rooms, watch parties, and instant drops.",
    audioFileUrl: "https://soundhelix.com",
    durationSeconds: 360,
    isPublished: true,
  });

  console.log("Seeded public music, videos, and podcasts successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
