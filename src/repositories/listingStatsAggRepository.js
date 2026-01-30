const db = require('../db');

const TOTAL_BUCKET_START = '1970-01-01';

const findByAutoIdAndBucket = async (autoId, bucketType, bucketStart, client = null) => {
  const query = `
    SELECT auto_id, bucket_type, bucket_start, listing_opens, phone_opens, updated_at
    FROM listing_stats_agg
    WHERE auto_id = $1 AND bucket_type = $2 AND bucket_start = $3
  `;
  const executor = client || db;
  const result = await executor.query(query, [autoId, bucketType, bucketStart]);
  return result.rows[0] || null;
};

const upsertListingOpen = async (client, autoId, bucketType, bucketStart) => {
  const query = `
    INSERT INTO listing_stats_agg (auto_id, bucket_type, bucket_start, listing_opens, phone_opens, updated_at)
    VALUES ($1, $2, $3, 1, 0, NOW())
    ON CONFLICT (auto_id, bucket_type, bucket_start)
    DO UPDATE SET listing_opens = listing_stats_agg.listing_opens + 1, updated_at = NOW()
    RETURNING *
  `;
  const result = await client.query(query, [autoId, bucketType, bucketStart]);
  return result.rows[0];
};

const upsertPhoneOpen = async (client, autoId, bucketType, bucketStart) => {
  const query = `
    INSERT INTO listing_stats_agg (auto_id, bucket_type, bucket_start, listing_opens, phone_opens, updated_at)
    VALUES ($1, $2, $3, 0, 1, NOW())
    ON CONFLICT (auto_id, bucket_type, bucket_start)
    DO UPDATE SET phone_opens = listing_stats_agg.phone_opens + 1, updated_at = NOW()
    RETURNING *
  `;
  const result = await client.query(query, [autoId, bucketType, bucketStart]);
  return result.rows[0];
};

module.exports = {
  TOTAL_BUCKET_START,
  findByAutoIdAndBucket,
  upsertListingOpen,
  upsertPhoneOpen
};
