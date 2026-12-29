-- AyanPlay initial schema. Virtual practice points only; no payment tables exist.
-- Statements are separated by statement-breakpoint markers so they can be applied one at a time.

CREATE TABLE IF NOT EXISTS "user" (
  "id" text PRIMARY KEY,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL DEFAULT false,
  "image" text,
  "role" text NOT NULL DEFAULT 'user',
  "twoFactorEnabled" boolean DEFAULT false,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);
--> statement
CREATE TABLE IF NOT EXISTS "session" (
  "id" text PRIMARY KEY,
  "expiresAt" timestamptz NOT NULL,
  "token" text NOT NULL UNIQUE,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  "ipAddress" text,
  "userAgent" text,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE
);
--> statement
CREATE TABLE IF NOT EXISTS "account" (
  "id" text PRIMARY KEY,
  "accountId" text NOT NULL,
  "providerId" text NOT NULL,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  "scope" text,
  "password" text,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);
--> statement
CREATE TABLE IF NOT EXISTS "verification" (
  "id" text PRIMARY KEY,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expiresAt" timestamptz NOT NULL,
  "createdAt" timestamptz DEFAULT now(),
  "updatedAt" timestamptz DEFAULT now()
);
--> statement
CREATE TABLE IF NOT EXISTS "twoFactor" (
  "id" text PRIMARY KEY,
  "secret" text NOT NULL,
  "backupCodes" text NOT NULL,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "verified" boolean DEFAULT true,
  "failedVerificationCount" integer DEFAULT 0,
  "lockedUntil" timestamptz
);
--> statement
CREATE INDEX IF NOT EXISTS "twoFactor_userId_idx" ON "twoFactor" ("userId");
--> statement
CREATE TABLE IF NOT EXISTS "rateLimit" (
  "id" text PRIMARY KEY,
  "key" text NOT NULL UNIQUE,
  "count" integer NOT NULL,
  "lastRequest" bigint NOT NULL
);
--> statement
CREATE TABLE IF NOT EXISTS "games" (
  "id" text PRIMARY KEY,
  "enabled" boolean NOT NULL DEFAULT true,
  "minStake" integer NOT NULL CHECK ("minStake" > 0),
  "maxStake" integer NOT NULL,
  "sortOrder" integer NOT NULL DEFAULT 0,
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  CHECK ("maxStake" >= "minStake")
);
--> statement
CREATE TABLE IF NOT EXISTS "app_settings" (
  "key" text PRIMARY KEY,
  "value" jsonb NOT NULL,
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);
--> statement
CREATE TABLE IF NOT EXISTS "profiles" (
  "userId" text PRIMARY KEY,
  "locale" text NOT NULL DEFAULT 'en' CHECK ("locale" IN ('en', 'bn')),
  "realityCheckMinutes" integer NOT NULL DEFAULT 30 CHECK ("realityCheckMinutes" IN (0, 15, 30, 60)),
  "playPausedUntil" timestamptz,
  "supportStatus" text NOT NULL DEFAULT 'ok' CHECK ("supportStatus" IN ('ok', 'needs_help', 'investigating', 'resolved')),
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);
--> statement
CREATE TABLE IF NOT EXISTS "wallets" (
  "userId" text PRIMARY KEY,
  "available" bigint NOT NULL DEFAULT 0 CHECK ("available" >= 0),
  "reserved" bigint NOT NULL DEFAULT 0 CHECK ("reserved" >= 0),
  "lastRefillAt" timestamptz,
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);
--> statement
CREATE TABLE IF NOT EXISTS "seed_pairs" (
  "id" text PRIMARY KEY,
  "userId" text NOT NULL,
  "serverSeed" text NOT NULL,
  "serverSeedHash" text NOT NULL,
  "clientSeed" text NOT NULL,
  "nonce" integer NOT NULL DEFAULT 0,
  "active" boolean NOT NULL DEFAULT true,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "revealedAt" timestamptz
);
--> statement
CREATE UNIQUE INDEX IF NOT EXISTS "seed_pairs_one_active" ON "seed_pairs" ("userId") WHERE "active";
--> statement
CREATE TABLE IF NOT EXISTS "game_rounds" (
  "id" text PRIMARY KEY,
  "userId" text NOT NULL,
  "gameId" text NOT NULL,
  "status" text NOT NULL CHECK ("status" IN ('created', 'bet_reserved', 'in_progress', 'settled', 'cancelled', 'bet_released')),
  "stake" bigint NOT NULL CHECK ("stake" > 0),
  "payout" bigint NOT NULL DEFAULT 0 CHECK ("payout" >= 0),
  "idempotencyKey" text NOT NULL,
  "params" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "secretState" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "publicState" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "seedPairId" text NOT NULL,
  "nonce" integer NOT NULL,
  "startedAt" timestamptz NOT NULL DEFAULT now(),
  "settledAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  UNIQUE ("userId", "idempotencyKey")
);
--> statement
CREATE INDEX IF NOT EXISTS "game_rounds_user_created_idx" ON "game_rounds" ("userId", "createdAt" DESC);
--> statement
CREATE UNIQUE INDEX IF NOT EXISTS "game_rounds_one_active_per_game" ON "game_rounds" ("userId", "gameId") WHERE "status" IN ('bet_reserved', 'in_progress');
--> statement
CREATE TABLE IF NOT EXISTS "round_actions" (
  "id" text PRIMARY KEY,
  "roundId" text NOT NULL,
  "userId" text NOT NULL,
  "idempotencyKey" text NOT NULL,
  "action" text NOT NULL,
  "response" jsonb NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  UNIQUE ("userId", "idempotencyKey")
);
--> statement
CREATE TABLE IF NOT EXISTS "ledger_entries" (
  "id" text PRIMARY KEY,
  "userId" text NOT NULL,
  "roundId" text,
  "idempotencyKey" text NOT NULL UNIQUE,
  "reason" text NOT NULL CHECK ("reason" IN ('DEMO_GRANT', 'PRACTICE_REFILL', 'BET_RESERVE', 'BET_LOSS', 'WIN_CREDIT', 'BET_RELEASE', 'ADMIN_DEMO_RESET')),
  "pointsDelta" bigint NOT NULL,
  "reservedDelta" bigint NOT NULL DEFAULT 0,
  "availableAfter" bigint NOT NULL,
  "reservedAfter" bigint NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now()
);
--> statement
CREATE INDEX IF NOT EXISTS "ledger_user_created_idx" ON "ledger_entries" ("userId", "createdAt" DESC);
--> statement
CREATE OR REPLACE FUNCTION ledger_append_only() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'ledger_entries is append-only';
END;
$$ LANGUAGE plpgsql;
--> statement
DROP TRIGGER IF EXISTS ledger_no_update ON "ledger_entries";
--> statement
CREATE TRIGGER ledger_no_update BEFORE UPDATE OR DELETE ON "ledger_entries" FOR EACH ROW EXECUTE FUNCTION ledger_append_only();
--> statement
CREATE TABLE IF NOT EXISTS "audit_logs" (
  "id" text PRIMARY KEY,
  "actorId" text,
  "action" text NOT NULL,
  "target" text,
  "details" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "createdAt" timestamptz NOT NULL DEFAULT now()
);
--> statement
CREATE INDEX IF NOT EXISTS "audit_logs_created_idx" ON "audit_logs" ("createdAt" DESC);
--> statement
INSERT INTO "games" ("id", "minStake", "maxStake", "sortOrder") VALUES
  ('crash', 10, 5000, 1),
  ('slots', 10, 5000, 2),
  ('roulette', 10, 5000, 3),
  ('blackjack', 10, 5000, 4),
  ('mines', 10, 5000, 5),
  ('dice', 10, 5000, 6),
  ('wheel', 10, 5000, 7),
  ('baccarat', 10, 5000, 8),
  ('keno', 10, 5000, 9),
  ('plinko', 10, 5000, 10)
ON CONFLICT ("id") DO NOTHING;
--> statement
INSERT INTO "app_settings" ("key", "value") VALUES
  ('practice', '{"signupGrant": 10000, "refillAmount": 5000, "refillCooldownMinutes": 60, "refillMaxBalance": 1000}'::jsonb)
ON CONFLICT ("key") DO NOTHING;
