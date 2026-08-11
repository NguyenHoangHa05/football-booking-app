# Football Booking App Backend

Backend API server cho ứng dụng đặt sân bóng đá.

## Cấu trúc thư mục

```
backend/
├── src/
│   ├── config/
│   │   └── db.js              # Cấu hình kết nối MySQL
│   ├── controllers/
│   │   ├── authController.js   # Xử lý auth
│   │   ├── fieldController.js  # Xử lý sân bóng
│   │   ├── bookingController.js # Xử lý đặt sân
│   │   ├── matchController.js  # Xử lý trận đấu
│   │   └── adminController.js  # Xử lý admin
│   ├── middleware/
│   │   └── authMiddleware.js   # Middleware xác thực
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── fieldRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── matchRoutes.js
│   │   └── adminRoutes.js
│   ├── utils/
│   │   ├── response.js         # Format response
│   │   └── validators.js       # Kiểm tra dữ liệu
│   ├── app.js                  # Express app setup
│   └── server.js               # Entry point
├── database/
│   ├── schema.sql              # Database schema
│   └── seed.sql                # Dữ liệu mẫu
├── .env                        # Environment variables
└── package.json
```

## Cài đặt

```bash
# Cài đặt dependencies
npm install

# Tạo .env file với nội dung:
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=football_app
JWT_SECRET=your_secret_key_here
PORT=3001
NODE_ENV=development

# Tạo database và seed dữ liệu
mysql -u root < database/schema.sql
mysql -u root football_app < database/seed.sql

# Chạy server
npm start
# hoặc
node src/server.js
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/me` - Lấy thông tin user (yêu cầu token)
- `PUT /api/auth/profile` - Cập nhật hồ sơ (yêu cầu token)

### Fields (Sân bóng)
- `GET /api/fields` - Lấy danh sách sân
- `GET /api/fields/:id` - Lấy chi tiết sân
- `GET /api/fields/:id/available-times` - Lấy khung giờ còn trống
- `POST /api/fields` - Thêm sân (admin)
- `PUT /api/fields/:id` - Cập nhật sân (admin)
- `DELETE /api/fields/:id` - Xóa sân (admin)

### Bookings (Đặt sân)
- `POST /api/bookings` - Tạo đặt sân (yêu cầu token)
- `GET /api/bookings/my` - Lấy booking của user (yêu cầu token)
- `GET /api/bookings/:id` - Lấy chi tiết booking (yêu cầu token)
- `PUT /api/bookings/:id/cancel` - Hủy booking (yêu cầu token)

### Matches (Trận đấu)
- `GET /api/matches` - Lấy danh sách trận
- `GET /api/matches/:id` - Lấy chi tiết trận
- `POST /api/matches` - Tạo trận (yêu cầu token)
- `POST /api/matches/:id/join` - Tham gia trận (yêu cầu token)
- `PUT /api/matches/:id/leave` - Rời trận (yêu cầu token)

### Admin
- `GET /api/admin/dashboard/stats` - Thống kê (admin)
- `GET /api/admin/users` - Danh sách user (admin)
- `PUT /api/admin/users/:id/status` - Cập nhật trạng thái user (admin)
- `GET /api/admin/fields` - Danh sách sân (admin)
- `GET /api/admin/bookings` - Danh sách booking (admin)
- `PUT /api/admin/bookings/:id/confirm` - Xác nhận booking (admin)
- `PUT /api/admin/bookings/:id/cancel` - Hủy booking (admin)
- `PUT /api/admin/bookings/:id/complete` - Hoàn thành booking (admin)
- `PUT /api/admin/bookings/:id/no-show` - Đánh dấu không đến sân (admin)
- `PUT /api/admin/bookings/:id/deposit` - Cập nhật trạng thái cọc (admin)
- `GET /api/admin/matches` - Danh sách trận (admin)

## Tài khoản test

Admin:
- Email: admin@gmail.com
- Password: 123456

User:
- Email: user@gmail.com
- Password: 123456
