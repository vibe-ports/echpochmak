CREATE TABLE IF NOT EXISTS download_clicks (
  scope TEXT NOT NULL,
  preview TEXT NOT NULL,
  day TEXT NOT NULL,
  action TEXT NOT NULL,
  clicks INTEGER NOT NULL,
  first_browsers INTEGER NOT NULL,
  unknown_clicks INTEGER NOT NULL,
  PRIMARY KEY (scope, preview, day, action)
) WITHOUT ROWID;
