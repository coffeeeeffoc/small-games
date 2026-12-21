BEGIN;
INSERT INTO carrom_operations.game_bulletins(game)
VALUES ('chase-thief') ON CONFLICT DO NOTHING;
COMMIT;
