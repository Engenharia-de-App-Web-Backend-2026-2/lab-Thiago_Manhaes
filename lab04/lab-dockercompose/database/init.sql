CREATE TABLE IF NOT EXISTS access_log (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    counter_key SMALLINT NOT NULL UNIQUE DEFAULT 1 CHECK (counter_key = 1),
    server_hostname VARCHAR(255) NOT NULL,
    total_historical_hits BIGINT NOT NULL DEFAULT 0 CHECK (total_historical_hits >= 0),
    accessed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
