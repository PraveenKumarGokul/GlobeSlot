CREATE TABLE IF NOT EXISTS "public"."admin_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "session_key" VARCHAR(64) NOT NULL,
    "device" VARCHAR(180) NOT NULL,
    "ip_address" VARCHAR(64),
    "user_agent" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_active_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revoked_at" TIMESTAMPTZ,

    CONSTRAINT "admin_sessions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "admin_sessions_user_id_fkey"
      FOREIGN KEY ("user_id") REFERENCES "public"."users"("id")
      ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "admin_sessions_user_id_session_key_key"
  ON "public"."admin_sessions"("user_id", "session_key");

CREATE INDEX IF NOT EXISTS "admin_sessions_user_id_last_active_at_idx"
  ON "public"."admin_sessions"("user_id", "last_active_at");
