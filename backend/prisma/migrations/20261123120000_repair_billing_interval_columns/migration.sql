-- Repair databases where the selected billing interval migration was marked
-- applied even though one or both columns are missing from the physical schema.
ALTER TABLE "public"."subscriptions"
  ADD COLUMN IF NOT EXISTS "billing_interval" "public"."BillingInterval" NOT NULL DEFAULT 'MONTHLY';

ALTER TABLE "public"."plan_checkouts"
  ADD COLUMN IF NOT EXISTS "billing_interval" "public"."BillingInterval" NOT NULL DEFAULT 'MONTHLY';

-- Keep existing subscription and checkout records aligned with their plan defaults.
UPDATE "public"."subscriptions" AS subscription
SET "billing_interval" = plan."billing_interval"
FROM "public"."plans" AS plan
WHERE subscription."plan_id" = plan."id";

UPDATE "public"."plan_checkouts" AS checkout
SET "billing_interval" = plan."billing_interval"
FROM "public"."plans" AS plan
WHERE checkout."plan_id" = plan."id";
