// ===================================
// ROUTES: BOOKINGS (ĐẶT SÂN)
// ===================================

const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Tạo đặt sân
router.post('/', authenticateToken, bookingController.createBooking);

// Lấy danh sách booking của user
router.get('/my', authenticateToken, bookingController.getMyBookings);

// Lấy chi tiết booking
router.get('/:id', authenticateToken, bookingController.getBookingById);

// Hủy booking
router.put('/:id/cancel', authenticateToken, bookingController.cancelBooking);

module.exports = router;
