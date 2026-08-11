// ===================================
// ROUTES: MATCHES (TRẬN ĐẤU)
// ===================================

const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Lấy danh sách trận
router.get('/', matchController.getAllMatches);

// Lấy chi tiết trận
router.get('/:id', matchController.getMatchById);

// Tạo trận mới
router.post('/', authenticateToken, matchController.createMatch);

// Tham gia trận
router.post('/:id/join', authenticateToken, matchController.joinMatch);

// Rời trận
router.put('/:id/leave', authenticateToken, matchController.leaveMatch);

module.exports = router;
