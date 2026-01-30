const Router = require('@koa/router');
const eventsController = require('../controllers/eventsController');
const statsController = require('../controllers/statsController');

const router = new Router();

router.post('/events/listing-view', eventsController.createListingView);
router.post('/events/phone-view', eventsController.createPhoneView);
router.get('/stats/:autoId', statsController.getStats);

module.exports = router;
