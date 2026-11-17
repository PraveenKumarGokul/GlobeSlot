-- Seed a starting weekly schedule for staff profiles that have no saved availability yet.
-- After this, every value shown in the schedule UI comes from the database and can be edited.
INSERT INTO "public"."staff_availability"
  ("id", "business_id", "staff_profile_id", "weekday", "is_available", "start_time", "end_time", "created_at", "updated_at")
SELECT
  gen_random_uuid(),
  staff."business_id",
  staff."id",
  defaults."weekday",
  defaults."is_available",
  defaults."start_time",
  defaults."end_time",
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "public"."staff_profiles" AS staff
CROSS JOIN (
  VALUES
    (1, true,  '09:00', '17:00'),
    (2, true,  '09:00', '17:00'),
    (3, true,  '09:00', '17:00'),
    (4, true,  '09:00', '17:00'),
    (5, true,  '09:00', '16:00'),
    (6, false, '09:00', '14:00'),
    (0, false, '09:00', '14:00')
) AS defaults("weekday", "is_available", "start_time", "end_time")
WHERE NOT EXISTS (
  SELECT 1
  FROM "public"."staff_availability" AS existing
  WHERE existing."staff_profile_id" = staff."id"
);

-- Give each seeded working day the standard lunch break so it is persisted too.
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
