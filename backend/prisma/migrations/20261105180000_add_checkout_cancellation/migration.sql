ALTER TABLE "plan_checkouts"
ADD COLUMN IF NOT EXISTS "cancelled_at" TIMESTAMPTZ;
