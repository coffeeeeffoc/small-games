BEGIN;
INSERT INTO carrom_operations.game_bulletins(game)
VALUES ('courtyard-chess') ON CONFLICT DO NOTHING;
COMMIT;
