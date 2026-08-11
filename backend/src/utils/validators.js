// ===================================
// VALIDATORS - KIỂM TRA DỮ LIỆU ĐẦU VÀO
// ===================================

const isEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isPhone = (phone) => {
  const phoneRegex = /^(\+84|0)\d{9,10}$/;
  return phoneRegex.test(phone);
};

const isStrongPassword = (password) => {
  return password.length >= 6;
};

const validateEmail = (email) => {
  if (!email) return { valid: false, error: 'Email là bắt buộc' };
  if (!isEmail(email)) return { valid: false, error: 'Email không hợp lệ' };
  return { valid: true };
};

const validatePassword = (password) => {
  if (!password) return { valid: false, error: 'Mật khẩu là bắt buộc' };
  if (!isStrongPassword(password)) {
    return { valid: false, error: 'Mật khẩu phải có ít nhất 6 ký tự' };
  }
  return { valid: true };
};

const validatePhone = (phone) => {
  if (!phone) return { valid: true }; // Phone không bắt buộc
  if (!isPhone(phone)) {
    return { valid: false, error: 'Số điện thoại không hợp lệ' };
  }
  return { valid: true };
};

const validateFullName = (fullName) => {
  if (!fullName || fullName.trim().length === 0) {
    return { valid: false, error: 'Họ tên là bắt buộc' };
  }
  if (fullName.trim().length < 3) {
    return { valid: false, error: 'Họ tên phải có ít nhất 3 ký tự' };
  }
  return { valid: true };
};

const validateBookingData = (data) => {
  const errors = [];

  if (!data.field_id) errors.push('Mã sân là bắt buộc');
  if (!data.booking_date) errors.push('Ngày đặt là bắt buộc');
  if (!data.start_time) errors.push('Giờ bắt đầu là bắt buộc');
  if (!data.end_time) errors.push('Giờ kết thúc là bắt buộc');

  // Kiểm tra thứ tự giờ
  if (data.start_time && data.end_time) {
    if (data.start_time >= data.end_time) {
      errors.push('Giờ kết thúc phải lớn hơn giờ bắt đầu');
    }
  }

  // Kiểm tra ngày không ở quá khứ
  if (data.booking_date) {
    const bookingDate = new Date(data.booking_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDate < today) {
      errors.push('Ngày đặt không được ở quá khứ');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

module.exports = {
  isEmail,
  isPhone,
  isStrongPassword,
  validateEmail,
  validatePassword,
  validatePhone,
  validateFullName,
  validateBookingData,
};
