-- ===================================
-- SEED DATA - FOOTBALL BOOKING APP
-- ===================================

-- ===================================
-- INSERT USERS (Người dùng)
-- ===================================

-- Mật khẩu admin@gmail.com: 123456 (bcrypt)
INSERT INTO users (full_name, email, phone, password, role, status) VALUES
('Admin Manager', 'admin@gmail.com', '0901234567', '$2a$10$K.jlhrmKUHpPX/9lbZFCMe8UHZ/OyMgpXt8L9k9Lko3u3Iu3xvQ9i', 'admin', 'active');

-- Mật khẩu user@gmail.com: 123456 (bcrypt)
INSERT INTO users (full_name, email, phone, password, role, status) VALUES
('Nguyễn Văn User', 'user@gmail.com', '0912345678', '$2a$10$K.jlhrmKUHpPX/9lbZFCMe8UHZ/OyMgpXt8L9k9Lko3u3Iu3xvQ9i', 'user', 'active');

INSERT INTO users (full_name, email, phone, password, role, status) VALUES
('Trần Văn A', 'tranan@gmail.com', '0913456789', '$2a$10$K.jlhrmKUHpPX/9lbZFCMe8UHZ/OyMgpXt8L9k9Lko3u3Iu3xvQ9i', 'user', 'active'),
('Phạm Văn B', 'phamvan@gmail.com', '0914567890', '$2a$10$K.jlhrmKUHpPX/9lbZFCMe8UHZ/OyMgpXt8L9k9Lko3u3Iu3xvQ9i', 'user', 'active'),
('Lê Văn C', 'levan@gmail.com', '0915678901', '$2a$10$K.jlhrmKUHpPX/9lbZFCMe8UHZ/OyMgpXt8L9k9Lko3u3Iu3xvQ9i', 'user', 'active'),
('Đặng Văn D', 'dangvan@gmail.com', '0916789012', '$2a$10$K.jlhrmKUHpPX/9lbZFCMe8UHZ/OyMgpXt8L9k9Lko3u3Iu3xvQ9i', 'user', 'active'),
('Hoàng Văn E', 'hoangvan@gmail.com', '0917890123', '$2a$10$K.jlhrmKUHpPX/9lbZFCMe8UHZ/OyMgpXt8L9k9Lko3u3Iu3xvQ9i', 'user', 'active');

-- ===================================
-- INSERT FIELDS (Sân bóng)
-- ===================================
INSERT INTO fields (name, address, description, price_per_hour, field_type, status) VALUES
('Sân Bóng Mini 5A', '123 Đường Nguyễn Huệ, Q1, TP.HCM', 'Sân bóng mini 5 người, sân cỏ nhân tạo chất lượng cao', 150000, '5v5', 'available'),
('Sân Bóng Hòa Bình', '456 Đường Trần Hưng Đạo, Q5, TP.HCM', 'Sân bóng phong trào, 7 người, có hệ thống thắp sáng', 200000, '7v7', 'available'),
('Sân Bóng Khánh Hòa', '789 Đường Lý Tự Trọng, Q10, TP.HCM', 'Sân bóng mini, cỏ tự nhiên, phù hợp cho sinh viên', 100000, '5v5', 'available'),
('Sân Bóng Trung Tâm', '321 Đường Nguyễn Đức Cảnh, Bình Thạnh, TP.HCM', 'Sân bóng 11 người, sân chuẩn quốc tế', 500000, '11v11', 'available'),
('Sân Bóng Thanh Niên', '654 Đường Võ Văn Tần, Q3, TP.HCM', 'Sân bóng 5 người, có phòng gym kèm theo', 120000, '5v5', 'available');

-- ===================================
-- INSERT BOOKINGS (Đặt sân)
-- ===================================
-- Booking chờ xác nhận (pending)
INSERT INTO bookings (user_id, field_id, booking_date, start_time, end_time, total_price, deposit_amount, booking_status, deposit_status, note) VALUES
(2, 1, CURDATE() + INTERVAL 2 DAY, '18:00', '20:00', 300000, 100000, 'pending', 'unpaid', 'Đặt sân chơi chiều 2 tiếng');

