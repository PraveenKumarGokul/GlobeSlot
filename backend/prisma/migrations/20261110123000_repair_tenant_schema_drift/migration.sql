ALTER TABLE "public"."appointments"
ADD COLUMN IF NOT EXISTS "branch_id" UUID;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'appointments_branch_id_fkey'
      AND conrelid = 'public.appointments'::regclass
  ) THEN
    ALTER TABLE "public"."appointments"
    ADD CONSTRAINT "appointments_branch_id_fkey"
    FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

ALTER TABLE "public"."plan_checkouts"
ADD COLUMN IF NOT EXISTS "cancelled_at" TIMESTAMPTZ;