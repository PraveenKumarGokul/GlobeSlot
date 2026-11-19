ALTER TABLE "stored_images"
  ADD COLUMN IF NOT EXISTS "storage_key" TEXT;

ALTER TABLE "stored_images"
  ALTER COLUMN "base64_data" DROP NOT NULL;