-- Booking đã xác nhận (confirmed)
INSERT INTO bookings (user_id, field_id, booking_date, start_time, end_time, total_price, deposit_amount, booking_status, deposit_status, note) VALUES
(3, 2, CURDATE() + INTERVAL 1 DAY, '19:00', '21:00', 400000, 100000, 'confirmed', 'paid', 'Booking đã được xác nhận');

-- Booking đã hoàn thành (completed)
INSERT INTO bookings (user_id, field_id, booking_date, start_time, end_time, total_price, deposit_amount, booking_status, deposit_status, note) VALUES
(4, 3, CURDATE() - INTERVAL 3 DAY, '17:00', '18:30', 150000, 50000, 'completed', 'refunded', 'Đã hoàn thành');

-- Booking không đến sân (no_show)
INSERT INTO bookings (user_id, field_id, booking_date, start_time, end_time, total_price, deposit_amount, booking_status, deposit_status, note) VALUES
(5, 1, CURDATE() - INTERVAL 5 DAY, '18:00', '20:00', 300000, 100000, 'no_show', 'forfeited', 'Người dùng không đến sân');

-- Booking đã hủy (cancelled)
INSERT INTO bookings (user_id, field_id, booking_date, start_time, end_time, total_price, deposit_amount, booking_status, deposit_status, note) VALUES
(6, 2, CURDATE() + INTERVAL 7 DAY, '20:00', '22:00', 400000, 100000, 'cancelled', 'refunded', 'Khách hủy booking');

-- ===================================
-- INSERT MATCHES (Trận đấu)
-- ===================================
-- Trận chưa đủ người (open)
INSERT INTO matches (field_id, created_by, title, description, match_date, start_time, end_time, max_players, current_players, level, status) VALUES
(1, 2, 'Trận giao hữu thứ 7 tối', 'Trận bóng giao hữu, chưa đủ người, ai quan tâm có thể tham gia', CURDATE() + INTERVAL 3 DAY, '18:00', '20:00', 10, 7, 'beginner', 'open');

-- Trận đã đủ người (full)
INSERT INTO matches (field_id, created_by, title, description, match_date, start_time, end_time, max_players, current_players, level, status) VALUES
(2, 3, 'Trận đá chính thức chủ nhật', 'Trận đá chính thức, đã đủ người, không thể tham gia thêm', CURDATE() + INTERVAL 4 DAY, '15:00', '17:00', 10, 10, 'advanced', 'full');

-- Trận đã hoàn thành (completed)
INSERT INTO matches (field_id, created_by, title, description, match_date, start_time, end_time, max_players, current_players, level, status) VALUES
(3, 4, 'Trận giao hữu tuần trước', 'Trận bóng đã hoàn thành thành công', CURDATE() - INTERVAL 7 DAY, '17:00', '19:00', 10, 9, 'intermediate', 'completed');

-- ===================================
-- INSERT MATCH_PLAYERS (Người tham gia trận)
-- ===================================
-- Người tham gia trận 1 (open match - 7 người)
INSERT INTO match_players (match_id, user_id, status) VALUES
(1, 2, 'joined'),
(1, 3, 'joined'),
(1, 4, 'joined'),
(1, 5, 'joined'),
(1, 6, 'joined'),
(1, 7, 'joined'),
(1, 8, 'joined');

-- Người tham gia trận 2 (full match - 10 người)
INSERT INTO match_players (match_id, user_id, status) VALUES
(2, 3, 'joined'),
(2, 4, 'joined'),
(2, 5, 'joined'),
(2, 6, 'joined'),
(2, 7, 'joined'),
(2, 8, 'joined'),
(2, 2, 'joined'),
(3, 'joined'),
(2, 4, 'joined'),
(2, 5, 'joined');

-- Người tham gia trận 3 (completed match)
INSERT INTO match_players (match_id, user_id, status) VALUES
(3, 4, 'joined'),
(3, 5, 'joined'),
(3, 6, 'joined'),
(3, 7, 'joined'),
(3, 8, 'joined'),
(3, 2, 'joined'),
(3, 3, 'joined'),
(3, 5, 'joined'),
(3, 6, 'joined');

-- ===================================
-- INSERT NO_SHOWS (Phạt vắng mặt)
-- ===================================
INSERT INTO no_shows (user_id, booking_id, reason, penalty_note) VALUES
(5, 4, 'Không đến sân', 'Mất cọc 100,000 VNĐ');
