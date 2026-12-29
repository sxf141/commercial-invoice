CREATE TABLE IF NOT EXISTS shipsite_events (id TEXT PRIMARY KEY, name TEXT NOT NULL, path TEXT, props TEXT, occurred_at TEXT, sid TEXT);
CREATE INDEX IF NOT EXISTS event_time ON shipsite_events(occurred_at);
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (id TEXT PRIMARY KEY, path TEXT, payload TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS shipsite_auth_attempts (state_hash TEXT PRIMARY KEY,proof_hash TEXT NOT NULL,return_to TEXT NOT NULL,expires_at_ms INTEGER NOT NULL,used_at_ms INTEGER);
CREATE TABLE IF NOT EXISTS shipsite_bridge_identities (sub TEXT PRIMARY KEY,email TEXT NOT NULL,user_sub TEXT NOT NULL,name TEXT,picture TEXT,created_at_ms INTEGER NOT NULL,updated_at_ms INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS shipsite_sessions(id TEXT PRIMARY KEY,token_hash TEXT NOT NULL,user_sub TEXT NOT NULL,user_email TEXT,expires_at TEXT NOT NULL);
