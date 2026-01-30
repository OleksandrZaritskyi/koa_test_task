const db = require('../db');
const listingViewsRepository = require('../repositories/listingViewsRepository');
const phoneViewsRepository = require('../repositories/phoneViewsRepository');
const listingStatsAggRepository = require('../repositories/listingStatsAggRepository');

const getBuckets = (createdAt) => {
  const date = new Date(createdAt);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const dayBucket = `${year}-${month}-${day}`;
  const monthBucket = `${year}-${month}-01`;
  return {
    total: listingStatsAggRepository.TOTAL_BUCKET_START,
    day: dayBucket,
    month: monthBucket
  };
};

const recordListingView = async ({ autoId, userId }) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    
    const createdAt = new Date();
    await listingViewsRepository.create(client, { autoId, userId, createdAt });
    
    const buckets = getBuckets(createdAt);
    await listingStatsAggRepository.upsertListingOpen(client, autoId, 'total', buckets.total);
    await listingStatsAggRepository.upsertListingOpen(client, autoId, 'month', buckets.month);
    await listingStatsAggRepository.upsertListingOpen(client, autoId, 'day', buckets.day);
    
    await client.query('COMMIT');
    return { success: true };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const recordPhoneView = async ({ autoId, userId }) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    
    const createdAt = new Date();
    await phoneViewsRepository.create(client, { autoId, userId, createdAt });
    
    const buckets = getBuckets(createdAt);
    await listingStatsAggRepository.upsertPhoneOpen(client, autoId, 'total', buckets.total);
    await listingStatsAggRepository.upsertPhoneOpen(client, autoId, 'month', buckets.month);
    await listingStatsAggRepository.upsertPhoneOpen(client, autoId, 'day', buckets.day);
    
    await client.query('COMMIT');
    return { success: true };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = {
  recordListingView,
  recordPhoneView
};
