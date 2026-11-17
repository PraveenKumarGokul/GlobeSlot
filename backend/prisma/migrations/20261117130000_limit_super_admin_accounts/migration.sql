CREATE UNIQUE INDEX IF NOT EXISTS "users_single_super_admin_key"
  ON "public"."users" ("role")
  WHERE "role" = 'SUPER_ADMIN'::"public"."UserRole";
