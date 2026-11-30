-- The Prisma schema already contains revokedAt; the original migration did not.
-- Additive, preserves existing users, tokens, progress and courses.
-- IF NOT EXISTS supports databases where the column was added via db push.
ALTER TABLE "refresh_tokens" ADD COLUMN IF NOT EXISTS "revokedAt" TIMESTAMP(3);
CREATE INDEX IF NOT EXISTS "refresh_tokens_revokedAt_idx" ON "refresh_tokens"("revokedAt");
