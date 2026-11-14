CREATE TABLE IF NOT EXISTS "public"."staff_profile_details" (
    "id" UUID NOT NULL,
    "staff_profile_id" UUID NOT NULL,
    "phone" VARCHAR(30),
    "date_of_birth" DATE,
    "gender" VARCHAR(40),
    "nationality" VARCHAR(80),
    "blood_group" VARCHAR(20),
    "languages" TEXT,
    "bio" TEXT,
    "avatar_url" TEXT,
    "address" VARCHAR(255),
    "city" VARCHAR(100),
    "state" VARCHAR(100),
    "postal_code" VARCHAR(20),
    "department" VARCHAR(120),
    "reporting_manager" VARCHAR(160),
    "primary_station" VARCHAR(120),
    "license_number" VARCHAR(80),
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "staff_profile_details_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "staff_profile_details_staff_profile_id_fkey"
      FOREIGN KEY ("staff_profile_id") REFERENCES "public"."staff_profiles"("id")
      ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "staff_profile_details_staff_profile_id_key"
  ON "public"."staff_profile_details"("staff_profile_id");
