import React, { useState, useEffect } from 'react';
import './NavStyle.css'; 
import logoImg from '../../assets/logo.png'; // Chỉnh lại đường dẫn logo nếu cần
import { Link, useLocation, useNavigate } from 'react-router-dom'; // Thêm useNavigate
import UserDropdown from '../UserDropdown/UserDropdown'; 

function NavMenu() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();
  const navigate = useNavigate(); // Khởi tạo navigate để chuyển trang cho 2 nút

  // Kiểm tra trạng thái đăng nhập mỗi khi chuyển trang
  useEffect(() => {
    const user = localStorage.getItem("user");
    setIsLoggedIn(!!user); 
  }, [location]);

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* Phần Logo */}
        <div className="nav-logo">
          <Link to="/homepage">
            <img src={logoImg} alt="Logo" className="logo-image" />
          </Link>
        </div>

        {/* Phần Menu đường dẫn */}
        <ul className="nav-links">
          <li><Link to="/homepage">Trang Chủ</Link></li>
          <li><Link to="/showtimes">Lịch Chiếu</Link></li>
          <li><Link to="/ticket-pricing">Giá Vé</Link></li>
          <li><Link to="/promotions">Tin Tức & Khuyến Mại</Link></li>
          <li><Link to="users">Thành Viên</Link></li>
        </ul>

        {/* Phần Auth */}
        <div className="nav-auth">
          {isLoggedIn ? (
            <UserDropdown />
          ) : (
            <div className="header-auth-group">
              {/* ĐĂNG NHẬP ĐỨNG TRƯỚC */}
              <button 
                className="btn-header-login" 
                onClick={() => navigate('/login')}
              >
                ĐĂNG NHẬP
              </button>

              {/* ĐĂNG KÝ ĐỨNG SAU */}
              <button 
                className="btn-header-register" 
                onClick={() => navigate('/register')}
              >
                ĐĂNG KÝ
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default NavMenu;