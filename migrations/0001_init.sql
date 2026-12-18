CREATE TABLE IF NOT EXISTS opportunities (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 title TEXT NOT NULL,
 category TEXT NOT NULL,
 priority TEXT NOT NULL DEFAULT 'Medium',
 organisation TEXT,
 source_name TEXT NOT NULL,
 url TEXT,
 description TEXT,
 deadline TEXT,
 published_at TEXT,
 discovered_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 fingerprint TEXT NOT NULL UNIQUE,
 notified_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_opportunities_category ON opportunities(category);
CREATE INDEX IF NOT EXISTS idx_opportunities_discovered ON opportunities(discovered_at DESC);
CREATE TABLE IF NOT EXISTS sources (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 name TEXT NOT NULL,
 category TEXT NOT NULL,
 feed_url TEXT NOT NULL UNIQUE,
 enabled INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS preferences (
 id INTEGER PRIMARY KEY CHECK(id=1),
 email TEXT,
 timezone TEXT DEFAULT 'Asia/Karachi',
 instant INTEGER DEFAULT 1,
 digest INTEGER DEFAULT 1,
 deadlines INTEGER DEFAULT 1,
 stage TEXT,
 location TEXT,
 priority TEXT,
 categories TEXT,
 updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO preferences(id,email,timezone,instant,digest,deadlines,stage,location,priority,categories)
VALUES(1,NULL,'Asia/Karachi',1,1,1,'Medical student / early USMLE pathway','Pakistan (open to international opportunities)','All opportunities / balanced','["USMLE","Research","Networking","USCE","Conferences","Scholarships","Leadership","Medical education"]');
