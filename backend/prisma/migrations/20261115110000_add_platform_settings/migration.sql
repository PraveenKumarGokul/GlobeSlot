CREATE TABLE IF NOT EXISTS "public"."platform_settings" (
    "key" VARCHAR(50) NOT NULL DEFAULT 'global',
    "settings" JSONB NOT NULL DEFAULT '{}'::jsonb,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "platform_settings_pkey" PRIMARY KEY ("key")
);

-- Preserve settings previously stored inside the Super Admin role permissions.
INSERT INTO "public"."platform_settings" ("key", "settings")
SELECT
    'global',
    COALESCE("permissions" #> '{mod_settings,platformSettings}', '{}'::jsonb)
FROM "public"."roles"
WHERE "code" = 'SUPER_ADMIN'
ON CONFLICT ("key") DO NOTHING;
