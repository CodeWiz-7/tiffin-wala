const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/deliveryController');
const { isAuthenticated } = require('../middlewares/authMiddleware');

// All routes are protected
router.use(isAuthenticated);

router.get('/date/:date', deliveryController.getDeliveriesByDate);
router.get('/user/:userId', deliveryController.getUserDeliveries);
router.put('/:id', deliveryController.updateDeliveryStatus);
router.post('/create-daily', deliveryController.createDailyEntries);
router.put('/bulk-update', deliveryController.bulkUpdateDelivery);

module.exports = router;