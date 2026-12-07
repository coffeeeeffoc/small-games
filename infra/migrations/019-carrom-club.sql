BEGIN;
CREATE TABLE IF NOT EXISTS runtime.carrom_club_messages (
  seq bigserial PRIMARY KEY,
  player_id uuid NOT NULL REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  request_id uuid NOT NULL,
  recipient_id uuid REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 120),
  created_at bigint NOT NULL,
  UNIQUE (player_id, request_id)
);
CREATE INDEX IF NOT EXISTS carrom_club_author_time ON runtime.carrom_club_messages(player_id, created_at DESC);
CREATE INDEX IF NOT EXISTS carrom_club_public ON runtime.carrom_club_messages(seq DESC) WHERE recipient_id IS NULL;
CREATE INDEX IF NOT EXISTS carrom_club_recipient ON runtime.carrom_club_messages(recipient_id,seq DESC) WHERE recipient_id IS NOT NULL;
CREATE TABLE IF NOT EXISTS runtime.carrom_club_friends (
  player_a uuid NOT NULL REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  player_b uuid NOT NULL REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  requested_by uuid NOT NULL,
  accepted boolean NOT NULL DEFAULT false,
  created_at bigint NOT NULL,
  PRIMARY KEY (player_a,player_b),
  CHECK (player_a < player_b AND requested_by IN (player_a,player_b))
);
CREATE INDEX IF NOT EXISTS carrom_club_friend_b ON runtime.carrom_club_friends(player_b);
GRANT SELECT, INSERT ON runtime.carrom_club_messages TO runtime_app;
GRANT USAGE ON SEQUENCE runtime.carrom_club_messages_seq_seq TO runtime_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON runtime.carrom_club_friends TO runtime_app;
COMMIT;
