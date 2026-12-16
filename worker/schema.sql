-- how many finished each day in each 0.5px band of total, and the day's sum
CREATE TABLE IF NOT EXISTS bands (
  day INTEGER NOT NULL,
  band INTEGER NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (day, band)
);
CREATE TABLE IF NOT EXISTS days (
  day INTEGER PRIMARY KEY,
  players INTEGER NOT NULL,
  sum REAL NOT NULL
);
