-- Lets a client retry "place order" safely: the same Idempotency-Key returns the
-- original order instead of creating a duplicate.
CREATE TABLE IF NOT EXISTS idempotency_keys (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  idem_key VARCHAR(80) NOT NULL,
  result_json LONGTEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_idempotency_user_key (user_id, idem_key),
  KEY idx_idempotency_created (created_at)
);
