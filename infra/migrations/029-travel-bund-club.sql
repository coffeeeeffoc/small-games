BEGIN;
INSERT INTO carrom_operations.game_bulletins(game)
VALUES ('travel-bund') ON CONFLICT DO NOTHING;
COMMIT;
