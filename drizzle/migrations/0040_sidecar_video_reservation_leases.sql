ALTER TABLE "sidecar_video_generation_jobs"
  ADD COLUMN IF NOT EXISTS "expires_at" timestamptz;
--> statement-breakpoint
UPDATE "sidecar_video_generation_jobs"
SET "expires_at" = "started_at" + interval '4 minutes'
WHERE "expires_at" IS NULL;
--> statement-breakpoint
ALTER TABLE "sidecar_video_generation_jobs"
  ALTER COLUMN "expires_at" SET NOT NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "sidecar_video_jobs_status_expires_idx"
  ON "sidecar_video_generation_jobs" ("status", "expires_at");
