ALTER TABLE "users" ADD COLUMN "phone" VARCHAR(30);

UPDATE "users" AS account
SET "phone" = customer."phone"
FROM "customers" AS customer
WHERE account."id" = customer."user_id"
  AND account."phone" IS NULL
  AND customer."phone" IS NOT NULL;
