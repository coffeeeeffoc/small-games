BEGIN;
-- Retain existing club data and scope each unique operation to its game.
-- These tables were introduced by 019..022. Keep the historical names for existing exports.
DO $scope$
DECLARE rel text;
BEGIN
  FOREACH rel IN ARRAY ARRAY['carrom_club_messages','carrom_room_emotes','carrom_presence',
      'carrom_club_friends','carrom_wallets','carrom_wallet_receipts'] LOOP
    EXECUTE format('ALTER TABLE runtime.%I ADD COLUMN IF NOT EXISTS game text NOT NULL DEFAULT %L',
                   rel, 'carrom-club');
  END LOOP;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'runtime.carrom_presence'::regclass
                 AND conname = 'club_presence_by_game') THEN
    ALTER TABLE runtime.carrom_presence DROP CONSTRAINT carrom_presence_pkey,
      ADD CONSTRAINT club_presence_by_game PRIMARY KEY (game,player_id);
    ALTER TABLE runtime.carrom_club_messages DROP CONSTRAINT carrom_club_messages_player_id_request_id_key,
      ADD CONSTRAINT club_message_request UNIQUE (game,player_id,request_id);
    ALTER TABLE runtime.carrom_room_emotes DROP CONSTRAINT carrom_room_emotes_player_id_request_id_key,
      ADD CONSTRAINT club_emote_request UNIQUE (game,player_id,request_id);
    ALTER TABLE runtime.carrom_club_friends DROP CONSTRAINT carrom_club_friends_pkey,
      ADD CONSTRAINT club_pair_by_game PRIMARY KEY (game,player_a,player_b);
    ALTER TABLE runtime.carrom_wallets DROP CONSTRAINT carrom_wallets_pkey,
      ADD CONSTRAINT club_wallet_by_game PRIMARY KEY (game,player_id);
    ALTER TABLE runtime.carrom_wallet_receipts DROP CONSTRAINT carrom_wallet_receipts_pkey,
      ADD CONSTRAINT club_receipt_by_game PRIMARY KEY (game,player_id,receipt);
  END IF;
END $scope$;
CREATE INDEX IF NOT EXISTS club_game_feed ON runtime.carrom_club_messages(game,seq DESC) WHERE recipient_id IS NULL;
CREATE INDEX IF NOT EXISTS club_game_presence ON runtime.carrom_presence(game,seen_at DESC);
CREATE INDEX IF NOT EXISTS club_game_peer ON runtime.carrom_club_friends(game,player_b);

-- Keep the original singleton and its read-only projection usable by 020 on re-runs.
CREATE TABLE IF NOT EXISTS carrom_operations.game_bulletins (
  game text PRIMARY KEY,
  revision integer NOT NULL DEFAULT 0,
  draft jsonb NOT NULL DEFAULT '[]' CHECK(jsonb_typeof(draft)='array'),
  published jsonb NOT NULL DEFAULT '[]' CHECK(jsonb_typeof(published)='array')
);
INSERT INTO carrom_operations.game_bulletins(game)
  VALUES ('cops-robbers'),('cops-robbers-realtime'),('xiangqi-five') ON CONFLICT DO NOTHING;
CREATE OR REPLACE VIEW carrom_operations.game_published AS
  SELECT game,published AS announcements FROM carrom_operations.game_bulletins
  UNION ALL SELECT 'carrom-club', announcements FROM carrom_operations.published;
GRANT SELECT ON carrom_operations.game_published TO runtime_app;
DO $$ BEGIN
  IF EXISTS (SELECT FROM pg_roles WHERE rolname='management_app') THEN
    GRANT SELECT, UPDATE ON carrom_operations.game_bulletins TO management_app;
  END IF;
END $$;

-- Rows can only be created by verified runs, never by a score submission.
CREATE TABLE IF NOT EXISTS runtime.club_clears (
  game text NOT NULL,
  player_id uuid NOT NULL REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  mode text NOT NULL,
  level int NOT NULL CHECK (level BETWEEN 1 AND 10000),
  score int NOT NULL CHECK (score >= 0),
  elapsed_ms int NOT NULL CHECK (elapsed_ms >= 0),
  completed_at bigint NOT NULL,
  PRIMARY KEY (game,player_id,mode,level)
);
CREATE INDEX IF NOT EXISTS club_level_score ON runtime.club_clears(game,mode,level,score DESC);
GRANT SELECT, INSERT, UPDATE ON runtime.club_clears TO runtime_app;
COMMIT;
