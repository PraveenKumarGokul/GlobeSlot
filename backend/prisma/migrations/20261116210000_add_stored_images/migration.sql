CREATE TABLE IF NOT EXISTS "stored_images" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "original_filename" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(100) NOT NULL,
    "base64_data" TEXT NOT NULL,
    "file_size" INTEGER NOT NULL,
    "image_category" VARCHAR(50) NOT NULL DEFAULT 'general',
    "associated_entity_type" VARCHAR(50),
    "associated_entity_id" VARCHAR(255),
    "uploaded_user_id" UUID NOT NULL,
    "tenant_id" UUID,
    "checksum" VARCHAR(64),
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_stored_images_entity" ON "stored_images"("associated_entity_type", "associated_entity_id");
CREATE INDEX IF NOT EXISTS "idx_stored_images_tenant" ON "stored_images"("tenant_id");
CREATE INDEX IF NOT EXISTS "idx_stored_images_user" ON "stored_images"("uploaded_user_id");
CREATE INDEX IF NOT EXISTS "idx_stored_images_category" ON "stored_images"("image_category");
CREATE INDEX IF NOT EXISTS "idx_stored_images_checksum" ON "stored_images"("checksum");
