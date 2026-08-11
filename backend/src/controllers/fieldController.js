// ===================================
// CONTROLLER: FIELDS (SÂN BÓ NG)
// ===================================

const db = require('../config/db');
const { success, error } = require('../utils/response');

// ===== LẤY DANH SÁCH TẤT CẢ SÂN =====
exports.getAllFields = (req, res) => {
  try {
    const query = `
      SELECT 
        id, 
        name, 
        address, 
        description, 
        price_per_hour, 
        image,
        field_type, 
        status, 
        created_at,
        updated_at
      FROM fields
      WHERE status IN ('available', 'maintenance')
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

// ===== LẤY CHI TIẾT SÂN =====
exports.getFieldById = (req, res) => {
  try {
    const fieldId = req.params.id;

    db.query(
      'SELECT * FROM fields WHERE id = ? AND status IN ("available", "maintenance")',
      [fieldId],
      (err, results) => {
        if (err) {
          console.error('Lỗi lấy chi tiết sân:', err);
          return error(res, 'Lỗi server', 500);
        }

        if (results.length === 0) {
          return error(res, 'Sân bóng không tồn tại', 404);
        }

        return success(res, 'Lấy chi tiết sân thành công', results[0]);
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== LẤY KHUNG GIỜ CÒN TRỐNG CỦA SÂN =====
exports.getAvailableTimes = (req, res) => {
  try {
    const { fieldId, date } = req.query;

    if (!fieldId || !date) {
      return error(res, 'field_id và date là bắt buộc', 400);
    }

    // Kiểm tra sân tồn tại
    db.query(
      'SELECT id FROM fields WHERE id = ?',
      [fieldId],
      (err, fieldResults) => {
        if (err) {
          console.error('Lỗi kiểm tra sân:', err);
          return error(res, 'Lỗi server', 500);
        }

        if (fieldResults.length === 0) {
          return error(res, 'Sân bóng không tồn tại', 404);
        }

        // Lấy các booking đã được xác nhận hoặc chờ xác nhận
        db.query(
          `SELECT start_time, end_time FROM bookings 
           WHERE field_id = ? AND booking_date = ? 
           AND booking_status IN ('pending', 'confirmed')
           ORDER BY start_time`,
          [fieldId, date],
          (err, bookingResults) => {
            if (err) {
              console.error('Lỗi lấy booking:', err);
              return error(res, 'Lỗi server', 500);
            }

            // Tạo danh sách khung giờ trong ngày (6:00 - 23:00)
            const timeSlots = [];
            for (let hour = 6; hour < 23; hour++) {
              timeSlots.push({
                start: `${hour.toString().padStart(2, '0')}:00`,
                end: `${(hour + 1).toString().padStart(2, '0')}:00`,
                available: true,
              });
            }

            // Đánh dấu các khung giờ không còn trống
            bookingResults.forEach((booking) => {
              timeSlots.forEach((slot) => {
                if (slot.start >= booking.start_time && slot.start < booking.end_time) {
                  slot.available = false;
                }
              });
            });

            return success(res, 'Lấy khung giờ thành công', timeSlots);
          }
        );
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== THÊM SÂN BÓ NG (ADMIN) =====
exports.createField = (req, res) => {
  try {
    const { name, address, description, price_per_hour, image, field_type } = req.body;

    if (!name || !address || !price_per_hour) {
      return error(res, 'Tên, địa chỉ và giá là bắt buộc', 400);
    }

    const query = `
      INSERT INTO fields (name, address, description, price_per_hour, image, field_type, status)
      VALUES (?, ?, ?, ?, ?, ?, 'available')
    `;

    db.query(
      query,
      [name, address, description || null, price_per_hour, image || null, field_type || '5v5'],
      (err, result) => {
        if (err) {
          console.error('Lỗi tạo sân:', err);
          return error(res, 'Lỗi server', 500);
        }

        return success(res, 'Tạo sân thành công', { fieldId: result.insertId }, 201);
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== CẬP NHẬT SÂN (ADMIN) =====
exports.updateField = (req, res) => {
  try {
    const fieldId = req.params.id;
    const { name, address, description, price_per_hour, field_type, status, image } = req.body;

    let updateFields = [];
    let updateValues = [];

    if (name !== undefined) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }
    if (address !== undefined) {
      updateFields.push('address = ?');
      updateValues.push(address);
    }
    if (description !== undefined) {
      updateFields.push('description = ?');
      updateValues.push(description);
    }
    if (price_per_hour !== undefined) {
      updateFields.push('price_per_hour = ?');
      updateValues.push(price_per_hour);
    }
    if (field_type !== undefined) {
      updateFields.push('field_type = ?');
      updateValues.push(field_type);
    }
    if (status !== undefined) {
      updateFields.push('status = ?');
      updateValues.push(status);
    }
    if (image !== undefined) {
      updateFields.push('image = ?');
      updateValues.push(image);
    }

    if (updateFields.length === 0) {
      return error(res, 'Không có dữ liệu để cập nhật', 400);
    }

    updateValues.push(fieldId);

    const query = `UPDATE fields SET ${updateFields.join(', ')} WHERE id = ?`;

    db.query(query, updateValues, (err, result) => {
      if (err) {
        console.error('Lỗi cập nhật sân:', err);
        return error(res, 'Lỗi server', 500);
      }

      if (result.affectedRows === 0) {
        return error(res, 'Sân bóng không tồn tại', 404);
      }

      return success(res, 'Cập nhật sân thành công');
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== XÓA SÂN (ADMIN) =====
exports.deleteField = (req, res) => {
  try {
    const fieldId = req.params.id;

    db.query('DELETE FROM fields WHERE id = ?', [fieldId], (err, result) => {
      if (err) {
        console.error('Lỗi xóa sân:', err);
        return error(res, 'Lỗi server', 500);
      }

      if (result.affectedRows === 0) {
        return error(res, 'Sân bóng không tồn tại', 404);
      }

      return success(res, 'Xóa sân thành công');
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};
