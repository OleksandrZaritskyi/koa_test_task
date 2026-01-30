require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

const TOTAL_BUCKET_START = '1970-01-01';

const randomDate2025 = () => {
  const start = new Date('2025-01-01');
  const end = new Date('2025-12-31');
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const randomAutoId = () => `AUTO-${Math.floor(Math.random() * 10000)}`;
const randomUserId = () => `USER-${Math.floor(Math.random() * 5000)}`;

// Insert event and update aggregated stats in one transaction
const recordListingView = async (client, autoId, userId, createdAt) => {
  await client.query('BEGIN');
  
  try {
    // Insert raw event
    await client.query(
      'INSERT INTO listing_views (auto_id, user_id, created_at) VALUES ($1, $2, $3)',
      [autoId, userId, createdAt]
    );
    
    const date = new Date(createdAt);
    const dayBucket = date.toISOString().split('T')[0];
    const monthBucket = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
    
    // Update total bucket
    await client.query(`
      INSERT INTO listing_stats_agg (auto_id, bucket_type, bucket_start, listing_opens, phone_opens)
      VALUES ($1, 'total', $2, 1, 0)
      ON CONFLICT (auto_id, bucket_type, bucket_start)
      DO UPDATE SET 
        listing_opens = listing_stats_agg.listing_opens + 1,
        updated_at = NOW()
    `, [autoId, TOTAL_BUCKET_START]);
    
    // Update day bucket
    await client.query(`
      INSERT INTO listing_stats_agg (auto_id, bucket_type, bucket_start, listing_opens, phone_opens)
      VALUES ($1, 'day', $2, 1, 0)
      ON CONFLICT (auto_id, bucket_type, bucket_start)
      DO UPDATE SET 
        listing_opens = listing_stats_agg.listing_opens + 1,
        updated_at = NOW()
    `, [autoId, dayBucket]);
    
    // Update month bucket
    await client.query(`
      INSERT INTO listing_stats_agg (auto_id, bucket_type, bucket_start, listing_opens, phone_opens)
      VALUES ($1, 'month', $2, 1, 0)
      ON CONFLICT (auto_id, bucket_type, bucket_start)
      DO UPDATE SET 
        listing_opens = listing_stats_agg.listing_opens + 1,
        updated_at = NOW()
    `, [autoId, monthBucket]);
    
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
};

const recordPhoneView = async (client, autoId, userId, createdAt) => {
  await client.query('BEGIN');
  
  try {
    // Insert raw event
    await client.query(
      'INSERT INTO phone_views (auto_id, user_id, created_at) VALUES ($1, $2, $3)',
      [autoId, userId, createdAt]
    );
    
    const date = new Date(createdAt);
    const dayBucket = date.toISOString().split('T')[0];
    const monthBucket = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
    
    // Update total bucket
    await client.query(`
      INSERT INTO listing_stats_agg (auto_id, bucket_type, bucket_start, listing_opens, phone_opens)
      VALUES ($1, 'total', $2, 0, 1)
      ON CONFLICT (auto_id, bucket_type, bucket_start)
      DO UPDATE SET 
        phone_opens = listing_stats_agg.phone_opens + 1,
        updated_at = NOW()
    `, [autoId, TOTAL_BUCKET_START]);
    
    // Update day bucket
    await client.query(`
      INSERT INTO listing_stats_agg (auto_id, bucket_type, bucket_start, listing_opens, phone_opens)
      VALUES ($1, 'day', $2, 0, 1)
      ON CONFLICT (auto_id, bucket_type, bucket_start)
      DO UPDATE SET 
        phone_opens = listing_stats_agg.phone_opens + 1,
        updated_at = NOW()
    `, [autoId, dayBucket]);
    
    // Update month bucket
    await client.query(`
      INSERT INTO listing_stats_agg (auto_id, bucket_type, bucket_start, listing_opens, phone_opens)
      VALUES ($1, 'month', $2, 0, 1)
      ON CONFLICT (auto_id, bucket_type, bucket_start)
      DO UPDATE SET 
        phone_opens = listing_stats_agg.phone_opens + 1,
        updated_at = NOW()
    `, [autoId, monthBucket]);
    
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
};

const seed = async () => {
  const client = await pool.connect();
  
  try {
    console.log('Starting seed...');
    
    console.log('Clearing existing data...');
    await client.query('TRUNCATE listing_views, phone_views, listing_stats_agg CASCADE');
    
    const autoIds = Array.from({ length: 50 }, () => randomAutoId());
    
    console.log('Seeding listing_views...');
    const listingViewsCount = 1000;
    for (let i = 0; i < listingViewsCount; i++) {
      const autoId = autoIds[Math.floor(Math.random() * autoIds.length)];
      const userId = randomUserId();
      const createdAt = randomDate2025();
      
      await recordListingView(client, autoId, userId, createdAt);
      
      if ((i + 1) % 100 === 0) {
        console.log(`  Inserted ${i + 1}/${listingViewsCount} listing views`);
      }
    }
    
    console.log('Seeding phone_views...');
    const phoneViewsCount = 500;
    for (let i = 0; i < phoneViewsCount; i++) {
      const autoId = autoIds[Math.floor(Math.random() * autoIds.length)];
      const userId = randomUserId();
      const createdAt = randomDate2025();
      
      await recordPhoneView(client, autoId, userId, createdAt);
      
      if ((i + 1) % 100 === 0) {
        console.log(`  Inserted ${i + 1}/${phoneViewsCount} phone views`);
      }
    }
    
    const aggCount = await client.query('SELECT COUNT(*) FROM listing_stats_agg');
    
    console.log('Seed completed successfully!');
    console.log(`- ${listingViewsCount} listing views created`);
    console.log(`- ${phoneViewsCount} phone views created`);
    console.log(`- ${autoIds.length} unique auto IDs used`);
    console.log(`- ${aggCount.rows[0].count} aggregated stats records created`);
    
  } catch (error) {
    console.error('Seed failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
