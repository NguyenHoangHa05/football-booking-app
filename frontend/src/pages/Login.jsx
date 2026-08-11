import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { loginUser } from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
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

    if (!formData.email || !formData.password) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu.");
      setLoading(false);
      return;
    }

    try {
      const result = await loginUser(formData);

      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));

      setMessage("Đăng nhập thành công");

      // Điều hướng theo role
      setTimeout(() => {
        if (result.user.role === "admin") {
          navigate("/admin/bookings");
        } else {
          navigate("/");
        }
      }, 700);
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
            <span className="hero-badge">Đăng nhập tài khoản</span>
            <h1>Chào mừng bạn quay lại</h1>
            <p>
              Đăng nhập để đặt sân, tham gia trận bóng, theo dõi lịch cá nhân và
              sử dụng đầy đủ các tính năng của nền tảng.
            </p>

            <div className="booking-summary">
              <div className="summary-item">
                <span>Tính năng sau khi đăng nhập</span>
                <strong>Đặt sân & tham gia trận</strong>
              </div>
              <div className="summary-item">
                <span>Quản lý cá nhân</span>
                <strong>Lịch của tôi / Hồ sơ</strong>
              </div>
              <div className="summary-item">
                <span>Quyền quản trị</span>
                <strong>Admin có thể vào trang quản lý</strong>
              </div>
            </div>

            <div className="booking-summary" style={{ marginTop: "20px" }}>
              <strong style={{ color: "#666" }}>Tài khoản test:</strong>
              <div style={{ fontSize: "12px", marginTop: "8px" }}>
                <p>👤 User: user@gmail.com / 123456</p>
                <p>👨‍💼 Admin: admin@gmail.com / 123456</p>
              </div>
            </div>
          </div>

          <div className="simple-card">
            <h2 style={{ marginBottom: "8px" }}>Đăng nhập</h2>
            <p className="section-subtitle" style={{ marginBottom: "20px" }}>
              Nhập thông tin tài khoản để tiếp tục sử dụng hệ thống.
            </p>

            <form className="booking-form" onSubmit={handleSubmit}>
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
                  placeholder="Nhập mật khẩu"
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
                {loading ? "Đang đăng nhập..." : "Đăng nhập"}
              </button>
            </form>

            <p style={{ textAlign: "center", marginTop: "15px", fontSize: "14px" }}>
              Chưa có tài khoản?{" "}
              <Link to="/register" style={{ color: "#0066cc", textDecoration: "none" }}>
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Login;
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Nhập mật khẩu"
                />
              </div>

              <button
                type="submit"
                className="btn-primary"
                style={{ width: "fit-content" }}
              >
                Đăng nhập
              </button>
            </form>

            {message && <p className="success-text">{message}</p>}
            {error && <p className="error-text">{error}</p>}

            <p style={{ marginTop: "18px", color: "#64748b" }}>
              Chưa có tài khoản?{" "}
              <Link to="/register" style={{ color: "#0b5ed7", fontWeight: 700 }}>
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Login;