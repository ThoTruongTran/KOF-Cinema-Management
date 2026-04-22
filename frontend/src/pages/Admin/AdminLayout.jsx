import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
// 👇 Thêm FaChartBar cho Dashboard
import { FaFilm, FaDoorOpen, FaCalendarAlt, FaSignOutAlt, FaHome, FaTicketAlt, FaChartBar } from 'react-icons/fa';
import './AdminLayout.css'; 

import kofLogo from '../../assets/logo.png'; 

const AdminLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const xuLyDangXuat = () => {
        localStorage.removeItem('accessToken');
        navigate('/login');
    };

    // 👇 Đã dọn dẹp lỗi syntax và thêm Bảng Điều Khiển lên đầu
    const danhSachMenu = [
        { path: '/admin/dashboard', name: 'Bảng Điều Khiển', icon: <FaChartBar /> },
        { path: '/admin/movies', name: 'Quản Lý Phim', icon: <FaFilm /> },
        { path: '/admin/rooms', name: 'Quản Lý Phòng Chiếu', icon: <FaDoorOpen /> },
        { path: '/admin/showtimes', name: 'Quản Lý Suất Chiếu', icon: <FaCalendarAlt /> },
        { path: '/admin/tickets', name: 'Quản Lý Hoá Đơn', icon: <FaTicketAlt /> },
    ];

    return (
        <div className="admin-layout-wrapper">
            <div className="admin-sidebar">
                <div className="admin-logo-container">
                    <img src={kofLogo} alt="KOF Cinema Logo" className="admin-logo-img" />
                    <span className="admin-logo-text">QUẢN TRỊ KOF</span>
                </div>
                
                <nav className="admin-nav">
                    <Link to="/" className="admin-nav-link" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: '10px' }}>
                        <FaHome /> Về Trang Khách
                    </Link>
                    {danhSachMenu.map((item) => (
                        <Link 
                            key={item.path} 
                            to={item.path} 
                            className={`admin-nav-link ${location.pathname.includes(item.path) ? 'active' : ''}`}
                        >
                            {item.icon} {item.name}
                        </Link>
                    ))}
                </nav>

                <div className="admin-logout-area">
                    <button onClick={xuLyDangXuat} className="admin-btn-logout">
                        <FaSignOutAlt /> Đăng Xuất
                    </button>
                </div>
            </div>

            <div className="admin-content">
                <Outlet /> 
            </div>
        </div>
    );
};

export default AdminLayout;