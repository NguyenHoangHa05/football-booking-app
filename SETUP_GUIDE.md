# 🚀 HƯỚNG DẪN THIẾT LẬP FOOTBALL BOOKING APP

## Yêu cầu

- Node.js 14+
- MySQL 5.7+
- npm hoặc yarn

## Bước 1: Cài đặt Dependencies

```bash
cd c:\Users\ACER\Desktop\football-app

# Cài đặt dependencies cho root (backend)
npm install

# Cài đặt dependencies cho frontend
npm install --prefix frontend
```

## Bước 2: Tạo Database & Import Schema

```bash
# Tạo database
mysql -u root < backend/database/schema.sql

# Import dữ liệu mẫu vào database
mysql -u root football_app < backend/database/seed.sql

# Hoặc nếu cần nhập mật khẩu
mysql -u root -p < backend/database/schema.sql
# Nhập mật khẩu khi được yêu cầu
```

**Hoặc sử dụng MySQL Workbench:**
1. Mở MySQL Workbench
2. Chọn File > Open SQL Script
3. Chọn `backend/database/schema.sql` > Open
4. Click biểu tượng Thunder để execute
5. Lặp lại với `backend/database/seed.sql`

## Bước 3: Cấu hình Environment

File `backend/.env` đã được tạo sẵn:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=football_app
JWT_SECRET=football_app_secret_key_change_me_in_production
PORT=3001
NODE_ENV=development
```

## Bước 4: Chạy Ứng dụng

### Option 1: Chạy riêng rẽ

**Terminal 1 - Chạy Backend:**
```bash
cd c:\Users\ACER\Desktop\football-app
npm run backend
# hoặc: npm start
```

Backend sẽ chạy tại: `http://localhost:3001`
API Base URL: `http://localhost:3001/api`

**Terminal 2 - Chạy Frontend:**
```bash
cd c:\Users\ACER\Desktop\football-app
npm run frontend
```

Frontend sẽ chạy tại: `http://localhost:3000`

### Option 2: Chạy cùng lúc

```bash
npm run dev
```

## Tài khoản Test

### Admin Account
- **Email:** admin@gmail.com
- **Password:** 123456
- **Truy cập:** `/admin/bookings`

### User Account
- **Email:** user@gmail.com
- **Password:** 123456
- **Truy cập:** Trang chủ, đặt sân, tham gia trận

## Cấu trúc Project

```
football-app/
├── backend/
│   ├── src/
│   │   ├── config/          # Database config
│   │   ├── controllers/      # Business logic
│   │   ├── middleware/       # Auth, validation
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Helper functions
│   │   ├── app.js           # Express setup
│   │   └── server.js        # Entry point
│   ├── database/
│   │   ├── schema.sql       # Database structure
│   │   └── seed.sql         # Sample data
│   ├── .env                 # Environment variables
│   └── server.js            # Main server file
│
└── frontend/
    ├── src/
    │   ├── components/      # Reusable components
    │   ├── pages/          # Page components
    │   ├── services/       # API calls
    │   ├── utils/          # Helper functions
    │   ├── App.js          # Main App component
    │   └── index.js        # Entry point
    ├── public/             # Static files
    └── package.json
```

## API Endpoints

### Authentication
```
POST   /api/auth/register    - Đăng ký
POST   /api/auth/login       - Đăng nhập
GET    /api/auth/me          - Lấy user info (token)
PUT    /api/auth/profile     - Cập nhật hồ sơ (token)
```

### Sân Bóng
```
GET    /api/fields           - Danh sách sân
GET    /api/fields/:id       - Chi tiết sân
GET    /api/fields/:id/available-times  - Khung giờ trống
```

### Đặt Sân
```
POST   /api/bookings         - Tạo booking (token)
GET    /api/bookings/my      - Booking của tôi (token)
GET    /api/bookings/:id     - Chi tiết booking (token)
PUT    /api/bookings/:id/cancel - Hủy booking (token)
```

### Trận Đấu
```
GET    /api/matches          - Danh sách trận
GET    /api/matches/:id      - Chi tiết trận
POST   /api/matches          - Tạo trận (token)
POST   /api/matches/:id/join - Tham gia (token)
PUT    /api/matches/:id/leave - Rời trận (token)
```

### Admin
```
GET    /api/admin/dashboard/stats        - Thống kê
GET    /api/admin/users                  - Danh sách user
PUT    /api/admin/users/:id/status       - Cập nhật trạng thái user
GET    /api/admin/fields                 - Danh sách sân
GET    /api/admin/bookings               - Danh sách booking
PUT    /api/admin/bookings/:id/confirm   - Xác nhận
PUT    /api/admin/bookings/:id/complete  - Hoàn thành
PUT    /api/admin/bookings/:id/no-show   - Không đến sân
PUT    /api/admin/bookings/:id/deposit   - Cập nhật cọc
GET    /api/admin/matches                - Danh sách trận
```

## Troubleshooting

### Database Connection Error
- Kiểm tra MySQL đang chạy
- Kiểm tra thông tin kết nối trong `.env`
- Chạy lại: `mysql -u root < backend/database/schema.sql`

### Port 3001 đang được sử dụng
```bash
# Tìm process sử dụng port 3001
netstat -ano | findstr :3001

# Thay đổi PORT trong .env
# hoặc kill process: taskkill /PID <process_id> /F
```

### Port 3000 đang được sử dụng (frontend)
```bash
# Chạy frontend trên port khác
PORT=3005 npm start --prefix frontend
```

### CORS Error
- Kiểm tra backend đang chạy trên port 3001
- Kiểm tra BASE_URL trong `frontend/src/services/api.js`

## Dữ liệu Mẫu

### Sân Bóng
1. Sân Bóng Mini 5A - 150.000 VNĐ/giờ
2. Sân Bóng Hòa Bình - 200.000 VNĐ/giờ
3. Sân Bóng Khánh Hòa - 100.000 VNĐ/giờ
4. Sân Bóng Trung Tâm - 500.000 VNĐ/giờ
5. Sân Bóng Thanh Niên - 120.000 VNĐ/giờ

### Trạng thái
- **Booking:** pending, confirmed, completed, cancelled, no_show
- **Cọc:** unpaid, paid, forfeited, refunded
- **Sân:** available, maintenance, inactive
- **Trận:** open, full, cancelled, completed

## Ghi chú

- Token JWT hết hạn sau 7 ngày
- Mật khẩu được mã hóa bằng bcryptjs
- API response thống nhất format
- Tất cả API yêu cầu `Authorization: Bearer <token>` nếu có đánh dấu (token)

---

**Happy coding! ⚽🚀**
