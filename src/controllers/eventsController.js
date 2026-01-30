const eventsService = require('../services/eventsService');
const { eventBodySchema } = require('../schemas/eventSchemas');

const createListingView = async (ctx) => {
  const parsed = eventBodySchema.safeParse(ctx.request.body);
  if (!parsed.success) {
    ctx.status = 400;
    ctx.body = { error: 'Validation failed', details: parsed.error.errors };
    return;
  }
  const result = await eventsService.recordListingView(parsed.data);
  ctx.status = 201;
  ctx.body = result;
};

const createPhoneView = async (ctx) => {
  const parsed = eventBodySchema.safeParse(ctx.request.body);
  if (!parsed.success) {
    ctx.status = 400;
    ctx.body = { error: 'Validation failed', details: parsed.error.errors };
    return;
  }
  const result = await eventsService.recordPhoneView(parsed.data);
  ctx.status = 201;
  ctx.body = result;
};

module.exports = {
  createListingView,
  createPhoneView
};
