import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './BookingPage.css';

const BookingPage = () => {
    const [bookingHistory, setBookingHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            const userStr = localStorage.getItem('user');
            const token = localStorage.getItem('accessToken');
            
            if (!userStr || !token) {
                setLoading(false);
                return;
            }

            try {
                const currentUser = JSON.parse(userStr);
                const userId = currentUser.id;

                const response = await axios.get(`http://localhost:8080/api/tickets/history/${userId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                setBookingHistory(response.data);
            } catch (error) {
                console.error("Lỗi khi tải Hành trình điện ảnh:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    const getPosterUrl = (posterUrl) => {
        if (!posterUrl) return 'https://via.placeholder.com/70x100?text=No+Image';
        try {
            if (posterUrl.startsWith('http')) return posterUrl;
            return new URL(`../../assets/${posterUrl}`, import.meta.url).href;
        } catch (e) {
            console.error("Lỗi load ảnh:", e);
            return 'https://via.placeholder.com/70x100?text=Error';
        }
    };

    if (loading) {
        return <div className="text-center p-5">Đang tải hành trình điện ảnh...</div>;
    }

    return (
        <div className="tab-content fade-in booking-page-container">
            <div className="booking-table-wrapper">
                <table className="kof-custom-table">
                    <thead>
                        <tr>
                            <th>MÃ HÓA ĐƠN</th>
                            <th>PHIM</th>
                            <th>RẠP CHIẾU</th>
                            <th>SUẤT CHIẾU</th>
                            <th>GHẾ ĐÃ ĐẶT</th>
                            <th>NGÀY ĐẶT</th>
                            <th>ĐIỂM</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookingHistory.length > 0 ? (
                            bookingHistory.map((item, index) => {
                                // Kiểm tra xem vé này đã bị Admin hủy chưa
                                const isCancelled = item.status === 'CANCELLED';

                                return (
                                    <tr key={index} className={isCancelled ? "row-cancelled" : ""}>
                                        <td className="text-center">
                                            <div className="font-bold">INV-{item.bookingId}</div>
                                            {/* 👇 HIỂN THỊ TRẠNG THÁI */}
                                            {isCancelled ? (
                                                <span className="status-badge cancelled">ĐÃ HỦY</span>
                                            ) : (
                                                <span className="status-badge completed">THÀNH CÔNG</span>
                                            )}
                                        </td>
                                        <td className="movie-column">
                                            <div className="movie-info-flex">
                                                <img 
                                                    src={getPosterUrl(item.moviePoster)} 
                                                    alt="Poster" 
                                                    className={`mini-poster ${isCancelled ? 'grayscale-img' : ''}`} 
                                                    onError={(e) => { e.target.src = 'https://via.placeholder.com/70x100?text=Error'; }}
                                                />
                                                <span className={`movie-name-text ${isCancelled ? 'text-strike' : ''}`}>
                                                    {item.movieTitle || 'Vé Xem Phim'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="text-center">
                                            <div className={isCancelled ? 'text-strike' : ''}>{item.cinemaName || 'KOF Cinema'}</div>
                                            <div className="sub-text">{item.roomName || 'Rạp 1'}</div>
                                        </td>
                                        <td className="text-center">
                                            <div className={isCancelled ? 'text-strike' : ''}>{item.showDate || 'Đang cập nhật'}</div>
                                            <div className="sub-text">{item.showTime || ''}</div>
                                        </td>
                                        <td className="text-center">
                                            {/* 👇 NẾU HỦY THÌ GẠCH NGANG TÊN GHẾ ĐI */}
                                            <div style={{ 
                                                color: isCancelled ? '#999' : '#e50914', 
                                                fontWeight: 'bold', 
                                                fontSize: '16px',
                                                textDecoration: isCancelled ? 'line-through' : 'none'
                                            }}>
                                                {item.seats && item.seats.length > 0 ? item.seats.join(', ') : 'Đang cập nhật'}
                                            </div>
                                            <div className={`price-tag ${isCancelled ? 'text-strike' : ''}`}>
                                                Tổng: {item.totalPrice ? item.totalPrice.toLocaleString('vi-VN') : 0} đ
                                            </div>
                                        </td>
                                        <td className="text-center">
                                            <div>{item.bookingDate ? new Date(item.bookingDate).toLocaleDateString('vi-VN') : 'N/A'}</div>
                                            <div className="sub-text">{item.bookingDate ? new Date(item.bookingDate).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'}) : ''}</div>
                                        </td>
                                        <td className="text-center points-column">
                                            {isCancelled ? (
                                                <div className="point-minus">Đã thu hồi điểm</div>
                                            ) : (
                                                <>
                                                    <div className="point-plus">+ {Math.floor((item.totalPrice || 0) / 1000)} Điểm</div>
                                                    <div className="point-minus">- 0 Điểm tiêu dùng</div>
                                                    <div className="point-expiry">Bảo lưu 1 năm</div>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr><td colSpan="7" className="text-center no-data" style={{ padding: '30px' }}>Bạn chưa có hành trình điện ảnh nào. Mua vé ngay! 🍿</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default BookingPage;