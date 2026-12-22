-- One running total for all automated visits (bots, crawlers, data center traffic).
-- Deliberately general: no names, networks or places, and never more than this one row.
CREATE TABLE IF NOT EXISTS bots (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  visits INTEGER NOT NULL DEFAULT 0
);
