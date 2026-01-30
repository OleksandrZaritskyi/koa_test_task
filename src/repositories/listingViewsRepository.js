const create = async (client, { autoId, userId, createdAt }) => {
  const query = `
    INSERT INTO listing_views (auto_id, user_id, created_at)
    VALUES ($1, $2, $3)
    RETURNING *
  `;
  const result = await client.query(query, [autoId, userId, createdAt]);
  return result.rows[0];
};

module.exports = {
  create
};
