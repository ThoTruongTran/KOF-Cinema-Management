import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom"; // Thêm useNavigate
import axios from "axios";
import { FaUserCircle, FaRegUser, FaRegGem, FaRegPaperPlane, FaMapMarkerAlt, FaBriefcase, FaSignOutAlt, FaChevronDown, FaWallet, FaUserShield } from 'react-icons/fa';
import './UserDropdown.css';

const UserDropdown = () => {
    const navigate = useNavigate();
    
    const [storedUser, setStoredUser] = useState(() => {
        const userStr = localStorage.getItem('user');
        return (userStr && userStr !== "undefined" && userStr !== "null") ? JSON.parse(userStr) : {};
    });

    const [realtimePoints, setRealtimePoints] = useState(storedUser.loyaltyPoints || 0);

    useEffect(() => {
        // 1. Hàm cập nhật lại user khi có tín hiệu đăng nhập
        const handleAuthChange = () => {
            const userStr = localStorage.getItem('user');
            if (userStr && userStr !== "undefined" && userStr !== "null") {
                setStoredUser(JSON.parse(userStr));
            } else {
                setStoredUser({});
                setRealtimePoints(0);
            }
        };

        // 2. Lắng nghe pháo hiệu có tên 'authChanged'
        window.addEventListener('authChanged', handleAuthChange);

        // 3. API lấy điểm (Vẫn giữ nguyên)
        const fetchPoints = async () => {
            const token = localStorage.getItem('accessToken');
            if (storedUser.id && token) {
                try {
                    const response = await axios.get(`http://localhost:8080/api/tickets/points/${storedUser.id}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setRealtimePoints(response.data?.currentPoints || 0);
                } catch (error) {
                    console.error("Lỗi lấy dữ liệu điểm:", error);
                }
            }
        };
        fetchPoints();

        return () => window.removeEventListener('authChanged', handleAuthChange);
    }, [storedUser.id]); 

    const handleLogout = () => {
        localStorage.clear(); 
        window.dispatchEvent(new Event('authChanged')); // Bắn pháo hiệu: Có thằng đăng xuất!
        navigate('/'); // Dùng navigate thay vì window.location.href để web không bị chớp
    };

    const isAdmin = storedUser.role === 'ADMIN' || storedUser.role === 'ROLE_ADMIN';

    return (
        <div className="user-dropdown-wrapper">
            <div className="user-icon-trigger">
                <FaUserCircle size={32} color="white" />
            </div>

            <div className="user-dropdown-menu">
                <div className="dropdown-caret"></div>
                
                <div className="dropdown-greet">
                    <span>Xin chào: {storedUser.fullName || "Người dùng KOF"}</span>
                    <FaChevronDown size={12} />
                </div>

                <ul className="dropdown-list">
                    {isAdmin && (
                        <li style={{ borderBottom: '2px solid #f0f0f0', marginBottom: '5px', paddingBottom: '5px' }}>
                            <Link to="/admin" style={{ color: '#e50914', fontWeight: 'bold' }}>
                                <FaUserShield className="menu-icon" style={{ color: '#e50914' }} /> Quản Trị Hệ Thống
                            </Link>
                        </li>
                    )}

                    <li><Link to="/users#accountInfo"><FaRegUser className="menu-icon" /> Thông tin tài khoản</Link></li>
                    <li><Link to="/users#cardanoWallet"><FaWallet className="menu-icon" /> Ví Cardano (Web3)</Link></li>
                    <li><Link to="/users#membershipCard"><FaRegGem className="menu-icon" /> Thẻ thành viên</Link></li>
                    <li><Link to="/users#cinemaJourney"><FaRegPaperPlane className="menu-icon" /> Hành trình điện ảnh</Link></li>
                    <li><Link to="/users#kofPoints"><FaMapMarkerAlt className="menu-icon" /> Điểm KOF (Loyalty: {(realtimePoints || 0).toLocaleString('vi-VN')})</Link></li>
                    <li><Link to="/users#vouchers"><FaBriefcase className="menu-icon" /> Voucher của tôi</Link></li>
                    
                    <li className="logout-item" onClick={handleLogout}>
                        <div className="logout-link"><FaSignOutAlt className="menu-icon" /> Đăng xuất</div>
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default UserDropdown;