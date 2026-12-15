INSERT INTO carrom_operations.game_bulletins(game)
VALUES ('tetracube') ON CONFLICT DO NOTHING;
