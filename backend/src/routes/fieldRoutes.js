// ===================================
// ROUTES: FIELDS (SÂN BÓ NG)
// ===================================

const express = require('express');
const router = express.Router();
const fieldController = require('../controllers/fieldController');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');

// Lấy danh sách sân
router.get('/', fieldController.getAllFields);

// Lấy chi tiết sân
router.get('/:id', fieldController.getFieldById);

// Lấy khung giờ còn trống
router.get('/:id/available-times', fieldController.getAvailableTimes);

// Thêm sân (admin)
router.post('/', authenticateToken, requireAdmin, fieldController.createField);

// Cập nhật sân (admin)
router.put('/:id', authenticateToken, requireAdmin, fieldController.updateField);

// Xóa sân (admin)
router.delete('/:id', authenticateToken, requireAdmin, fieldController.deleteField);

module.exports = router;
