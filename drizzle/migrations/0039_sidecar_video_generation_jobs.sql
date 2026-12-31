CREATE TABLE IF NOT EXISTS "sidecar_video_generation_jobs" (
  "id" uuid PRIMARY KEY,
  "user_id" integer NOT NULL,
  "status" varchar(16) NOT NULL DEFAULT 'running' CHECK ("status" IN ('running', 'completed', 'failed')),
  "started_at" timestamptz NOT NULL DEFAULT now(),
  "finished_at" timestamptz
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "sidecar_video_jobs_owner_started_idx"
  ON "sidecar_video_generation_jobs" ("user_id", "started_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "sidecar_video_jobs_status_started_idx"
  ON "sidecar_video_generation_jobs" ("status", "started_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "sidecar_video_jobs_started_idx"
  ON "sidecar_video_generation_jobs" ("started_at");
