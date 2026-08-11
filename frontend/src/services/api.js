const BASE_URL = 'http://localhost:3001/api';

const getAuthToken = () => {
  return localStorage.getItem('token') || '';
};

const getAuthHeaders = (includeJson = false) => {
  const token = getAuthToken();

  const headers = {};

  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

const handleResponse = async (res, defaultMessage) => {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || defaultMessage);
  }

  const data = await res.json();
  
  // Nếu API trả về success: false, throw error
  if (data.success === false) {
    throw new Error(data.message || defaultMessage);
  }

  return data.data || data;
};

// ===== AUTH =====
export const registerUser = async (registerData) => {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(registerData),
  });

  return handleResponse(res, 'Đăng ký thất bại');
};

export const loginUser = async (loginData) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(loginData),
  });

  const data = await res.json();
  
  if (!res.ok || data.success === false) {
    throw new Error(data.message || 'Đăng nhập thất bại');
  }

  return {
    token: data.data.token,
    user: data.data.user,
  };
};

export const getCurrentUser = async () => {
  const res = await fetch(`${BASE_URL}/auth/me`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(res, 'Không lấy được thông tin người dùng');
};

export const updateProfile = async (profileData) => {
  const res = await fetch(`${BASE_URL}/auth/profile`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(profileData),
  });

  return handleResponse(res, 'Cập nhật hồ sơ thất bại');
};

// ===== FIELDS =====
export const getFields = async () => {
  const res = await fetch(`${BASE_URL}/fields`);
  return handleResponse(res, 'Không lấy được danh sách sân');
};

export const getFieldById = async (id) => {
  const res = await fetch(`${BASE_URL}/fields/${id}`);
  return handleResponse(res, 'Không lấy được chi tiết sân');
};

export const getAvailableTimes = async (fieldId, date) => {
  const res = await fetch(`${BASE_URL}/fields/${fieldId}/available-times?date=${date}`);
  return handleResponse(res, 'Không lấy được khung giờ trống');
};

// ===== BOOKINGS =====
export const getMyBookings = async () => {
  const res = await fetch(`${BASE_URL}/bookings/my`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res, 'Không lấy được danh sách booking');
};

export const getBookingById = async (id) => {
  const res = await fetch(`${BASE_URL}/bookings/${id}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res, 'Không lấy được chi tiết booking');
};

export const createBooking = async (bookingData) => {
  const res = await fetch(`${BASE_URL}/bookings`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(bookingData),
  });

  return handleResponse(res, 'Tạo booking thất bại');
};

export const cancelBooking = async (bookingId) => {
  const res = await fetch(`${BASE_URL}/bookings/${bookingId}/cancel`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
  });

  return handleResponse(res, 'Hủy booking thất bại');
};

// ===== MATCHES =====
export const getMatches = async () => {
  const res = await fetch(`${BASE_URL}/matches`);
  return handleResponse(res, 'Không lấy được danh sách trận');
};

export const getMatchById = async (id) => {
  const res = await fetch(`${BASE_URL}/matches/${id}`);
  return handleResponse(res, 'Không lấy được chi tiết trận');
};

export const createMatch = async (matchData) => {
  const res = await fetch(`${BASE_URL}/matches`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(matchData),
  });

  return handleResponse(res, 'Tạo trận thất bại');
};

export const joinMatch = async (matchId) => {
  const res = await fetch(`${BASE_URL}/matches/${matchId}/join`, {
    method: 'POST',
    headers: getAuthHeaders(true),
  });

  return handleResponse(res, 'Tham gia trận thất bại');
};

export const leaveMatch = async (matchId) => {
  const res = await fetch(`${BASE_URL}/matches/${matchId}/leave`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
  });

  return handleResponse(res, 'Rời trận thất bại');
};

// ===== ADMIN =====
export const getAdminStats = async () => {
  const res = await fetch(`${BASE_URL}/admin/dashboard/stats`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(res, 'Không lấy được thống kê');
};

export const getAdminBookings = async () => {
  const res = await fetch(`${BASE_URL}/admin/bookings`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(res, 'Không lấy được danh sách booking quản trị');
};

export const confirmBooking = async (bookingId) => {
  const res = await fetch(`${BASE_URL}/admin/bookings/${bookingId}/confirm`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
  });

  return handleResponse(res, 'Xác nhận booking thất bại');
};

export const completeBooking = async (bookingId) => {
  const res = await fetch(`${BASE_URL}/admin/bookings/${bookingId}/complete`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
  });

  return handleResponse(res, 'Hoàn thành booking thất bại');
};

export const markNoShow = async (bookingId) => {
  const res = await fetch(`${BASE_URL}/admin/bookings/${bookingId}/no-show`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
  });

  return handleResponse(res, 'Đánh dấu không đến sân thất bại');
};

export const updateDeposit = async (bookingId, depositStatus) => {
  const res = await fetch(`${BASE_URL}/admin/bookings/${bookingId}/deposit`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ deposit_status: depositStatus }),
  });

  return handleResponse(res, 'Cập nhật đặt cọc thất bại');
};

export const getAdminUsers = async () => {
  const res = await fetch(`${BASE_URL}/admin/users`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(res, 'Không lấy được danh sách người dùng');
};

export const updateUserStatus = async (userId, status) => {
  const res = await fetch(`${BASE_URL}/admin/users/${userId}/status`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ status }),
  });

  return handleResponse(res, 'Cập nhật trạng thái user thất bại');
};

export const getAdminFields = async () => {
  const res = await fetch(`${BASE_URL}/admin/fields`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(res, 'Không lấy được danh sách sân bóng');
};

export const getAdminMatches = async () => {
  const res = await fetch(`${BASE_URL}/admin/matches`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(res, 'Không lấy được danh sách trận đấu');
};