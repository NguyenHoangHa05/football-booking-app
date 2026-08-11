// ===================================
// CONTROLLER: ADMIN
// ===================================

const db = require('../config/db');
const { success, error } = require('../utils/response');

// ===== DASHBOARD: THỐNG KÊ =====
exports.getDashboardStats = (req, res) => {
  try {
    // Sử dụng Promise để chạy tất cả queries song song
    const queries = [
      new Promise((resolve) => {
        db.query('SELECT COUNT(*) as total FROM users', (err, results) => {
          resolve(results?.[0]?.total || 0);
        });
      }),
      new Promise((resolve) => {
        db.query('SELECT COUNT(*) as total FROM fields', (err, results) => {
          resolve(results?.[0]?.total || 0);
        });
      }),
      new Promise((resolve) => {
        db.query('SELECT COUNT(*) as total FROM bookings', (err, results) => {
          resolve(results?.[0]?.total || 0);
        });
      }),
      new Promise((resolve) => {
        db.query('SELECT COUNT(*) as total FROM matches', (err, results) => {
          resolve(results?.[0]?.total || 0);
        });
      }),
      new Promise((resolve) => {
        db.query('SELECT COUNT(*) as total FROM bookings WHERE booking_status = "pending"', (err, results) => {
          resolve(results?.[0]?.total || 0);
        });
      }),
      new Promise((resolve) => {
        db.query('SELECT COUNT(*) as total FROM bookings WHERE booking_status = "confirmed"', (err, results) => {
          resolve(results?.[0]?.total || 0);
        });
      }),
      new Promise((resolve) => {
        db.query('SELECT COUNT(*) as total FROM bookings WHERE booking_status = "completed"', (err, results) => {
          resolve(results?.[0]?.total || 0);
        });
      }),
      new Promise((resolve) => {
        db.query('SELECT COUNT(*) as total FROM bookings WHERE booking_status = "no_show"', (err, results) => {
          resolve(results?.[0]?.total || 0);
        });
      }),
      new Promise((resolve) => {
        db.query('SELECT COUNT(*) as total FROM bookings WHERE deposit_status = "paid"', (err, results) => {
          resolve(results?.[0]?.total || 0);
        });
      }),
      new Promise((resolve) => {
        db.query('SELECT COUNT(*) as total FROM bookings WHERE deposit_status = "unpaid"', (err, results) => {
          resolve(results?.[0]?.total || 0);
        });
      }),
    ];

    Promise.all(queries).then((results) => {
      return success(res, 'Lấy thống kê thành công', {
        totalUsers: results[0],
        totalFields: results[1],
        totalBookings: results[2],
        totalMatches: results[3],
        pendingBookings: results[4],
        confirmedBookings: results[5],
        completedBookings: results[6],
        noShowBookings: results[7],
        paidDeposits: results[8],
        unpaidDeposits: results[9],
      });
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== QUẢN LÝ NGƯỜI DÙNG: LẤY DANH SÁCH =====
exports.getAllUsers = (req, res) => {
  try {
    const query = `
      SELECT 
        id, 
        full_name, 
        email, 
        phone, 
        role, 
        no_show_count, 
        status, 
        created_at
      FROM users
      ORDER BY created_at DESC
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error('Lỗi lấy danh sách user:', err);
        return error(res, 'Lỗi server', 500);
      }

      return success(res, 'Lấy danh sách user thành công', results);
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== QUẢN LÝ NGƯỜI DÙNG: CẬP NHẬT TRẠNG THÁI =====
exports.updateUserStatus = (req, res) => {
  try {
    const userId = req.params.id;
    const { status } = req.body;

    if (!status || !['active', 'locked'].includes(status)) {
      return error(res, 'Trạng thái không hợp lệ', 400);
    }

    db.query('UPDATE users SET status = ? WHERE id = ?', [status, userId], (err, result) => {
      if (err) {
        console.error('Lỗi cập nhật trạng thái user:', err);
        return error(res, 'Lỗi server', 500);
      }

      if (result.affectedRows === 0) {
        return error(res, 'Người dùng không tồn tại', 404);
      }

      return success(res, 'Cập nhật trạng thái user thành công');
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== QUẢN LÝ BOOKING: LẤY DANH SÁCH =====
exports.getAllBookings = (req, res) => {
  try {
    const query = `
      SELECT 
        b.id,
        b.user_id,
        u.full_name,
        u.email,
        b.field_id,
        f.name as field_name,
        b.booking_date,
        b.start_time,
        b.end_time,
        b.total_price,
        b.deposit_amount,
        b.booking_status,
        b.deposit_status,
        b.created_at
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN fields f ON b.field_id = f.id
      ORDER BY b.booking_date DESC
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error('Lỗi lấy danh sách booking:', err);
        return error(res, 'Lỗi server', 500);
      }

      return success(res, 'Lấy danh sách booking thành công', results);
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== QUẢN LÝ BOOKING: XÁC NHẬN =====
exports.confirmBooking = (req, res) => {
  try {
    const bookingId = req.params.id;

    db.query(
      'UPDATE bookings SET booking_status = "confirmed" WHERE id = ? AND booking_status = "pending"',
      [bookingId],
      (err, result) => {
        if (err) {
          console.error('Lỗi xác nhận booking:', err);
          return error(res, 'Lỗi server', 500);
        }

        if (result.affectedRows === 0) {
          return error(res, 'Booking không tồn tại hoặc không ở trạng thái chờ xác nhận', 404);
        }

        return success(res, 'Xác nhận booking thành công');
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== QUẢN LÝ BOOKING: HUỶ =====
exports.cancelBooking = (req, res) => {
  try {
    const bookingId = req.params.id;

    db.query(
      'UPDATE bookings SET booking_status = "cancelled" WHERE id = ?',
      [bookingId],
      (err, result) => {
        if (err) {
          console.error('Lỗi hủy booking:', err);
          return error(res, 'Lỗi server', 500);
        }

        if (result.affectedRows === 0) {
          return error(res, 'Booking không tồn tại', 404);
        }

        return success(res, 'Hủy booking thành công');
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== QUẢN LÝ BOOKING: HOÀN THÀNH =====
exports.completeBooking = (req, res) => {
  try {
    const bookingId = req.params.id;

    db.query(
      'UPDATE bookings SET booking_status = "completed" WHERE id = ?',
      [bookingId],
      (err, result) => {
        if (err) {
          console.error('Lỗi hoàn thành booking:', err);
          return error(res, 'Lỗi server', 500);
        }

        if (result.affectedRows === 0) {
          return error(res, 'Booking không tồn tại', 404);
        }

        return success(res, 'Hoàn thành booking thành công');
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== QUẢN LÝ BOOKING: KHÔNG ĐẾN SÂN =====
exports.markNoShow = (req, res) => {
  try {
    const bookingId = req.params.id;

    // Lấy booking để biết user_id
    db.query(
      'SELECT user_id, deposit_amount FROM bookings WHERE id = ?',
      [bookingId],
      (err, results) => {
        if (err) {
          console.error('Lỗi lấy booking:', err);
          return error(res, 'Lỗi server', 500);
        }

        if (results.length === 0) {
          return error(res, 'Booking không tồn tại', 404);
        }

        const userId = results[0].user_id;

        // Cập nhật booking
        db.query(
          'UPDATE bookings SET booking_status = "no_show", deposit_status = "forfeited" WHERE id = ?',
          [bookingId],
          (err) => {
            if (err) {
              console.error('Lỗi cập nhật booking:', err);
              return error(res, 'Lỗi server', 500);
            }

            // Tăng no_show_count của user
            db.query(
              'UPDATE users SET no_show_count = no_show_count + 1 WHERE id = ?',
              [userId],
              (err) => {
                if (err) {
                  console.error('Lỗi tăng no_show_count:', err);
                  return error(res, 'Lỗi server', 500);
                }

                // Ghi vào bảng no_shows
                db.query(
                  'INSERT INTO no_shows (user_id, booking_id, reason, penalty_note) VALUES (?, ?, ?, ?)',
                  [userId, bookingId, 'Không đến sân', 'Mất cọc'],
                  (err) => {
                    if (err) {
                      console.error('Lỗi ghi no_show:', err);
                      return error(res, 'Lỗi server', 500);
                    }

                    return success(res, 'Đánh dấu không đến sân thành công');
                  }
                );
              }
            );
          }
        );
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== QUẢN LÝ BOOKING: CẬP NHẬT ĐẶT CỌC =====
exports.updateDeposit = (req, res) => {
  try {
    const bookingId = req.params.id;
    const { deposit_status } = req.body;

    if (!deposit_status || !['unpaid', 'paid', 'forfeited', 'refunded'].includes(deposit_status)) {
      return error(res, 'Trạng thái đặt cọc không hợp lệ', 400);
    }

    db.query(
      'UPDATE bookings SET deposit_status = ? WHERE id = ?',
      [deposit_status, bookingId],
      (err, result) => {
        if (err) {
          console.error('Lỗi cập nhật đặt cọc:', err);
          return error(res, 'Lỗi server', 500);
        }

        if (result.affectedRows === 0) {
          return error(res, 'Booking không tồn tại', 404);
        }

        return success(res, 'Cập nhật đặt cọc thành công');
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== QUẢN LÝ SÂN: LẤY DANH SÁCH =====
exports.getAllFields = (req, res) => {
  try {
    const query = `
      SELECT 
        id,
        name,
        address,
        description,
        price_per_hour,
        field_type,
        status,
        created_at
      FROM fields
      ORDER BY created_at DESC
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error('Lỗi lấy danh sách sân:', err);
        return error(res, 'Lỗi server', 500);
      }

      return success(res, 'Lấy danh sách sân thành công', results);
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== QUẢN LÝ TRẬN: LẤY DANH SÁCH =====
exports.getAllMatches = (req, res) => {
  try {
    const query = `
      SELECT 
        m.id,
        m.title,
        m.match_date,
        m.start_time,
        m.end_time,
        m.max_players,
        m.current_players,
        m.level,
        m.status,
        f.name as field_name,
        u.full_name as created_by_name,
        m.created_at
      FROM matches m
      LEFT JOIN fields f ON m.field_id = f.id
      LEFT JOIN users u ON m.created_by = u.id
      ORDER BY m.match_date DESC
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error('Lỗi lấy danh sách trận:', err);
        return error(res, 'Lỗi server', 500);
      }

      return success(res, 'Lấy danh sách trận thành công', results);
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};
