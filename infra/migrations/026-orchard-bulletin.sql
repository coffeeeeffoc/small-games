BEGIN;
INSERT INTO carrom_operations.game_bulletins(game)
VALUES ('my-orchard') ON CONFLICT DO NOTHING;

-- Orchard grants belong to orchard identity, not the shared club wallet.
CREATE TABLE IF NOT EXISTS runtime.orchard_bulletin_receipts (
  player_id uuid NOT NULL REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  bulletin_id text NOT NULL,
  coins bigint NOT NULL CHECK (coins > 0),
  claimed_at bigint NOT NULL,
  PRIMARY KEY (player_id, bulletin_id)
);
GRANT SELECT, INSERT ON runtime.orchard_bulletin_receipts TO runtime_app;
COMMIT;
