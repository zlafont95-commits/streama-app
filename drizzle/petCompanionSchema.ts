import { pgTable, serial, integer, text, timestamp, jsonb, uniqueIndex } from "drizzle-orm/pg-core";

export const userCompanions = pgTable(
  "user_companions",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull(),
    archetypeId: text("archetype_id").notNull(),
    customName: text("custom_name").notNull(),
    habitat: text("habitat").notNull().default("earth"),
    voiceId: text("voice_id").notNull().default("Puck"),
    personalityPrompt: text("personality_prompt").notNull(),
    currentMood: text("current_mood").notNull().default("calm"),
    level: integer("level").notNull().default(1),
    xp: integer("xp").notNull().default(0),
    equippedLoadout: jsonb("equipped_loadout").$type<Record<string, string>>().default({}),
    livekitRoomName: text("livekit_room_name").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    userIdUniqueIdx: uniqueIndex("user_companions_user_id_unique").on(table.userId),
  })
);
