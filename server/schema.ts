/**
 * The console's tables, as a module rather than a file on disk: a bundled
 * serverless function cannot assume `schema.sql` sits next to it, and this way
 * the SQL always travels with the code that applies it. Additive only.
 */
export const schemaSql = `
CREATE TABLE IF NOT EXISTS operator (
  id            SERIAL PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Only the SHA-256 of the cookie token is stored, so a leaked table cannot be
-- replayed as a live session.
CREATE TABLE IF NOT EXISTS session (
  token_hash    CHAR(64) PRIMARY KEY,
  operator_id   INTEGER NOT NULL REFERENCES operator(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at    TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS session_operator_idx ON session (operator_id);

-- One JSON document per console namespace. The rev column gives the console
-- optimistic concurrency: a PUT carrying a stale rev is refused instead of
-- silently overwriting another edit.
CREATE TABLE IF NOT EXISTS content_document (
  key        TEXT PRIMARY KEY,
  body       JSONB NOT NULL,
  rev        BIGINT NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`
