-- Store the billing cycle chosen at checkout. A plan can be purchased monthly
-- or yearly even though the plan record itself has one default interval.
ALTER TABLE "public"."plan_checkouts"
  ADD COLUMN "billing_interval" "public"."BillingInterval" NOT NULL DEFAULT 'MONTHLY';

ALTER TABLE "public"."subscriptions"
  ADD COLUMN "billing_interval" "public"."BillingInterval" NOT NULL DEFAULT 'MONTHLY';

-- Preserve the interval already used by existing subscriptions and checkouts.
UPDATE "public"."plan_checkouts" AS checkout
SET "billing_interval" = plan."billing_interval"
FROM "public"."plans" AS plan
WHERE checkout."plan_id" = plan."id";

UPDATE "public"."subscriptions" AS subscription
SET "billing_interval" = plan."billing_interval"
FROM "public"."plans" AS plan
WHERE subscription."plan_id" = plan."id";
