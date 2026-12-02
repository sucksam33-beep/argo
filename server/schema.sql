CREATE TABLE IF NOT EXISTS ranks (season TEXT NOT NULL, uid TEXT NOT NULL, name TEXT, score INTEGER NOT NULL DEFAULT 0, updated INTEGER, PRIMARY KEY (season, uid));
CREATE INDEX IF NOT EXISTS ranks_score ON ranks (season, score DESC);
CREATE TABLE IF NOT EXISTS gifts (id INTEGER PRIMARY KEY AUTOINCREMENT, season TEXT, from_uid TEXT, from_name TEXT, to_uid TEXT NOT NULL, kind TEXT, created INTEGER, claimed INTEGER DEFAULT 0);
CREATE INDEX IF NOT EXISTS gifts_to ON gifts (to_uid, claimed);
CREATE TABLE IF NOT EXISTS raid (season TEXT NOT NULL, day TEXT NOT NULL, team TEXT NOT NULL, uid TEXT NOT NULL, name TEXT, dmg INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (season, day, team, uid));
CREATE TABLE IF NOT EXISTS purchases (token TEXT PRIMARY KEY, uid TEXT, product TEXT, state TEXT, created INTEGER);
