
ALTER TABLE "public"."subscriptions"
  ADD COLUMN IF NOT EXISTS "billing_interval" "public"."BillingInterval" NOT NULL DEFAULT 'MONTHLY';

ALTER TABLE "public"."plan_checkouts"
  ADD COLUMN IF NOT EXISTS "billing_interval" "public"."BillingInterval" NOT NULL DEFAULT 'MONTHLY';

UPDATE "public"."subscriptions" AS subscription
SET "billing_interval" = plan."billing_interval"
FROM "public"."plans" AS plan
WHERE subscription."plan_id" = plan."id";

UPDATE "public"."plan_checkouts" AS checkout
SET "billing_interval" = plan."billing_interval"
FROM "public"."plans" AS plan
WHERE checkout."plan_id" = plan."id";
