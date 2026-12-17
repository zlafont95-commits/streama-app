import {
  pgTable,
  serial,
  integer,
  text,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const storiliLoreEntities = pgTable("storili_lore_entities", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(), // 'character' | 'world_setting' | 'visual_token'
  lockedTraits: text("locked_traits").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const storiliCommercialExports = pgTable("storili_commercial_exports", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  storyTitle: text("story_title").notNull(),
  bundleType: text("bundle_type").notNull(), // 'full_commercial' | 'ebook_print' | 'vertical_video' | 'audio_drama'
  certificateHash: text("certificate_hash").notNull(),
  manifestJson: jsonb("manifest_json").notNull(),
  exportedAt: timestamp("exported_at").defaultNow().notNull(),
});
