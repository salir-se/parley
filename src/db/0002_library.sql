CREATE TABLE replay_library (
 owner TEXT NOT NULL, gameid TEXT NOT NULL, played INTEGER NOT NULL,
 revision INTEGER NOT NULL, complete INTEGER NOT NULL, verified INTEGER NOT NULL,
 summary TEXT NOT NULL, recording TEXT NOT NULL,
 PRIMARY KEY (owner,gameid)
);
--> statement-breakpoint
CREATE INDEX replay_library_date ON replay_library(owner,played DESC,gameid DESC);
--> statement-breakpoint
CREATE TABLE replay_codes (pin TEXT PRIMARY KEY, owner TEXT UNIQUE NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE replay_devices (device TEXT PRIMARY KEY, owner TEXT NOT NULL, created INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX replay_devices_owner ON replay_devices(owner);
--> statement-breakpoint
CREATE TABLE replay_seats (room TEXT NOT NULL, seat INTEGER NOT NULL, owner TEXT NOT NULL, gameid TEXT NOT NULL, played INTEGER NOT NULL, PRIMARY KEY(room,seat));
--> statement-breakpoint
ALTER TABLE results ADD COLUMN public_replay TEXT;
