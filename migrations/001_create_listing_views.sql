CREATE TABLE IF NOT EXISTS listing_views (
    id SERIAL PRIMARY KEY,
    auto_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_listing_views_auto_id_created_at ON listing_views(auto_id, created_at);
