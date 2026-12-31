const SIDE_CAR_VIDEO_LEASE_MIGRATION = "0040_sidecar_video_reservation_leases.sql";

export class RequiredStartupMigrationError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "RequiredStartupMigrationError";
  }
}

export async function applySidecarVideoLeaseMigrationFallback(
  content: string,
  execute: (statement: string) => Promise<unknown>,
): Promise<void> {
  const statements = content.split("--> statement-breakpoint").map(statement => statement.trim()).filter(Boolean);
  const addColumnIndex = statements.findIndex(statement => /^ALTER TABLE\s+"sidecar_video_generation_jobs"\s+ADD COLUMN IF NOT EXISTS\s+"expires_at"/i.test(statement));
  const backfillIndex = statements.findIndex(statement => /^UPDATE\s+"sidecar_video_generation_jobs"\s+SET\s+"expires_at"[\s\S]*WHERE\s+"expires_at"\s+IS NULL/i.test(statement));
  const notNullIndex = statements.findIndex(statement => /^ALTER TABLE\s+"sidecar_video_generation_jobs"\s+ALTER COLUMN\s+"expires_at"\s+SET NOT NULL/i.test(statement));

  if (addColumnIndex < 0 || backfillIndex <= addColumnIndex || notNullIndex <= backfillIndex) {
    throw new RequiredStartupMigrationError(
      `Required migration ${SIDE_CAR_VIDEO_LEASE_MIGRATION} must add expires_at, backfill NULL rows, then enforce NOT NULL.`,
    );
  }

  for (const statement of statements) {
    try {
      await execute(statement);
    } catch (error) {
      throw new RequiredStartupMigrationError(
        `Required migration ${SIDE_CAR_VIDEO_LEASE_MIGRATION} failed while applying: ${statement}`,
        { cause: error },
      );
    }
  }
}
