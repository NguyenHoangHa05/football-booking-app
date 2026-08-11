// ===================================
// CONTROLLER: BOOKINGS (ĐẶT SÂN)
// ===================================

const db = require('../config/db');
const { success, error } = require('../utils/response');
const { validateBookingData } = require('../utils/validators');

// ===== KIỂM TRA TRÙNG LỊCH ĐẶT SÂN =====
const checkConflict = (fieldId, date, startTime, endTime, callback) => {
  const query = `
    SELECT id FROM bookings 
    WHERE field_id = ? 
      AND booking_date = ? 
      AND booking_status IN ('pending', 'confirmed')
      AND (
        (start_time < ? AND end_time > ?)
      )
  `;

  db.query(query, [fieldId, date, endTime, startTime], (err, results) => {
    if (err) {
      return callback(err, null);
    }
    callback(null, results.length > 0);
  });
};

// ===== TẠO ĐẶT SÂN MỚI =====
exports.createBooking = (req, res) => {
  try {
    const userId = req.user.id;
    const { field_id, booking_date, start_time, end_time, note } = req.body;

    // Kiểm tra dữ liệu
    const validation = validateBookingData({ field_id, booking_date, start_time, end_time });
    if (!validation.valid) {
      return error(res, 'Dữ liệu không hợp lệ', 400);
    }

    // Kiểm tra user bị khóa
    db.query('SELECT status FROM users WHERE id = ?', [userId], (err, userResults) => {
      if (err) {
        console.error('Lỗi kiểm tra user:', err);
        return error(res, 'Lỗi server', 500);
      }

      if (userResults.length === 0) {
        return error(res, 'Người dùng không tồn tại', 404);
      }

      if (userResults[0].status === 'locked') {
        return error(res, 'Tài khoản của bạn đã bị khóa', 403);
      }

      // Kiểm tra sân tồn tại
      db.query(
        'SELECT price_per_hour, status FROM fields WHERE id = ?',
        [field_id],
        (err, fieldResults) => {
          if (err) {
            console.error('Lỗi kiểm tra sân:', err);
            return error(res, 'Lỗi server', 500);
          }

          if (fieldResults.length === 0) {
            return error(res, 'Sân bóng không tồn tại', 404);
          }

          const field = fieldResults[0];
          if (field.status !== 'available') {
            return error(res, 'Sân hiện không có sẵn', 400);
          }

          // Kiểm tra trùng lịch
          checkConflict(field_id, booking_date, start_time, end_time, (err, hasConflict) => {
            if (err) {
              console.error('Lỗi kiểm tra trùng lịch:', err);
              return error(res, 'Lỗi server', 500);
            }

            if (hasConflict) {
              return error(res, 'Khung giờ này đã được đặt. Vui lòng chọn khung giờ khác', 400);
            }

            // Tính toán tổng giá
            const startHour = parseInt(start_time.split(':')[0]);
            const endHour = parseInt(end_time.split(':')[0]);
            const durationHours = endHour - startHour;
            const totalPrice = durationHours * field.price_per_hour;
            const depositAmount = Math.ceil(totalPrice * 0.2); // 20% cọc

            // Tạo booking
            const insertQuery = `
              INSERT INTO bookings (
                user_id, field_id, booking_date, start_time, end_time, 
                total_price, deposit_amount, booking_status, deposit_status, note
              ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 'unpaid', ?)
            `;

            db.query(
              insertQuery,
              [
                userId,
                field_id,
                booking_date,
                start_time,
                end_time,
                totalPrice,
                depositAmount,
                note || null,
              ],
              (err, result) => {
                if (err) {
                  console.error('Lỗi tạo booking:', err);
                  return error(res, 'Lỗi server', 500);
                }

                return success(
                  res,
                  'Đặt sân thành công',
                  {
                    bookingId: result.insertId,
                    total_price: totalPrice,
                    deposit_amount: depositAmount,
                  },
                  201
                );
              }
            );
          });
        }
      );
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== LẤY DANH SÁCH BOOKING CỦA NGƯỜI DÙNG =====
exports.getMyBookings = (req, res) => {
  try {
    const userId = req.user.id;

    const query = `
      SELECT 
        b.id,
        b.field_id,
        f.name as field_name,
        f.address,
        b.booking_date,
        b.start_time,
        b.end_time,
        b.total_price,
        b.deposit_amount,
        b.booking_status,
        b.deposit_status,
        b.note,
        b.created_at,
        b.updated_at
      FROM bookings b
      JOIN fields f ON b.field_id = f.id
      WHERE b.user_id = ?
      ORDER BY b.booking_date DESC
    `;

    db.query(query, [userId], (err, results) => {
      if (err) {
        console.error('Lỗi lấy booking của tôi:', err);
        return error(res, 'Lỗi server', 500);
      }

      return success(res, 'Lấy danh sách booking thành công', results);
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== LẤY CHI TIẾT BOOKING =====
exports.getBookingById = (req, res) => {
  try {
    const bookingId = req.params.id;
    const userId = req.user.id;

    db.query(
      `SELECT b.*, f.name as field_name, f.address, u.full_name, u.email 
       FROM bookings b
       JOIN fields f ON b.field_id = f.id
       JOIN users u ON b.user_id = u.id
       WHERE b.id = ? AND b.user_id = ?`,
      [bookingId, userId],
      (err, results) => {
        if (err) {
          console.error('Lỗi lấy chi tiết booking:', err);
          return error(res, 'Lỗi server', 500);
        }

        if (results.length === 0) {
          return error(res, 'Booking không tồn tại', 404);
        }

        return success(res, 'Lấy chi tiết booking thành công', results[0]);
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== HUỶ ĐẶT SÂN =====
exports.cancelBooking = (req, res) => {
  try {
    const bookingId = req.params.id;
    const userId = req.user.id;

    // Kiểm tra booking tồn tại và thuộc về user
    db.query(
      'SELECT booking_status FROM bookings WHERE id = ? AND user_id = ?',
      [bookingId, userId],
      (err, results) => {
        if (err) {
          console.error('Lỗi kiểm tra booking:', err);
          return error(res, 'Lỗi server', 500);
        }

        if (results.length === 0) {
          return error(res, 'Booking không tồn tại', 404);
        }

        // Kiểm tra trạng thái
        if (
          results[0].booking_status === 'completed' ||
          results[0].booking_status === 'cancelled' ||
          results[0].booking_status === 'no_show'
        ) {
          return error(res, 'Không thể hủy booking ở trạng thái hiện tại', 400);
        }

        // Cập nhật trạng thái
        db.query(
          'UPDATE bookings SET booking_status = "cancelled" WHERE id = ?',
          [bookingId],
          (err, result) => {
            if (err) {
              console.error('Lỗi hủy booking:', err);
              return error(res, 'Lỗi server', 500);
            }

            return success(res, 'Hủy booking thành công');
          }
        );
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};
