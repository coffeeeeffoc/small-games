BEGIN;
CREATE TABLE IF NOT EXISTS runtime.carrom_lesson_attempts (
  player_id uuid NOT NULL REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  attempt_id uuid NOT NULL,
  level_id text NOT NULL,
  started_at bigint NOT NULL,
  kill_epoch bigint NOT NULL,
  proof_hash text,
  PRIMARY KEY (player_id, attempt_id)
);
CREATE INDEX IF NOT EXISTS carrom_lesson_attempt_age ON runtime.carrom_lesson_attempts (player_id, started_at);
CREATE TABLE IF NOT EXISTS runtime.carrom_lesson_bests (
  player_id uuid NOT NULL REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  level_id text NOT NULL,
  level_number integer NOT NULL CHECK (level_number > 0),
  best_score integer NOT NULL CHECK (best_score > 0),
  best_ms integer NOT NULL CHECK (best_ms > 0),
  PRIMARY KEY (player_id, level_id)
);
CREATE INDEX IF NOT EXISTS carrom_level_score ON runtime.carrom_lesson_bests(level_id, best_score DESC, player_id);
CREATE INDEX IF NOT EXISTS carrom_level_time ON runtime.carrom_lesson_bests(level_id, best_ms, player_id);
CREATE TABLE IF NOT EXISTS runtime.carrom_duel_totals (
  player_id uuid PRIMARY KEY REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  points bigint NOT NULL CHECK (points >= 0),
  wins bigint NOT NULL CHECK (wins >= 0),
  played bigint NOT NULL CHECK (played >= wins AND played > 0)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON runtime.carrom_lesson_attempts TO runtime_app;
GRANT SELECT, INSERT, UPDATE ON runtime.carrom_lesson_bests,runtime.carrom_duel_totals TO runtime_app;
COMMIT;
