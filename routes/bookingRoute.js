const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

router.post('/', bookingController.createBooking);
router.get('/member/:memberId', bookingController.getAllBookings);

module.exports = router;
