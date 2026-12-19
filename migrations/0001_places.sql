-- One row per rough place (city coordinates rounded to 0.1°, about 10 km).
-- No IP addresses, user agents or per-visit rows are stored, only counts.
CREATE TABLE IF NOT EXISTS places (
  lat REAL NOT NULL,
  lon REAL NOT NULL,
  city TEXT,
  country TEXT,
  visits INTEGER NOT NULL DEFAULT 0,
  first_seen TEXT NOT NULL,
  last_seen TEXT NOT NULL,
  PRIMARY KEY (lat, lon)
);
