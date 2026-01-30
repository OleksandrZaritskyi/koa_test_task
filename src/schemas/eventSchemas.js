const { z } = require('zod');

const eventBodySchema = z.object({
  autoId: z.string().min(1),
  userId: z.string().min(1)
});

const statsParamsSchema = z.object({
  autoId: z.string().min(1)
});

const statsQuerySchema = z.object({
  type: z.enum(['total', 'day', 'month']).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()
}).refine(
  (data) => {
    if ((data.type === 'day' || data.type === 'month') && !data.date) {
      return false;
    }
    return true;
  },
  { message: 'date is required when type is day or month' }
);

module.exports = {
  eventBodySchema,
  statsParamsSchema,
  statsQuerySchema
};
