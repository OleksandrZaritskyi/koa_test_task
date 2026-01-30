const Koa = require('koa');
const bodyParser = require('koa-bodyparser');
const router = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = new Koa();

app.on('error', (err, ctx) => {
  console.error('Server error:', err.stack || err);
});

app.use(errorHandler);
app.use(bodyParser());
app.use(router.routes());
app.use(router.allowedMethods());

module.exports = app;
