CREATE TABLE IF NOT EXISTS "public"."staff_breaks" (
    "id" UUID NOT NULL,
    "business_id" UUID NOT NULL,
    "staff_profile_id" UUID NOT NULL,
    "weekday" SMALLINT NOT NULL,
    "name" VARCHAR(80) NOT NULL DEFAULT 'Break',
    "start_time" VARCHAR(5) NOT NULL,
    "end_time" VARCHAR(5) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "staff_breaks_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "staff_breaks_business_id_idx"
  ON "public"."staff_breaks"("business_id" ASC);

CREATE INDEX IF NOT EXISTS "staff_breaks_staff_profile_id_weekday_idx"
  ON "public"."staff_breaks"("staff_profile_id" ASC, "weekday" ASC);

ALTER TABLE "public"."staff_breaks"
  ADD CONSTRAINT "staff_breaks_business_id_fkey"
  FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."staff_breaks"
  ADD CONSTRAINT "staff_breaks_staff_profile_id_fkey"
  FOREIGN KEY ("staff_profile_id") REFERENCES "public"."staff_profiles"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- Preserve the previously hardcoded lunch break for staff who already have working days.
INSERT INTO "public"."staff_breaks"
  ("id", "business_id", "staff_profile_id", "weekday", "name", "start_time", "end_time", "created_at", "updated_at")
SELECT
  gen_random_uuid(),
  availability."business_id",
  availability."staff_profile_id",
  availability."weekday",
  'Lunch Break',
  '12:00',
  '13:00',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "public"."staff_availability" AS availability
WHERE availability."is_available" = true
  AND NOT EXISTS (
    SELECT 1
    FROM "public"."staff_breaks" AS existing_break
    WHERE existing_break."staff_profile_id" = availability."staff_profile_id"
      AND existing_break."weekday" = availability."weekday"
  );
