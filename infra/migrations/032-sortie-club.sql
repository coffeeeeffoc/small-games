BEGIN;
INSERT INTO carrom_operations.game_bulletins(game)
VALUES ('ashfall-front'), ('vibeJam-myself-nullrange') ON CONFLICT DO NOTHING;
COMMIT;
