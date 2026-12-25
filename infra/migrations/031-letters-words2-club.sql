BEGIN;
INSERT INTO carrom_operations.game_bulletins(game)
VALUES ('letters-words2') ON CONFLICT DO NOTHING;
COMMIT;
