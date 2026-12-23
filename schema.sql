CREATE TABLE IF NOT EXISTS rooms (room TEXT PRIMARY KEY, host TEXT NOT NULL, round INTEGER NOT NULL, phase TEXT NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS members (room TEXT NOT NULL, participant TEXT NOT NULL, round INTEGER, choice INTEGER, PRIMARY KEY (room, participant));
CREATE INDEX IF NOT EXISTS idx_members_room ON members(room);
