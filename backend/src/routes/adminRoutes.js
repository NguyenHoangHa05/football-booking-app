// ===================================
// ROUTES: ADMIN
// ===================================

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');

// ===== DASHBOARD =====
router.get('/dashboard/stats', authenticateToken, requireAdmin, adminController.getDashboardStats);

// ===== QUẢN LÝ NGƯỜI DÙNG =====
router.get('/users', authenticateToken, requireAdmin, adminController.getAllUsers);

router.put('/users/:id/status', authenticateToken, requireAdmin, adminController.updateUserStatus);

// ===== QUẢN LÝ SÂN =====
router.get('/fields', authenticateToken, requireAdmin, adminController.getAllFields);

// ===== QUẢN LÝ BOOKING =====
router.get('/bookings', authenticateToken, requireAdmin, adminController.getAllBookings);

router.put('/bookings/:id/confirm', authenticateToken, requireAdmin, adminController.confirmBooking);

router.put('/bookings/:id/cancel', authenticateToken, requireAdmin, adminController.cancelBooking);

router.put('/bookings/:id/complete', authenticateToken, requireAdmin, adminController.completeBooking);

router.put('/bookings/:id/no-show', authenticateToken, requireAdmin, adminController.markNoShow);

router.put('/bookings/:id/deposit', authenticateToken, requireAdmin, adminController.updateDeposit);

// ===== QUẢN LÝ TRẬN =====
router.get('/matches', authenticateToken, requireAdmin, adminController.getAllMatches);

module.exports = router;
