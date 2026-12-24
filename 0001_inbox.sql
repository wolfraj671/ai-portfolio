CREATE TABLE IF NOT EXISTS flow_events (space TEXT NOT NULL, event TEXT NOT NULL, created INTEGER NOT NULL, topic TEXT NOT NULL, state TEXT NOT NULL, draft TEXT NOT NULL, PRIMARY KEY (space,event));
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS flow_expiry ON flow_events(created);
