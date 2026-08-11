// ===================================
// CONTROLLER: AUTHENTICATION
// ===================================

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { success, error } = require('../utils/response');
const {
  validateEmail,
  validatePassword,
  validatePhone,
  validateFullName,
} = require('../utils/validators');

const jwtSecret = process.env.JWT_SECRET || 'football_app_secret_key_change_me';

// ===== ĐĂNG KÝ =====
exports.register = async (req, res) => {
  try {
    const { full_name, email, password, phone } = req.body;

    // Kiểm tra dữ liệu
    let validate = validateFullName(full_name);
    if (!validate.valid) return error(res, validate.error, 400);

    validate = validateEmail(email);
    if (!validate.valid) return error(res, validate.error, 400);

    validate = validatePassword(password);
    if (!validate.valid) return error(res, validate.error, 400);

    if (phone) {
      validate = validatePhone(phone);
      if (!validate.valid) return error(res, validate.error, 400);
    }

    // Kiểm tra email đã tồn tại
    db.query('SELECT id FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) {
        console.error('Lỗi kiểm tra email:', err);
        return error(res, 'Lỗi kiểm tra tài khoản', 500);
      }

      if (results.length > 0) {
        return error(res, 'Email đã được đăng ký', 400);
      }

      try {
        // Mã hóa mật khẩu
        const hashedPassword = await bcrypt.hash(password, 10);

        // Tạo user mới
        const insertQuery = `
          INSERT INTO users (full_name, email, password, phone, role, status)
          VALUES (?, ?, ?, ?, 'user', 'active')
        `;

        db.query(
          insertQuery,
          [full_name, email, hashedPassword, phone || null],
          (err, result) => {
            if (err) {
              console.error('Lỗi tạo user:', err);
              return error(res, 'Không thể tạo tài khoản', 500);
            }

            return success(res, 'Đăng ký thành công', {
              userId: result.insertId,
              email,
            }, 201);
          }
        );
      } catch (hashErr) {
        console.error('Lỗi hash password:', hashErr);
        return error(res, 'Lỗi xử lý mật khẩu', 500);
      }
    });
  } catch (err) {
    console.error('Lỗi đăng ký:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== ĐĂNG NHẬP =====
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return error(res, 'Email và mật khẩu là bắt buộc', 400);
    }

    db.query(
      'SELECT id, full_name, email, phone, password, role, status FROM users WHERE email = ?',
      [email],
      async (err, results) => {
        if (err) {
          console.error('Lỗi đăng nhập:', err);
          return error(res, 'Lỗi server', 500);
        }

        if (results.length === 0) {
          return error(res, 'Email hoặc mật khẩu không chính xác', 401);
        }

        const user = results[0];

        // Kiểm tra tài khoản bị khóa
        if (user.status === 'locked') {
          return error(res, 'Tài khoản này đã bị khóa', 403);
        }

        try {
          const isMatch = await bcrypt.compare(password, user.password);

          if (!isMatch) {
            return error(res, 'Email hoặc mật khẩu không chính xác', 401);
          }

          // Tạo token
          const token = jwt.sign(
            {
              id: user.id,
              email: user.email,
              role: user.role,
            },
            jwtSecret,
            { expiresIn: '7d' }
          );

          return success(res, 'Đăng nhập thành công', {
            token,
            user: {
              id: user.id,
              full_name: user.full_name,
              email: user.email,
              phone: user.phone,
              role: user.role,
            },
          });
        } catch (compareErr) {
          console.error('Lỗi kiểm tra mật khẩu:', compareErr);
          return error(res, 'Lỗi xác thực', 500);
        }
      }
    );
  } catch (err) {
    console.error('Lỗi đăng nhập:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== LẤY THÔNG TIN USER HIỆN TẠI =====
exports.getCurrentUser = (req, res) => {
  try {
    db.query(
      'SELECT id, full_name, email, phone, role, no_show_count, status, created_at FROM users WHERE id = ?',
      [req.user.id],
      (err, results) => {
        if (err) {
          console.error('Lỗi lấy thông tin user:', err);
          return error(res, 'Lỗi server', 500);
        }

        if (results.length === 0) {
          return error(res, 'Người dùng không tồn tại', 404);
        }

        return success(res, 'Lấy thông tin thành công', results[0]);
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== CẬP NHẬT HỒ SƠ =====
exports.updateProfile = async (req, res) => {
  try {
    const { full_name, phone } = req.body;
    const userId = req.user.id;

    let updateFields = [];
    let updateValues = [];

    if (full_name) {
      let validate = validateFullName(full_name);
      if (!validate.valid) return error(res, validate.error, 400);
      updateFields.push('full_name = ?');
      updateValues.push(full_name);
    }

    if (phone) {
      let validate = validatePhone(phone);
      if (!validate.valid) return error(res, validate.error, 400);
      updateFields.push('phone = ?');
      updateValues.push(phone);
    }

    if (updateFields.length === 0) {
      return error(res, 'Không có dữ liệu để cập nhật', 400);
    }

    updateValues.push(userId);

    const updateQuery = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;

    db.query(updateQuery, updateValues, (err, result) => {
      if (err) {
        console.error('Lỗi cập nhật profile:', err);
        return error(res, 'Lỗi server', 500);
      }

      return success(res, 'Cập nhật hồ sơ thành công');
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};
