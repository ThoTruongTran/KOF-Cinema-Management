import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios'; 
import { FaGoogle, FaFacebook } from 'react-icons/fa'; // Import icon mạng xã hội
import './AuthStyle.css'; 

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Xử lý đăng nhập truyền thống
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('http://localhost:8080/api/v1/auth/login', {
        email: email,
        password: password
      });

      const result = response.data;

      if (result && result.data && result.data.accessToken) {
        const authData = result.data; 

        localStorage.setItem('accessToken', authData.accessToken); 
        localStorage.setItem('refreshToken', authData.refreshToken); 
        
        const user = {
            email: authData.email,
            fullName: authData.fullName
        };
        localStorage.setItem('user', JSON.stringify(user)); 

        window.location.href = '/homepage'; 
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.message || 'Email hoặc mật khẩu không chính xác.');
      } else {
        setError('Không thể kết nối đến máy chủ. Máy chủ có đang bật không?');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
      // Đá thẳng sang API mặc định của Spring Security OAuth2
      window.location.href = 'http://localhost:8080/oauth2/authorization/google';
  };

  const handleFacebookLogin = () => {
      window.location.href = 'http://localhost:8080/oauth2/authorization/facebook';
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title">Đăng Nhập</h2>
        <p className="auth-subtitle">Chào mừng bạn trở lại với rạp phim KOF</p>

        <form onSubmit={handleLogin} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Nhập email của bạn"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mật khẩu</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              required
            />
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="btn-auth-submit" disabled={loading}>
            {loading ? 'Đang xử lý...' : 'Đăng Nhập'}
          </button>
        </form>

        {/* --- PHẦN ĐĂNG NHẬP MẠNG XÃ HỘI THÊM VÀO ĐÂY --- */}
        <div className="social-login-divider">
            <span>Hoặc tiếp tục với</span>
        </div>

        <div className="social-login-group">
            <button type="button" className="btn-social btn-google" onClick={handleGoogleLogin}>
                <FaGoogle className="social-icon" /> Google
            </button>
            <button type="button" className="btn-social btn-facebook" onClick={handleFacebookLogin}>
                <FaFacebook className="social-icon" /> Facebook
            </button>
        </div>
        {/* ----------------------------------------------- */}

        <div className="auth-footer">
          Chưa có tài khoản? <Link to="/register" className="auth-link">Đăng ký ngay</Link>
        </div>
        
        <div className="auth-back-home">
             <Link to="/homepage">Trở về trang chủ</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;