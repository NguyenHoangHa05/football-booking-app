// ===================================
// RESPONSE UTILITY - THỐNG NHẤT FORMAT TRẢ VỀ API
// ===================================

const success = (res, message, data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

const error = (res, message, statusCode = 400) => {
  return res.status(statusCode).json({
    success: false,
    message,
  });
};

const errorWithData = (res, message, errors = null, statusCode = 400) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

module.exports = {
  success,
  error,
  errorWithData,
};
