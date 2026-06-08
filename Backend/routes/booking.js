const express = require('express');
const router = express.Router();
const { bookEvent, createBooking, confirmBooking, getMyBookings, cancelBooking, sendBookingOTP } = require('../controllers/bookingController');
const { protect, admin } = require('../middleware/auth');

router.post('/send-otp', protect, sendBookingOTP);
router.post('/', protect, createBooking);
router.post('/verify', protect, bookEvent);
router.get('/my', protect, getMyBookings);
router.get('/my-bookings', protect, getMyBookings);
router.get('/', protect, admin, getMyBookings);
router.put('/:id/confirm', protect, admin, confirmBooking);
router.delete('/:id', protect, cancelBooking);

module.exports = router;