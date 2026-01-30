CREATE TABLE IF NOT EXISTS listing_stats_agg (
    auto_id VARCHAR(255) NOT NULL,
    bucket_type VARCHAR(10) NOT NULL CHECK (bucket_type IN ('total', 'day', 'month')),
    bucket_start DATE NOT NULL,
    listing_opens INTEGER NOT NULL DEFAULT 0,
    phone_opens INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (auto_id, bucket_type, bucket_start)
);
