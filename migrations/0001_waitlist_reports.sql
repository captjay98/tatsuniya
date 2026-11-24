-- DEPLOY 3.4. Two tables, no other (DEPLOY-R7.5). No address, cookie, user agent or request body is stored (DEPLOY-R7.6).
CREATE TABLE waitlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL CHECK (length(email) <= 254),
  tier TEXT NOT NULL CHECK (tier IN ('night-edition', 'course-licence')),
  institution TEXT CHECK (institution IS NULL OR length(institution) <= 200),
  created_at TEXT NOT NULL
);

CREATE TABLE mistake_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tale TEXT NOT NULL,
  beat INTEGER NOT NULL CHECK (beat >= 1),
  source_page TEXT NOT NULL CHECK (length(source_page) <= 60),
  type TEXT NOT NULL CHECK (type IN ('spelling', 'meaning', 'audio', 'hotspot', 'content')),
  note TEXT NOT NULL CHECK (length(note) BETWEEN 1 AND 1000),
  created_at TEXT NOT NULL
);
