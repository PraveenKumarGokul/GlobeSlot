-- Migration: 20261119100000_create_profile_images
-- Creates profile_images table with foreign key to staff_profiles (with cascade delete)
-- and unique constraint on profile_id and object_key.

CREATE TABLE IF NOT EXISTS "profile_images" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "profile_id" UUID NOT NULL,
    "object_key" TEXT NOT NULL,
    "mime_type" VARCHAR(100) NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "sha256" VARCHAR(64) NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "profile_images_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "profile_images_profile_id_fkey"
      FOREIGN KEY ("profile_id") REFERENCES "public"."staff_profiles"("id")
      ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "profile_images_profile_id_key"
  ON "profile_images"("profile_id");

CREATE UNIQUE INDEX IF NOT EXISTS "profile_images_object_key_key"
  ON "profile_images"("object_key");

CREATE INDEX IF NOT EXISTS "idx_profile_images_sha256"
  ON "profile_images"("sha256");
