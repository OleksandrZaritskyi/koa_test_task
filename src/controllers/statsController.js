const statsService = require('../services/statsService');
const { statsQuerySchema, statsParamsSchema } = require('../schemas/eventSchemas');

const getStats = async (ctx) => {
  const { autoId } = ctx.params;
  const { type, date } = ctx.query;

  const paramsValidation = statsParamsSchema.safeParse({ autoId });
  if (!paramsValidation.success) {
    ctx.status = 400;
    ctx.body = { error: 'Validation failed', details: paramsValidation.error.errors };
    return;
  }

  const parsed = statsQuerySchema.safeParse({ type, date });
  if (!parsed.success) {
    ctx.status = 400;
    ctx.body = { error: 'Validation failed', details: parsed.error.errors };
    return;
  }

  const result = await statsService.getStats(paramsValidation.data.autoId, parsed.data.type, parsed.data.date);
  ctx.status = 200;
  ctx.body = result;
};

module.exports = {
  getStats
};
