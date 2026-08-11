import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { registerUser } from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    if (!formData.full_name || !formData.email || !formData.password) {
      setError("Họ tên, email và mật khẩu là bắt buộc.");
      setLoading(false);
      return;
    }

    try {
      const result = await registerUser(formData);
      setMessage("Đăng ký thành công! Chuyển hướng về trang đăng nhập...");

      setTimeout(() => {
        navigate("/login");
      }, 900);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />

      <div className="container page-section">
        <div className="booking-layout">
          <div className="booking-side-card">
            <span className="hero-badge">Tạo tài khoản mới</span>
            <h1>Bắt đầu với ĐặtSânBóng</h1>
            <p>
              Tạo tài khoản để đặt sân, đăng ký tham gia trận đấu và theo dõi
              toàn bộ lịch hoạt động của bạn trên hệ thống.
            </p>

            <div className="booking-summary">
              <div className="summary-item">
                <span>Tài khoản mới</span>
                <strong>Tự động tạo hồ sơ người chơi</strong>
              </div>
              <div className="summary-item">
                <span>Sử dụng ngay</span>
                <strong>Đặt sân, xem lịch, tham gia trận</strong>
              </div>
              <div className="summary-item">
                <span>Mặc định quyền</span>
                <strong>Người dùng</strong>
              </div>
            </div>
          </div>

          <div className="simple-card">
            <h2 style={{ marginBottom: "8px" }}>Đăng ký tài khoản</h2>
            <p className="section-subtitle" style={{ marginBottom: "20px" }}>
              Điền thông tin cơ bản để tạo tài khoản mới.
            </p>

            <form className="booking-form" onSubmit={handleSubmit}>
              <div>
                <label>Họ và tên</label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Nhập họ và tên đầy đủ"
                  disabled={loading}
                />
              </div>

              <div>
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Nhập email"
                  disabled={loading}
                />
              </div>

              <div>
                <label>Mật khẩu</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                  disabled={loading}
                />
              </div>

              <div>
                <label>Số điện thoại (không bắt buộc)</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Nhập số điện thoại"
                  disabled={loading}
                />
              </div>

              {error && <p className="error-text">{error}</p>}
              {message && <p className="success-text">{message}</p>}

              <button
                type="submit"
                className="btn-primary"
                style={{ width: "100%", marginTop: "10px" }}
                disabled={loading}
              >
                {loading ? "Đang đăng ký..." : "Đăng ký"}
              </button>
            </form>

            <p style={{ marginTop: "18px", color: "#64748b", textAlign: "center" }}>
              Đã có tài khoản?{" "}
              <Link to="/login" style={{ color: "#0b5ed7", fontWeight: 700 }}>
                Đăng nhập ngay
              </Link>
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Register;