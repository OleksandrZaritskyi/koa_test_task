const listingStatsAggRepository = require('../repositories/listingStatsAggRepository');

const getStats = async (autoId, type, date) => {
  let bucketType = 'total';
  let bucketStart = listingStatsAggRepository.TOTAL_BUCKET_START;

  if (type === 'day') {
    bucketType = 'day';
    bucketStart = date;
  } else if (type === 'month') {
    bucketType = 'month';
    const d = new Date(date);
    bucketStart = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  }

  const stats = await listingStatsAggRepository.findByAutoIdAndBucket(autoId, bucketType, bucketStart);
  
  if (!stats) {
    return {
      autoId,
      bucketType,
      bucketStart,
      listingOpens: 0,
      phoneOpens: 0
    };
  }

  return {
    autoId: stats.auto_id,
    bucketType: stats.bucket_type,
    bucketStart: stats.bucket_start,
    listingOpens: stats.listing_opens,
    phoneOpens: stats.phone_opens
  };
};

module.exports = {
  getStats
};
