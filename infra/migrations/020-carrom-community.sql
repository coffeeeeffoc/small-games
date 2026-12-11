BEGIN;
CREATE SEQUENCE IF NOT EXISTS runtime.carrom_player_number START WITH 10001;
ALTER TABLE runtime.competition_players ADD COLUMN IF NOT EXISTS carrom_public_id bigint
  NOT NULL DEFAULT nextval('runtime.carrom_player_number');
CREATE UNIQUE INDEX IF NOT EXISTS carrom_public_id_unique ON runtime.competition_players(carrom_public_id);
GRANT USAGE ON SEQUENCE runtime.carrom_player_number TO runtime_app;
CREATE TABLE IF NOT EXISTS runtime.carrom_presence (
  player_id uuid PRIMARY KEY REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  seen_at bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS carrom_presence_recent ON runtime.carrom_presence(seen_at DESC);
GRANT SELECT, INSERT, UPDATE ON runtime.carrom_presence TO runtime_app;
ALTER TABLE runtime.carrom_club_messages ADD COLUMN IF NOT EXISTS room_code text;
ALTER TABLE runtime.carrom_club_messages ADD COLUMN IF NOT EXISTS sticker text CHECK(sticker IN ('hello','taunt','praise'));
CREATE TABLE IF NOT EXISTS runtime.carrom_room_emotes (
  seq bigserial PRIMARY KEY,
  code text NOT NULL REFERENCES runtime.competition_rooms(code) ON DELETE CASCADE,
  round integer NOT NULL,
  player_id uuid NOT NULL REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  request_id uuid NOT NULL,
  emote text NOT NULL CHECK(emote IN ('hello','taunt','praise')),
  created_at bigint NOT NULL,
  UNIQUE(player_id,request_id)
);
CREATE INDEX IF NOT EXISTS carrom_emotes_recent ON runtime.carrom_room_emotes(code,round,seq DESC);
CREATE INDEX IF NOT EXISTS carrom_emotes_sender ON runtime.carrom_room_emotes(player_id,created_at DESC);
GRANT SELECT, INSERT ON runtime.carrom_room_emotes TO runtime_app;
GRANT USAGE ON SEQUENCE runtime.carrom_room_emotes_seq_seq TO runtime_app;

-- Management maintains the draft. Runtime reads only the published projection.
CREATE SCHEMA IF NOT EXISTS carrom_operations;
REVOKE ALL ON SCHEMA carrom_operations FROM PUBLIC;
CREATE TABLE IF NOT EXISTS carrom_operations.bulletins (
  singleton boolean PRIMARY KEY CHECK(singleton),
  revision integer NOT NULL DEFAULT 0,
  draft jsonb NOT NULL DEFAULT '[]' CHECK(jsonb_typeof(draft)='array'),
  published jsonb NOT NULL DEFAULT '[]' CHECK(jsonb_typeof(published)='array')
);
INSERT INTO carrom_operations.bulletins(singleton) VALUES(true) ON CONFLICT DO NOTHING;
CREATE OR REPLACE VIEW carrom_operations.published AS
  SELECT published AS announcements FROM carrom_operations.bulletins;
GRANT USAGE ON SCHEMA carrom_operations TO runtime_app;
GRANT SELECT ON carrom_operations.published TO runtime_app;
DO $$ BEGIN
  IF EXISTS (SELECT FROM pg_roles WHERE rolname='management_app') THEN
    GRANT USAGE ON SCHEMA carrom_operations TO management_app;
    GRANT SELECT, UPDATE ON carrom_operations.bulletins TO management_app;
  END IF;
END $$;
COMMIT;
