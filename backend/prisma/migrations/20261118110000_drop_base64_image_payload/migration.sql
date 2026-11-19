DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "stored_images"
    WHERE "base64_data" IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'Legacy Base64 images remain. Run npm run images:migrate-storage, then rerun prisma migrate deploy.';
  END IF;
END $$;

ALTER TABLE "stored_images" DROP COLUMN "base64_data";
