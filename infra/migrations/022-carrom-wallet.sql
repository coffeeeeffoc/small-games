BEGIN;
CREATE TABLE IF NOT EXISTS runtime.carrom_wallets (
  player_id uuid PRIMARY KEY REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  wallet jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS runtime.carrom_wallet_receipts (
  player_id uuid NOT NULL REFERENCES runtime.competition_players(id) ON DELETE CASCADE,
  receipt text NOT NULL,
  operation text NOT NULL,
  result text NOT NULL,
  PRIMARY KEY(player_id, receipt)
);
GRANT SELECT, INSERT, UPDATE ON runtime.carrom_wallets TO runtime_app;
GRANT SELECT, INSERT ON runtime.carrom_wallet_receipts TO runtime_app;
COMMIT;
